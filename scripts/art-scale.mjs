/**
 * Керамика — в один масштаб (правка Ольги от 30.08.2026, слайд 4:
 * «Попробовать вывести предметы на данной строчке в один масштаб»).
 *
 * Автоматически границы предмета не находятся: фон везде разный — деревянный
 * стол, серая стена с фактурой, белый уголок. Порог по цвету давал 100 % кадра
 * на двух снимках из трёх (стол темнее предмета). Поэтому рамки заданы вручную;
 * у «Старого пруда» фон ровный, там границы измерены по яркости.
 *
 * Мерило «одного масштаба» — sqrt(ширина × высота) предмета к sqrt(ширина ×
 * высота) кадра. Просто по высоте нельзя: чаша Басё лежит горизонтально и по
 * высоте выглядела бы вдвое мельче остальных.
 *
 * Композиция общая: предмет прижат к низу кадра. У Басё иначе и нельзя — чаша
 * в оригинале обрезана нижним краем снимка, дотянуть фон снизу нечем.
 */
import sharp from 'sharp';

const SRC = 'C:/Users/admin/Desktop/go-design-demo/art-new/АРТ/';
const DEST = 'C:/Users/admin/Desktop/godesign/src/assets/art/';

/** Доля кадра, которую занимает предмет. 0.78 — максимум, при котором
 *  горизонтальная чаша Басё целиком помещается в вертикальный кадр 3:4. */
const TARGET = 0.78;
const RATIO = 3 / 4; // кадр карточки на /art
const OUT_W = 1000;
/** Воздух под предметом — доля высоты кадра. */
const FLOOR = 0.03;

const ITEMS = [
  // файл, slug, границы предмета в исходнике: x0, y0, x1, y1
  ['IMG_20260815_095815.png', 'keramika-seaweed', 80, 86, 694, 917],
  ['IMG_20260815_095802.png', 'keramika-basho', 44, 140, 1209, 1171],
  ['IMG_20260815_095823.png', 'keramika-kurosy', 312, 621, 928, 1685],
];

/**
 * Наращивает кадр сверху. Повтор краевой строки (extendWith: 'copy') здесь не
 * годится — на снимках вверху градиент стены, и место стыка читается полосой.
 * Поэтому растягиваем верхнюю полосу исходника: градиент продолжается сам.
 * Полосу берём строго выше предмета (safe), иначе он размажется вверх тенью.
 */
async function padTop(buf, w, h, px, safe) {
  const stripe = Math.max(8, Math.min(Math.round(h * 0.25), safe - 4));
  // Полосу переворачиваем: тогда её нижняя строка совпадает с первой строкой
  // снимка и шва на стыке нет вовсе.
  const fill = await sharp(buf)
    .extract({ left: 0, top: 0, width: w, height: stripe })
    .flip()
    .resize({ width: w, height: px, fit: 'fill' })
    .toBuffer();
  return sharp({ create: { width: w, height: h + px, channels: 3, background: '#fff' } })
    .composite([
      { input: fill, top: 0, left: 0 },
      { input: buf, top: px, left: 0 },
    ])
    .png()
    .toBuffer();
}

for (const [file, slug, x0, y0, x1, y1] of ITEMS) {
  const src = SRC + file;
  let buf = await sharp(src).rotate().toBuffer();
  let { width: sw, height: sh } = await sharp(buf).metadata();

  const ow = x1 - x0;
  const oh = y1 - y0;
  const H = Math.round(Math.sqrt((ow * oh) / (TARGET * TARGET * RATIO)));
  const W = Math.round(H * RATIO);

  // Низ кадра: воздух под предметом, но не глубже, чем есть в исходнике
  const bottom = Math.min(sh, y1 + Math.round(H * FLOOR));
  let top = bottom - H;
  let left = Math.round((x0 + x1) / 2 - W / 2);

  // По горизонтали не хватает редко и помалу — там край ровный, хватает повтора
  const padL = Math.max(0, -left);
  const padR = Math.max(0, left + W - sw);
  if (padL || padR) {
    buf = await sharp(buf).extend({ left: padL, right: padR, extendWith: 'copy' }).toBuffer();
    left += padL;
    sw += padL + padR;
  }

  const padT = Math.max(0, -top);
  if (padT) {
    buf = await padTop(buf, sw, sh, padT, y0);
    top += padT;
    sh += padT;
  }

  const info = await sharp(buf)
    .extract({ left, top, width: W, height: H })
    .resize({ width: OUT_W, kernel: 'lanczos3' })
    .webp({ quality: 86 })
    .toFile(DEST + slug + '.webp');

  console.log(
    `${slug.padEnd(20)} окно ${W}×${H} → ${info.width}×${info.height}  ` +
      `предмет ${((ow / W) * 100).toFixed(0)}%×${((oh / H) * 100).toFixed(0)}%  ` +
      `надставлено сверху ${padT}, по бокам ${padL}/${padR}`
  );
}
