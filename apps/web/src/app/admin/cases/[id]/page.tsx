'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  getAdminCase,
  updateAdminCase,
  regenerateReport,
  isAdminLoggedIn,
  AdminCaseItem,
} from '@/lib/admin-api';

const PURPOSE_LABELS: Record<string, string> = {
  lease: '임대',
  sale: '매각',
  self_development: '자체개발',
  other: '기타',
};

export default function AdminCaseDetailPage(): React.ReactElement {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;

  const [caseData, setCaseData] = useState<AdminCaseItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [memo, setMemo] = useState('');
  const [saving, setSaving] = useState(false);
  const [reportMsg, setReportMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.push('/admin/login');
      return;
    }

    const fetchCase = async (): Promise<void> => {
      try {
        const result = await getAdminCase(caseId);
        setCaseData(result.data);
        setMemo(result.data.adminMemo || '');
      } catch {
        router.push('/admin/login');
      } finally {
        setLoading(false);
      }
    };

    fetchCase();
  }, [caseId, router]);

  const handleSaveMemo = async (): Promise<void> => {
    setSaving(true);
    try {
      const result = await updateAdminCase(caseId, { adminMemo: memo });
      setCaseData(result.data);
    } catch {
      // handled by admin-api redirect
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async (): Promise<void> => {
    try {
      const result = await regenerateReport(caseId);
      setReportMsg(`리포트 재생성 요청 완료 (ID: ${result.reportId})`);
    } catch (err) {
      setReportMsg(
        err instanceof Error
          ? err.message
          : '리포트 재생성 요청에 실패했습니다',
      );
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">로딩 중...</p>
      </main>
    );
  }

  if (!caseData) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-red-500">케이스를 찾을 수 없습니다</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6">
        <Link
          href="/admin/cases"
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← 목록으로
        </Link>
      </div>

      <h1 className="mb-6 text-2xl font-bold text-gray-900">케이스 상세</h1>

      <div className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">신청자</p>
            <p className="font-medium">{caseData.contactName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">연락처</p>
            <p className="font-medium">{caseData.contactPhone}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">소유자 유형</p>
            <p className="font-medium">
              {caseData.ownerType === 'individual' ? '개인' : '법인'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">목적</p>
            <p className="font-medium">
              {PURPOSE_LABELS[caseData.purpose] || caseData.purpose}
            </p>
          </div>
          <div className="col-span-2">
            <p className="text-sm text-gray-500">주소</p>
            <p className="font-medium">{caseData.addressText}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">접수일</p>
            <p className="font-medium">
              {new Date(caseData.createdAt).toLocaleString('ko-KR')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">수정일</p>
            <p className="font-medium">
              {new Date(caseData.updatedAt).toLocaleString('ko-KR')}
            </p>
          </div>
        </div>

        {/* Admin Memo */}
        <div className="border-t border-gray-200 pt-4">
          <label
            htmlFor="adminMemo"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            내부 메모
          </label>
          <textarea
            id="adminMemo"
            rows={3}
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            placeholder="내부 메모를 입력하세요..."
          />
          <button
            onClick={handleSaveMemo}
            disabled={saving}
            className="mt-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? '저장 중...' : '메모 저장'}
          </button>
        </div>

        {/* Report Actions */}
        <div className="border-t border-gray-200 pt-4">
          <h3 className="mb-2 text-sm font-semibold text-gray-700">
            리포트 관리
          </h3>
          <button
            onClick={handleRegenerate}
            className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            리포트 재생성
          </button>
          {reportMsg && (
            <p className="mt-2 text-sm text-gray-600">{reportMsg}</p>
          )}
        </div>
      </div>
    </main>
  );
}
