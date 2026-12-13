import fs from 'node:fs';
import path from 'node:path';

const inputPath = process.argv[2] || 'data/pilot/family.json';
const outputPath = process.argv[3] || 'dist/family.ged';
const data = JSON.parse(fs.readFileSync(path.resolve(inputPath), 'utf8'));

const lines = [
  '0 HEAD',
  '1 SOUR GIA_PHA_VN',
  '1 GEDC',
  '2 VERS 5.5.1',
  '2 FORM LINEAGE-LINKED',
  '1 CHAR UTF-8',
];

for (const m of data.members) {
  lines.push(`0 @${m.id}@ INDI`);
  lines.push(`1 NAME ${m.name}`);
  lines.push(`1 SEX ${m.gender === 'male' ? 'M' : m.gender === 'female' ? 'F' : 'U'}`);
  if (m.birthDate?.solar) {
    lines.push('1 BIRT');
    lines.push(`2 DATE ${m.birthDate.solar}`);
    if (m.birthPlace) lines.push(`2 PLAC ${m.birthPlace}`);
  }
  if (!m.isLiving && m.deathDate?.solar) {
    lines.push('1 DEAT');
    lines.push(`2 DATE ${m.deathDate.solar}`);
  }
  if (m.biography) {
    lines.push(`1 NOTE ${m.biography.replace(/\r?\n/g, ' ')}`);
  }
}

lines.push('0 TRLR');
fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
fs.writeFileSync(path.resolve(outputPath), lines.join('\n'), 'utf8');
console.log(`Exported ${data.members.length} members to ${outputPath}`);
