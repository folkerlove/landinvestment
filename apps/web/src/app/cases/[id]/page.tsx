'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface CaseData {
  id: string;
  contactName: string;
  ownerType: string;
  purpose: string;
  addressText: string;
  pnu?: string;
  lat?: number;
  lng?: number;
  createdAt: string;
  updatedAt: string;
}

export default function CaseDetailPage(): React.ReactElement {
  const params = useParams();
  const searchParams = useSearchParams();
  const caseId = params.id as string;
  const token = searchParams.get('token') || '';

  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCase = async (): Promise<void> => {
      try {
        const API_BASE =
          process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
        const res = await fetch(
          `${API_BASE}/api/public/cases/${caseId}?token=${token}`,
        );

        if (!res.ok) {
          throw new Error('케이스를 찾을 수 없습니다');
        }

        const json = await res.json();
        setCaseData(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : '오류가 발생했습니다');
      } finally {
        setLoading(false);
      }
    };

    if (caseId && token) {
      fetchCase();
    } else {
      setError('유효하지 않은 접근입니다');
      setLoading(false);
    }
  }, [caseId, token]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-gray-500">로딩 중...</div>
      </main>
    );
  }

  if (error || !caseData) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-500">{error || '데이터를 불러올 수 없습니다'}</p>
          <Link href="/" className="text-primary-600 hover:underline">
            홈으로 돌아가기
          </Link>
        </div>
      </main>
    );
  }

  const purposeLabels: Record<string, string> = {
    lease: '임대',
    sale: '매각',
    self_development: '자체개발',
    other: '기타',
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">케이스 상세</h1>
        <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
          접수 완료
        </span>
      </div>

      <div className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">신청자</p>
            <p className="font-medium">{caseData.contactName}</p>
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
              {purposeLabels[caseData.purpose] || caseData.purpose}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">접수일</p>
            <p className="font-medium">
              {new Date(caseData.createdAt).toLocaleDateString('ko-KR')}
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm text-gray-500">대상지 주소</p>
          <p className="font-medium">{caseData.addressText}</p>
          {caseData.pnu && (
            <p className="text-xs text-gray-400">PNU: {caseData.pnu}</p>
          )}
        </div>

        {caseData.lat && caseData.lng && (
          <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50">
            <p className="text-sm text-gray-500">
              📍 위도: {caseData.lat.toFixed(4)}, 경도:{' '}
              {caseData.lng.toFixed(4)}
            </p>
          </div>
        )}

        <div className="border-t border-gray-200 pt-4">
          <p className="text-xs text-gray-400">
            ※ 본 서비스는 참고용이며, 최종 인허가/법률 판단은 관할 기관 확인이
            필요합니다.
          </p>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/intake"
          className="text-sm text-primary-600 hover:underline"
        >
          새 진단 신청하기
        </Link>
      </div>
    </main>
  );
}
