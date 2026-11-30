/**
 * Страница «Реконструкция недостроенных домов» — материалы Ольги от 27.11.2026:
 * презентация «презентация.pptx» (9 слайдов) и архив «Муроду по стр» с папками
 * 3…9 по номерам слайдов. Папки 1 (обложка) и 2 (фото с архитектором) Ольга
 * пришлёт позже; обложку пока берём из самой презентации.
 *
 * Что здесь делается с исходниками:
 *  - «до» (фото из объявления, 720×960) приводится к размеру рендеров
 *    1792×2400. Рендеры 5, 6, 8, 9-го слайдов построены ровно на этом снимке —
 *    облака, пруд и трава совпадают попиксельно (проверено наложением 50/50),
 *    поэтому пары идут в слайдер «Сейчас / Проект».
 *  - на снимках из объявления в правом нижнем углу водяной знак Avito; у пар
 *    «до/после» срезаем низ одинаково (7 %), чтобы не сбить совмещение.
 *  - со скриншотов убираем интерфейс: кнопки и подписи Яндекс.Карт, шапку
 *    сторис Instagram, подписи сайтов-источников по краям.
 *
 * Источники: go-design-demo/olga-nov27/pages (архив), olga-nov27/pptx
 * (две картинки, которых нет в архиве: обложка и рендер 4-го слайда —
 * в презентации он 1920×1290, в папке только уменьшенный 1002×610) и
 * olga-nov27/fal (наши рендеры вариантов 1 и 4 в общем кадре).
 */
import sharp from 'sharp';
import { mkdirSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'C:/Users/admin/Desktop/go-design-demo/olga-nov27';
const A = join(SRC, 'pages', 'Муроду по стр');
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

// --- Обложка (слайд 1) — временная, Ольга пришлёт свою ---
await save(join(SRC, 'pptx', 'cover.png'), 'cover', { maxSide: 1920 });

// --- Пары «до / после» для слайдера ---
// Низ 7 % — там водяной знак Avito; у рендеров режем столько же, чтобы
// совпадение сохранилось.
const PAIR = { cut: { bottom: 0.07 }, maxSide: 2400, quality: 84 };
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

// --- Исходный объект (слайд 3): фото из объявления и карта ---
const AVITO = { cut: { bottom: 0.08 } };
await save(join(A, '3', 'IMG_20260913_185708.jpg'), 'house-1', AVITO);
await save(join(A, '3', 'IMG_20260913_185725.jpg'), 'house-2', AVITO);
await save(join(A, '3', 'IMG_20260913_185733.jpg'), 'house-3', AVITO);
// Карты: справа кнопки масштаба и 3D, снизу логотип и строка правообладателей,
// у второй ещё панель инструментов сверху справа.
await save(join(A, '3', 'IMG_20260913_185740.jpg'), 'map-1', { cut: { right: 0.08, bottom: 0.09 } });
await save(join(A, '3', 'IMG_20260913_185744.jpg'), 'map-2', {
  cut: { top: 0.08, right: 0.08, bottom: 0.07 },
});

// --- Материалы и референсы к каждому варианту (порядок — как в папках) ---
const M = [
  ['4', '24d92d771ea79c03be7c646cb76377cc.jpg', 'v1-m1'],
  ['4', '9880b3bb7254f71ea12e38d26c323946.jpg', 'v1-m2'],

  ['5', '15209a9557ed400195acd63387de2850.jpg', 'v2-m1'],
  ['5', '2e77c9aafac8f371af2dce80fdefc906.jpg', 'v2-m2'],
  ['5', '3390a404d00525500355128018e343be.jpg', 'v2-m3'],
  ['5', '72b198a2a655cbceee251b7d5d588fe8.jpg', 'v2-m4'],
  ['5', '8772d101639019bc77a1eeac23087e82.jpg', 'v2-m5'],
  ['5', '9232d3c23bd0f458d7328718c6d383e4.jpg', 'v2-m6'],

  ['6', '2521c5c7659cacf7c4d2663977480811.jpg', 'v3-m1'],
  ['6', '6e20402b2c2f0fbeb13751cfc7602ba1.jpg', 'v3-m2'],
  ['6', 'cb1f6594b29762ea4384d968530e316d.jpg', 'v3-m3', { top: 0.06 }], // подпись сайта

  ['7', '19103d6dbfb3757e45aa32c231c9024e.jpg', 'v4-m1'],
  ['7', '64701f6bf522eec347df5abfeccdaadf.jpg', 'v4-m2'],
  ['7', '819b0ea2d68d224dabd11a66f38d3544.jpg', 'v4-m3'],
  ['7', 'IMG_20261123_160257.jpg', 'v4-m4'],
  ['7', 'a3d05caeec37df2c269f07a9014a5bd0.jpg', 'v4-m5', { top: 0.13 }], // шапка сторис
  ['7', 'd88cbdc65ce0906c1f0b32ad5c9f30ff.jpg', 'v4-m6'],

  ['8', '0444c5b7338d4654ffc8f1d35d38dbf4.jpg', 'v5-m1'],
  ['8', '6e20402b2c2f0fbeb13751cfc7602ba1.jpg', 'v5-m2'],
  ['8', '8c88cb19f1d3fc25f43d2461ebce71e5.jpg', 'v5-m3'],

  ['9', '10e483a95fa66d18fc6ea1d222825477.jpg', 'v6-m1', { top: 0.05, bottom: 0.05 }], // подписи
  ['9', '898610f5a4e3206792c4e15d999b804f.jpg', 'v6-m2'],
  ['9', 'de7cec2d356777f637091f747088e381.jpg', 'v6-m3'],
];
for (const [dir, file, name, cut] of M) await save(join(A, dir, file), name, { cut });

console.log('\nГотово.');
