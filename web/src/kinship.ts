import { Member } from './types';

export function computeKinship(a: Member, b: Member, byId: Map<string, Member>): string {
  if (a.id === b.id) return 'Cùng một người';
  const diff = b.generation - a.generation;

  if (diff === 0) {
    if (a.spouses?.some((s) => s.id === b.id)) {
      return a.gender === 'male' ? 'Chồng — Vợ' : 'Vợ — Chồng';
    }
    const orderA = a.birthOrder ?? 99;
    const orderB = b.birthOrder ?? 99;
    if (orderA < orderB) return `${a.gender === 'male' ? 'Anh' : 'Chị'} — Em`;
    if (orderA > orderB) return `Em — ${b.gender === 'male' ? 'Anh' : 'Chị'}`;
    return 'Cùng đời (Anh/Chị/Em)';
  }

  const elder = diff > 0 ? a : b;
  const younger = diff > 0 ? b : a;
  const absDiff = Math.abs(diff);

  const isDirectParent = younger.parentIds?.includes(elder.id);
  if (absDiff === 1) {
    if (isDirectParent) return `${elder.gender === 'male' ? 'Cha' : 'Mẹ'} — Con`;
    const elderOrder = elder.birthOrder ?? 99;
    const parent = younger.parentIds?.map((id) => byId.get(id)).find(Boolean);
    const parentOrder = parent?.birthOrder ?? 99;
    if (elderOrder < parentOrder) return `Bác — Cháu`;
    return `${elder.gender === 'male' ? 'Chú' : 'Cô'} — Cháu`;
  }
  if (absDiff === 2) return `${elder.gender === 'male' ? 'Ông' : 'Bà'} — Cháu`;
  if (absDiff === 3) return 'Cụ — Chắt';
  if (absDiff === 4) return 'Kỵ — Chút';
  return `Cách ${absDiff} đời`;
}
