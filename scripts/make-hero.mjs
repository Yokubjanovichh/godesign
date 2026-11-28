/**
 * Кадры для главной страницы: «Загородный семейный клуб».
 *
 * История длинная. Ольга правила этот кадр четыре раза:
 *   1. развернуть ракурс правее, на золотистую панель, а не на телевизор;
 *   2. «темновато, не видна панель» — поднять верх, чтобы вошла подсветка;
 *   3. «отдалить камеру, светодиод-лента и стулья ближе»;
 *   4. 01.09.2026: «хочется, чтобы максимально отдалилось и раму не было
 *      видно — она искажается. Картинка тусклая, не тёплый эффект».
 *
 * «Рама искажается» — это был мой артефакт: исходный рендер квадратный
 * (2000×2000), а герой широкий (16:9), и я растягивал крайние столбцы, чтобы
 * добить ширину. Растяжка коробила вертикальные складки панели у краёв — их
 * Ольга и увидела как «искажённую раму».
 *
 * Поэтому больше НИКАКОЙ растяжки. Берём кадр в пропорции 1.33 (вся ширина,
 * от светодиодной ленты сверху до передних стульев снизу — как в примере из
 * ТЗ, s01_1.png), а недостачу до 16:9 отдаём на откуп object-fit: cover в CSS:
 * он подрежет по высоте, но НЕ исказит. object-position держит ленту в кадре.
 *
 * «Тусклая, не тёплый» — рендер прохладный, добавляем тепла через modulate:
 * чуть ярче, заметно насыщеннее, лёгкий сдвиг тона в янтарь.
 *
 *   semeyny-wide.webp — десктоп и планшет альбомом;
 *   semeyny-tall.webp — телефон: кадр узкий (без телевизора), вытянут по
 *                       вертикали до пропорции ближе к экрану телефона.
 */
import sharp from 'sharp';
import { mkdirSync, existsSync } from 'node:fs';

const SRC =
  'C:/Users/admin/Desktop/go-design-demo/Фото в работу сайт/Загородный семейный клуб , 450 м 2/Reka_30000.jpg';
const DEST_DIR = 'C:/Users/admin/Desktop/godesign/src/assets/hero';

// Тёплая коррекция — одна на оба кадра, чтобы они не разъезжались по цвету.
const WARM = { brightness: 1.04, saturation: 1.16, hue: 8 };

// Широкий кадр: вся ширина, сверху над лентой, снизу по передним стульям.
const WIDE_TOP = 50;
const WIDE_H = 1500; // 2000×1500 = 1.33, без растяжки

// Телефон: телевизор убираем, кадр вытягиваем ближе к пропорции экрана.
const TALL_CROP_LEFT = 0.22;
const TALL_RATIO = 0.58;

if (!existsSync(DEST_DIR)) mkdirSync(DEST_DIR, { recursive: true });

const { width, height } = await sharp(SRC).metadata();

/* --- Широкий кадр --- */
const wide = await sharp(SRC)
  .rotate()
  .extract({ left: 0, top: WIDE_TOP, width, height: WIDE_H })
  .modulate(WARM)
  .webp({ quality: 88 })
  .toFile(`${DEST_DIR}/semeyny-wide.webp`);

/* --- Телефонный кадр ---
 * Экран телефона вытянут вверх (~0.46), а комната почти квадратная. Чтобы не
 * обрезать по бокам половину, кадр наращиваем сверху потолком, снизу полом.
 * Полосу переворачиваем — её край совпадает с краем снимка, шва нет. Нижнюю
 * (пол со ножками стульев) размываем, иначе отражение читается как грязь. */
async function stretch(buf, w, h, px, side, safe, blur = 0) {
  const stripe = Math.max(8, Math.min(240, safe));
  const top = side === 'top' ? 0 : h - stripe;
  let pipe = sharp(buf).extract({ left: 0, top, width: w, height: stripe }).flip();
  if (blur) pipe = pipe.blur(blur);
  const fill = await pipe.resize({ width: w, height: px, fit: 'fill' }).toBuffer();
  return sharp({ create: { width: w, height: h + px, channels: 3, background: '#fff' } })
    .composite([
      { input: fill, top: side === 'top' ? 0 : h, left: 0 },
      { input: buf, top: side === 'top' ? px : 0, left: 0 },
    ])
    .png()
    .toBuffer();
}

const tallLeft = Math.round(width * TALL_CROP_LEFT);
const tallW = width - tallLeft;
const tallGrow = Math.max(0, Math.round(tallW / TALL_RATIO) - height);
const tallDown = Math.round(tallGrow * 0.3);
const tallUp = tallGrow - tallDown;

let tallBuf = await sharp(SRC)
  .rotate()
  .extract({ left: tallLeft, top: 0, width: tallW, height })
  .modulate(WARM)
  .toBuffer();
tallBuf = await stretch(tallBuf, tallW, height, tallDown, 'bottom', 200, 36);
tallBuf = await stretch(tallBuf, tallW, height + tallDown, tallUp, 'top', 200);

const tall = await sharp(tallBuf).webp({ quality: 84 }).toFile(`${DEST_DIR}/semeyny-tall.webp`);

const r = (i) => (i.width / i.height).toFixed(2);
console.log(`wide: ${wide.width}×${wide.height} (${r(wide)})  ${(wide.size / 1024).toFixed(0)} КБ`);
console.log(`tall: ${tall.width}×${tall.height} (${r(tall)})  ${(tall.size / 1024).toFixed(0)} КБ`);
