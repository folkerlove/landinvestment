'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getAdminCases, isAdminLoggedIn, AdminCaseItem } from '@/lib/admin-api';

const PURPOSE_LABELS: Record<string, string> = {
  lease: '임대',
  sale: '매각',
  self_development: '자체개발',
  other: '기타',
};

export default function AdminCasesPage(): React.ReactElement {
  const router = useRouter();
  const [cases, setCases] = useState<AdminCaseItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.push('/admin/login');
      return;
    }

    const fetchCases = async (): Promise<void> => {
      try {
        const result = await getAdminCases(page);
        setCases(result.data);
        setTotal(result.total);
      } catch {
        router.push('/admin/login');
      } finally {
        setLoading(false);
      }
    };

    fetchCases();
  }, [page, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">로딩 중...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          케이스 관리 ({total}건)
        </h1>
        <button
          onClick={() => {
            sessionStorage.removeItem('admin_token');
            router.push('/admin/login');
          }}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          로그아웃
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                신청자
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                주소
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                목적
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                접수일
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                메모
              </th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {cases.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium">
                  {c.contactName}
                </td>
                <td className="max-w-xs truncate px-4 py-3 text-sm text-gray-600">
                  {c.addressText}
                </td>
                <td className="px-4 py-3 text-sm">
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                    {PURPOSE_LABELS[c.purpose] || c.purpose}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {new Date(c.createdAt).toLocaleDateString('ko-KR')}
                </td>
                <td className="max-w-[120px] truncate px-4 py-3 text-xs text-gray-400">
                  {c.adminMemo || '-'}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/cases/${c.id}`}
                    className="text-sm font-medium text-primary-600 hover:underline"
                  >
                    상세
                  </Link>
                </td>
              </tr>
            ))}
            {cases.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  등록된 케이스가 없습니다
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > 20 && (
        <div className="mt-4 flex justify-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded border px-3 py-1 text-sm disabled:opacity-50"
          >
            이전
          </button>
          <span className="px-3 py-1 text-sm text-gray-600">
            {page} / {Math.ceil(total / 20)}
          </span>
          <button
            disabled={page >= Math.ceil(total / 20)}
            onClick={() => setPage((p) => p + 1)}
            className="rounded border px-3 py-1 text-sm disabled:opacity-50"
          >
            다음
          </button>
        </div>
      )}
    </main>
  );
}
