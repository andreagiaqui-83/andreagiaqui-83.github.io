'use strict';
// Optional maintenance tool: npm install --no-save sharp@0.35.5
// Re-encode approved sources; no crop, enlargement or changes to the composition.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..');
const output = 'assets/services/optimized-20261201';
const images = [
  ['interior', 'lezioni-autocad/assets/servizi-cad-bim-interior-1440.webp', 45],
  ['pdf-dwg', 'assets/services/pdf-immagini-dwg-revit-1440.webp', 55],
  ['revit', 'assets/services/revit-casa-render-1440.webp', 50],
  ['nuvola', 'assets/services/nuvola-punti-cad-bim-1440.webp', 55],
  ['render', 'assets/portfolio/riqualificazione/render-stato-progetto.webp', 50],
];
(async () => {
  fs.mkdirSync(path.join(root, output), { recursive: true });
  const report = [];
  for (const [name, source, quality] of images) {
    for (const width of [640, 768, 960, 1200, 1440]) {
      const file = `${output}/${name}-${width}.avif`;
      const info = await sharp(path.join(root, source))
        .resize({ width, withoutEnlargement: true })
        .avif({ quality, effort: 6, chromaSubsampling: '4:2:0' })
        .toFile(path.join(root, file));
      report.push({ source, file, width: info.width, height: info.height, bytes: info.size });
    }
  }
  console.log(JSON.stringify({ sharp: sharp.versions.sharp, images: report }, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
