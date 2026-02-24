const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function getAdminToken(): string {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('admin_token') || '';
  }
  return '';
}

async function adminRequest<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    if (res.status === 401) {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('admin_token');
        window.location.href = '/admin/login';
      }
      throw new Error('Unauthorized');
    }
    const error = await res.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

export interface AdminCaseItem {
  id: string;
  contactName: string;
  contactPhone: string;
  ownerType: string;
  purpose: string;
  addressText: string;
  adminMemo: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function getAdminCases(
  page = 1,
  limit = 20,
): Promise<{ data: AdminCaseItem[]; total: number; requestId: string }> {
  return adminRequest(`/api/admin/cases?page=${page}&limit=${limit}`);
}

export async function getAdminCase(
  id: string,
): Promise<{ data: AdminCaseItem; requestId: string }> {
  return adminRequest(`/api/admin/cases/${id}`);
}

export async function updateAdminCase(
  id: string,
  data: { adminMemo?: string },
): Promise<{ data: AdminCaseItem; requestId: string }> {
  return adminRequest(`/api/admin/cases/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function regenerateReport(
  caseId: string,
): Promise<{ reportId: string; status: string; requestId: string }> {
  return adminRequest(`/api/admin/cases/${caseId}/report`, {
    method: 'POST',
  });
}

export function setAdminToken(token: string): void {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('admin_token', token);
  }
}

export function isAdminLoggedIn(): boolean {
  if (typeof window !== 'undefined') {
    return !!sessionStorage.getItem('admin_token');
  }
  return false;
}
