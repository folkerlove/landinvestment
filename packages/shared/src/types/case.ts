export type OwnerType = 'individual' | 'corporation';
export type CasePurpose = 'lease' | 'sale' | 'self_development' | 'other';

export interface CaseCreateDto {
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  ownerType: OwnerType;
  purpose: CasePurpose;
  addressText: string;
  pnu?: string;
  lat?: number;
  lng?: number;
}

export interface CaseResponse {
  id: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  ownerType: OwnerType;
  purpose: CasePurpose;
  addressText: string;
  pnu?: string;
  lat?: number;
  lng?: number;
  createdAt: string;
  updatedAt: string;
}
