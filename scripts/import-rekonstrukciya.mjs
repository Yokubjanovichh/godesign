/**
 * Страница «Реконструкция загородных домов» — материалы Ольги:
 *  - 27.11.2026: презентация «презентация.pptx» (9 слайдов) и архив
 *    «Муроду по стр» с папками 3…9 по номерам слайдов;
 *  - 01.12.2026: «ТЗ редакц.pptx» (правки по готовой странице) и архив
 *    «доп фото» — ещё одно фото дома, два референса, фото с архитектором;
 *  - 13.12.2026: «ТЗ итог.pdf» — новая обложка, порядок кадров в рядах;
 *  - 15.12.2026: эмблема в шапку, новый мудборд варианта 3 (был дублем 5-го).
 *
 * Что здесь делается с исходниками:
 *  - «до» (фото из объявления, 720×960) приводится к размеру рендеров
 *    1792×2400. Рендеры 5, 6, 8, 9-го слайдов построены ровно на этом снимке —
 *    облака, пруд и трава совпадают попиксельно (проверено наложением 50/50),
 *    поэтому пары идут в слайдер «Сейчас / Проект».
 *  - на снимках из объявления в правом нижнем углу водяной знак Avito; у пар
 *    «до/после» он уходит в общий срез кадра, у остальных срезаем низ.
 *  - со скриншотов убираем интерфейс: шапку сторис Instagram, подписи
 *    сайтов-источников по краям.
 *
 * Источники: go-design-demo/olga-nov27/pages (архив), olga-nov27/pptx
 * (рендер 4-го слайда — в презентации он 1920×1290, в папке только
 * уменьшенный 1002×610), olga-nov27/fal (наши рендеры вариантов 1 и 4 в
 * общем кадре), olga-dec01/foto («доп фото» к ТЗ от 01.12) и tz-14-12 —
 * обложка и эмблема к ТЗ от 13.12.
 */
