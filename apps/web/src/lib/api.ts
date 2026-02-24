const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface ApiResponse<T> {
  data: T;
  requestId: string;
}

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

export interface CaseCreatePayload {
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  ownerType: 'individual' | 'corporation';
  purpose: 'lease' | 'sale' | 'self_development' | 'other';
  addressText: string;
  pnu?: string;
  lat?: number;
  lng?: number;
}

export interface CaseCreateResponse {
  id: string;
  accessToken: string;
  requestId: string;
}

export async function createCase(
  payload: CaseCreatePayload,
): Promise<CaseCreateResponse> {
  const res = await fetch(`${API_BASE}/api/public/cases`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function getCaseByToken(
  caseId: string,
  token: string,
): Promise<ApiResponse<Record<string, unknown>>> {
  return request(`/api/public/cases/${caseId}?token=${token}`);
}

export interface ProductItem {
  id: string;
  name: string;
  priceKrw: number;
  reportDepth: Record<string, unknown>;
  isActive: boolean;
}

export async function getProducts(): Promise<{
  data: ProductItem[];
  requestId: string;
}> {
  return request('/api/public/products');
}

export async function requestReport(
  caseId: string,
): Promise<{ reportId: string; status: string; requestId: string }> {
  const res = await fetch(`${API_BASE}/api/public/cases/${caseId}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}
