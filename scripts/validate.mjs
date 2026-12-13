import fs from 'node:fs';
import path from 'node:path';

const targetPath = process.argv[2] || 'data/pilot/family.json';
const raw = fs.readFileSync(path.resolve(targetPath), 'utf8');
const data = JSON.parse(raw);

const errors = [];
const warnings = [];
const byId = new Map();

for (const m of data.members || []) {
  if (!m.id || !m.name || !m.gender || !m.generation) {
    errors.push(`Member missing required fields: ${JSON.stringify(m)}`);
    continue;
  }
  if (byId.has(m.id)) {
    errors.push(`Duplicate member id: ${m.id}`);
  }
  byId.set(m.id, m);
}

for (const m of data.members || []) {
  for (const pid of m.parentIds || []) {
    const parent = byId.get(pid);
    if (!parent) {
      errors.push(`Member ${m.id} references missing parentId: ${pid}`);
    } else if (parent.generation >= m.generation) {
      errors.push(`Generation mismatch: ${m.id} (gen ${m.generation}) has parent ${pid} (gen ${parent.generation})`);
    }
  }
  if (m.approvalStatus === 'approved' && (!m.sources || m.sources.length === 0)) {
    warnings.push(`Approved member ${m.id} (${m.name}) has no source citation.`);
  }
}

// Cycle detection (DFS)
const visiting = new Set();
const visited = new Set();
function hasCycle(id) {
  if (visiting.has(id)) return true;
  if (visited.has(id)) return false;
  visiting.add(id);
  const m = byId.get(id);
  for (const pid of m?.parentIds || []) {
    if (hasCycle(pid)) return true;
  }
  visiting.delete(id);
  visited.add(id);
  return false;
}
for (const id of byId.keys()) {
  if (hasCycle(id)) {
    errors.push(`Cycle detected involving member ${id}`);
    break;
  }
}

console.log(`Validated ${byId.size} members in ${targetPath}`);
if (warnings.length) {
  console.warn(`Warnings (${warnings.length}):\n  - ${warnings.join('\n  - ')}`);
}
if (errors.length) {
  console.error(`Errors (${errors.length}):\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log('OK: No schema or graph errors.');
