export interface Member {
  id: string;
  name: string;
  otherNames?: { tu?: string; huy?: string; thuyHieu?: string };
  gender: 'male' | 'female' | 'unknown';
  generation: number;
  branch?: string;
  birthOrder?: number;
  isLiving: boolean;
  birthDate?: { solar?: string; lunar?: string; time?: string };
  deathDate?: { solar?: string; lunar?: string };
  birthPlace?: string;
  burialPlace?: { name: string; lat?: number; lng?: number };
  parentIds?: string[];
  spouses?: { id: string; role: string }[];
  biography?: string;
  sources?: { title: string; page: string; imagePath?: string; excerpt?: string }[];
  approvalStatus: 'draft' | 'reviewed' | 'approved';
  audit?: { draftedBy?: string; approvedBy?: string; approvedAt?: string };
}

export interface FamilyData {
  meta: {
    clanName: string;
    branchName?: string;
    origin: string;
    ancestralHall?: { name: string; address: string; lat: number; lng: number };
    updatedAt: string;
  };
  members: Member[];
}