import sharp from 'sharp';
import { mkdirSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'C:/Users/admin/Desktop/go-design-demo/olga-nov27';
const A = join(SRC, 'pages', 'Муроду по стр');
const DOP = 'C:/Users/admin/Desktop/go-design-demo/olga-dec01/foto/доп фото';
const DEC13 = 'C:/Users/admin/Desktop/go-design-demo/tz-14-12';
const DEST = 'C:/Users/admin/Desktop/godesign/src/assets/rekonstrukciya';

if (existsSync(DEST)) rmSync(DEST, { recursive: true });
mkdirSync(DEST, { recursive: true });

/** Срез в долях кадра: { top, right, bottom, left } — сколько отрезать с краёв. */
async function save(src, name, { cut = {}, maxSide = 1400, quality = 82, size } = {}) {
  let img = sharp(src).rotate();
  if (size) img = sharp(await img.resize(size.w, size.h, { fit: 'fill', kernel: 'lanczos3' }).toBuffer());
  const { width, height } = await img.metadata();
  const left = Math.round(width * (cut.left || 0));
  const top = Math.round(height * (cut.top || 0));
  const w = width - left - Math.round(width * (cut.right || 0));
  const h = height - top - Math.round(height * (cut.bottom || 0));
  const info = await img
    .extract({ left, top, width: w, height: h })
    .resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
    .webp({ quality })
    .toFile(join(DEST, name + '.webp'));
  console.log(`${name.padEnd(12)} ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} КБ`);
}

// --- Обложка ---
// Фото Ольги (ТЗ 13.12): деревянный дом на лугу, овцы. Вынуто из «ТЗ итог.pdf»:
// там оно 1920×1080 — крупнее, чем присланное отдельным фото (1280×720).
const COVER = join(DEC13, 'pdf', 'oblozhka-1920x1080.jpeg');
await save(COVER, 'cover', { maxSide: 1920, quality: 88 });
// Вертикальный кадр для телефона: из широкого там видна лишь половина дома.
// Дом и овцы — как на фото, небо сверху и трава снизу продолжены из него же.
await save(join(DEC13, 'oblozhka-telefon.png'), 'cover-tall', { maxSide: 2340, quality: 86 });
// Картинка для ссылок в мессенджерах — 1,91 : 1, тот же кадр
await save(COVER, 'og', { cut: { top: 30 / 1080, bottom: 45 / 1080 }, maxSide: 1920, quality: 84 });

// --- Эмблема «Перевоплощение» ---
// Рисунок с макета Ольги, снятый с бумажного фона (прозрачный). Слова под ним
// на странице набраны шрифтами сайта, поэтому чёткие на любом экране.
await save(join(DEC13, 'emblema-eskiz.png'), 'emblem', { maxSide: 900, quality: 88 });

// --- Пары «до / после» для слайдера ---
// Кадр — по образцу Ольги (ТЗ 01.12, слайд 7, «приблизить кадр»): вся
// ширина, по высоте от 536 до 1804 px из 2400 — дом, пруд с отражением и
// полоса травы. Небо сверху и трава снизу ушли, дом в кадре крупнее, а знак
// Avito внизу уходит в срез сам. Срез одинаковый у всех семи кадров, поэтому
// совпадение в слайдере сохраняется; все шесть домов в него уместились.
const PAIR = { cut: { top: 536 / 2400, bottom: 596 / 2400 }, maxSide: 1792, quality: 84 };
await save(join(A, '3', 'IMG_20260913_185713.jpg'), 'before', {
  ...PAIR,
  size: { w: 1792, h: 2400 }, // как у рендеров — рендеры делались ровно с этого кадра
});
// Слайды 4 и 7 — рендеров в общем кадре у Ольги нет, сделаны нами в Nano Banana
// Pro (edit, 2K, 3:4) с этого же снимка: дом со слайда 4 (её рендер с другого
// ракурса) и дом из её референсов к слайду 7 (два белых объёма со стеклянным
// переходом). Первая версия седьмого, v4-barnhouse-otkloneno.png, отклонена.
await save(join(SRC, 'fal', 'v1-villa.png'), 'v1-after', PAIR);
await save(join(A, '5', '4.jpeg'), 'v2-after', PAIR);
await save(join(A, '6', '5.jpeg'), 'v3-after', PAIR);
await save(join(SRC, 'fal', 'v4-twin.png'), 'v4-after', PAIR);
await save(join(A, '8', '2.jpeg'), 'v5-after', PAIR);
await save(join(A, '9', '1.jpeg'), 'v6-after', PAIR);

// Рендер Ольги с 4-го слайда — другой ракурс (шире и ближе), со шторкой не
// совместить; идёт первым в ряд материалов варианта 1.
// В правом нижнем углу и у него остался знак Avito — рендер делали с
// фото из объявления.
await save(join(SRC, 'pptx', 'v1-render.png'), 'v1-render', {
  cut: { bottom: 0.06 },
  maxSide: 1920,
  quality: 84,
});

// Вариант 4: два референса с этим же домом Ольга вычеркнула (ТЗ 01.12,
// слайд 5) и написала «вставить кадр». Ставим на их место крупный план
// нашего дома — фрагмент того же рендера: белые объёмы, стеклянный переход,
// кашпо со злаками, отражение.
await save(join(SRC, 'fal', 'v4-twin.png'), 'v4-frame', {
  cut: { left: 246 / 1792, right: 246 / 1792, top: 660 / 2400, bottom: 873 / 2400 },
  maxSide: 1400,
  quality: 84,
});

// Вариант 3: мудборд «задвоился» с вариантом 5 (один файл). Ольга прислала
// новый (ТЗ 15.12) — ставим на место дубля, имя v3-m2 прежнее.
await save(join(DEC13, 'v3-mood.png'), 'v3-m2', { maxSide: 1400, quality: 82 });

// Вариант 6: дом крупным планом, первым в ряду материалов (ТЗ 13.12, слайд 8).
// Ольга вставила уменьшенный фрагмент 511×235 — берём то же место из
// исходного рендера.
await save(join(A, '9', '1.jpeg'), 'v6-frame', {
  cut: { left: 208 / 1792, right: 236 / 1792, top: 848 / 2400, bottom: 932 / 2400 },
  maxSide: 1400,
  quality: 84,
});

// --- Исходный объект: фото из объявления ---
// Карты со спутника Ольга вычеркнула (ТЗ 01.12, слайд 1), пятое фото дома
// добавила. Первое — тот же кадр, что «сейчас» в слайдере, но целиком.
const AVITO = { cut: { bottom: 0.08 } };
await save(join(A, '3', 'IMG_20260913_185713.jpg'), 'house-0', AVITO);
await save(join(A, '3', 'IMG_20260913_185708.jpg'), 'house-1', AVITO);
await save(join(A, '3', 'IMG_20260913_185725.jpg'), 'house-2', AVITO);
await save(join(A, '3', 'IMG_20260913_185733.jpg'), 'house-3', AVITO);
await save(join(DOP, 'IMG_20260913_185659.jpg'), 'house-4', AVITO);

// --- Ольга и архитектор Андрей Быстров (съёмка фотографа, «доп фото») ---
await save(join(DOP, 'BOYKO_MIG-1069 (2).jpg'), 'team', { maxSide: 1800, quality: 82 });

// --- Материалы и референсы к каждому варианту (порядок — как в папках) ---
// ТЗ 01.12: варианту 1 добавлен вход со ступенями (слайд 2), варианту 6 —
// терраса (слайд 7); у варианта 4 убраны два референса с самим домом
// (бывшие v4-m3, v4-m4), у варианта 6 — дом с тёмной кровлей (бывший v6-m1).
// Папка — номер слайда в архиве или DOP («доп фото»).
const M = [
  ['4', '24d92d771ea79c03be7c646cb76377cc.jpg', 'v1-m1'],
  ['4', '9880b3bb7254f71ea12e38d26c323946.jpg', 'v1-m2'],
  [DOP, '13c72354e8e8752c034a971534ebf686.jpg', 'v1-m3'],

  ['5', '15209a9557ed400195acd63387de2850.jpg', 'v2-m1'],
  ['5', '2e77c9aafac8f371af2dce80fdefc906.jpg', 'v2-m2'],
  ['5', '3390a404d00525500355128018e343be.jpg', 'v2-m3'],
  ['5', '72b198a2a655cbceee251b7d5d588fe8.jpg', 'v2-m4'],
  ['5', '8772d101639019bc77a1eeac23087e82.jpg', 'v2-m5'],
  ['5', '9232d3c23bd0f458d7328718c6d383e4.jpg', 'v2-m6'],

  ['6', '2521c5c7659cacf7c4d2663977480811.jpg', 'v3-m1'],
  ['6', 'cb1f6594b29762ea4384d968530e316d.jpg', 'v3-m3', { top: 0.06 }], // подпись сайта

  ['7', '19103d6dbfb3757e45aa32c231c9024e.jpg', 'v4-m1'],
  ['7', '64701f6bf522eec347df5abfeccdaadf.jpg', 'v4-m2'],
  ['7', 'a3d05caeec37df2c269f07a9014a5bd0.jpg', 'v4-m5', { top: 0.13 }], // шапка сторис
  ['7', 'd88cbdc65ce0906c1f0b32ad5c9f30ff.jpg', 'v4-m6'],

  ['8', '0444c5b7338d4654ffc8f1d35d38dbf4.jpg', 'v5-m1'],
  ['8', '6e20402b2c2f0fbeb13751cfc7602ba1.jpg', 'v5-m2'],
  ['8', '8c88cb19f1d3fc25f43d2461ebce71e5.jpg', 'v5-m3'],

  ['9', '898610f5a4e3206792c4e15d999b804f.jpg', 'v6-m2'],
  ['9', 'de7cec2d356777f637091f747088e381.jpg', 'v6-m3'],
  [DOP, '0b907fe6ee33598992ea62082cad11a4.jpg', 'v6-m4'],
];
for (const [dir, file, name, cut] of M) {
  await save(join(dir === DOP ? DOP : join(A, dir), file), name, { cut });
}

console.log('\nГотово.');
