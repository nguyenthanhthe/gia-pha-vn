import fs from 'node:fs';
import path from 'node:path';

const memberId = process.argv[2] || 'gen3-01';
const inputPath = process.argv[3] || 'data/pilot/family.json';
const tuviProfilesDir = 'e:\\tuvi-master\\profiles';

const data = JSON.parse(fs.readFileSync(path.resolve(inputPath), 'utf8'));
const m = data.members.find((x) => x.id === memberId);
if (!m) {
  console.error(`Member ${memberId} not found.`);
  process.exit(1);
}
if (!m.birthDate?.solar || !m.birthDate?.time) {
  console.error(`Member ${m.name} (${m.id}) lacks complete solar birthDate and time for tuvi-master.`);
  process.exit(1);
}

const slug = m.name
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const outDir = path.join(tuviProfilesDir, `${slug}-${m.birthDate.solar}`);
fs.mkdirSync(outDir, { recursive: true });

const profile = {
  name: m.name,
  gender: m.gender,
  birthDateSolar: m.birthDate.solar,
  birthDateLunar: m.birthDate.lunar || null,
  birthTime: m.birthDate.time,
  birthPlace: m.birthPlace || data.meta.origin,
  source: `gia-pha-vn:${m.id}`
};

const outFile = path.join(outDir, 'profile.json');
fs.writeFileSync(outFile, JSON.stringify(profile, null, 2), 'utf8');
console.log(`Exported ${m.name} to ${outFile}`);
