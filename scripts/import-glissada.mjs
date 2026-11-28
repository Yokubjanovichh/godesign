/**
 * Новый проект «Глиссада» — прислан Ольгой 30.08.2026 (архив «33А»,
 * презентация 30.08.2026.pptx, слайд 2).
 *
 * Порядок кадров — как в её папке: 1…24 (кухня-столовая, спальня, гостиная,
 * детская зона, рабочий стол), затем DSC_… — санузел, коридор, прихожая,
 * гардеробная. Обложку берём с кадра 3: столовая с медным светильником —
 * самый узнаваемый кадр проекта.
 */
import sharp from 'sharp';
import { readdirSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'C:/Users/admin/Desktop/go-design-demo/kom30-33a/33А';
const DEST = 'C:/Users/admin/Desktop/godesign/src/assets/projects/glissada';
const COVERS = 'C:/Users/admin/Desktop/godesign/src/assets/covers';
const COVER_FROM = '3.jpg';

if (!existsSync(DEST)) mkdirSync(DEST, { recursive: true });

// Сначала пронумерованные кадры, затем DSC_… — так они лежат у Ольги
const files = readdirSync(SRC)
  .filter((f) => /\.jpe?g$/i.test(f))
  .sort((a, b) => {
    const rank = (f) => (/^\d/.test(f) ? '0' : '1');
    return (
      rank(a).localeCompare(rank(b)) || a.localeCompare(b, undefined, { numeric: true })
    );
  });

let n = 0;
for (const f of files) {
  const name = String(++n).padStart(2, '0') + '.webp';
  const info = await sharp(join(SRC, f))
    .rotate()
    .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(join(DEST, name));
  console.log(`${name}  ← ${f.padEnd(20)} ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} КБ`);
}

const cover = await sharp(join(SRC, COVER_FROM))
  .rotate()
  .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 82 })
  .toFile(join(COVERS, 'glissada.webp'));
console.log(`\nобложка ← ${COVER_FROM}  ${cover.width}×${cover.height}  ${(cover.size / 1024).toFixed(0)} КБ`);
console.log(`Готово: ${n} кадров.`);
