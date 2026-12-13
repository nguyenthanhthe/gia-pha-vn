import fs from 'node:fs';
import path from 'node:path';

const inputPath = process.argv[2] || 'data/pilot/family.json';
const outputPath = process.argv[3] || 'dist/gia-pha-print.html';
const data = JSON.parse(fs.readFileSync(path.resolve(inputPath), 'utf8'));

const byGen = new Map();
for (const m of data.members) {
  const list = byGen.get(m.generation) || [];
  list.push(m);
  byGen.set(m.generation, list);
}

const rowsHtml = [...byGen.entries()]
  .sort((a, b) => a[0] - b[0])
  .map(([gen, list]) => `
    <section class="gen">
      <h2>Đời thứ ${gen}</h2>
      <div class="cards">
        ${list.map((m) => `
          <div class="card">
            <div class="name">${m.name}</div>
            <div class="meta">${m.isLiving ? 'Còn sống' : `Giỗ: ${m.deathDate?.lunar || m.deathDate?.solar || 'Chưa rõ'}`}</div>
            <div class="status">${m.approvalStatus === 'approved' ? 'Đã duyệt' : 'Bản nháp'}</div>
          </div>
        `).join('')}
      </div>
    </section>
  `).join('');

const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>Bản In Gia Phả — ${data.meta.clanName}</title>
  <style>
    @page { size: A3 landscape; margin: 16mm; }
    body { font-family: Georgia, serif; color: #222; margin: 0; }
    header { text-align: center; border-bottom: 2px solid #8b1e1e; padding-bottom: 10px; margin-bottom: 20px; }
    h1 { color: #8b1e1e; margin: 0; }
    .gen { margin-bottom: 18px; page-break-inside: avoid; }
    .gen h2 { font-size: 14pt; color: #8b1e1e; border-left: 4px solid #8b1e1e; padding-left: 8px; }
    .cards { display: flex; flex-wrap: wrap; gap: 12px; }
    .card { border: 1px solid #999; padding: 8px 12px; min-width: 180px; border-radius: 4px; }
    .name { font-weight: bold; font-size: 11pt; }
    .meta, .status { font-size: 9pt; color: #555; margin-top: 4px; }
  </style>
</head>
<body>
  <header>
    <h1>${data.meta.clanName} — ${data.meta.branchName || ''}</h1>
    <p>Quê quán: ${data.meta.origin} • Bản in kiểm duyệt / lưu trữ (${data.meta.updatedAt})</p>
  </header>
  ${rowsHtml}
</body>
</html>`;

fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
fs.writeFileSync(path.resolve(outputPath), html, 'utf8');
console.log(`Generated print-ready A3 HTML at ${outputPath} (open in browser -> Ctrl+P -> Save as PDF).`);
