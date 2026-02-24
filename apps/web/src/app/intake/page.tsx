'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import MapStub from '@/components/map-stub';
import { createCase, CaseCreatePayload } from '@/lib/api';

type OwnerType = 'individual' | 'corporation';
type Purpose = 'lease' | 'sale' | 'self_development' | 'other';

export default function IntakePage(): React.ReactElement {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<CaseCreatePayload>({
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    ownerType: 'individual',
    purpose: 'other',
    addressText: '',
  });

  const [mapLat, setMapLat] = useState<number | undefined>();
  const [mapLng, setMapLng] = useState<number | undefined>();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ): void => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocationSelect = (lat: number, lng: number): void => {
    setMapLat(lat);
    setMapLng(lng);
    setForm((prev) => ({ ...prev, lat, lng }));
  };

  const handleSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Basic validation
      if (!form.contactName.trim()) throw new Error('이름을 입력해주세요');
      if (!form.contactPhone.trim()) throw new Error('전화번호를 입력해주세요');
      if (!form.addressText.trim()) throw new Error('주소를 입력해주세요');

      const result = await createCase(form);

      // Store token in sessionStorage for case lookup
      sessionStorage.setItem(`case_token_${result.id}`, result.accessToken);

      router.push(`/cases/${result.id}?token=${result.accessToken}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold text-gray-900">
        내 토지 진단 신청
      </h1>
      <p className="mb-8 text-gray-600">
        아래 정보를 입력하면 규제/리스크 요약 리포트를 받으실 수 있습니다.
      </p>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 연락처 정보 */}
        <fieldset className="rounded-lg border border-gray-200 p-4">
          <legend className="px-2 text-sm font-semibold text-gray-700">
            연락처 정보
          </legend>
          <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contactName" className="block text-sm font-medium text-gray-700">
                이름 *
              </label>
              <input
                id="contactName"
                name="contactName"
                type="text"
                required
                value={form.contactName}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <div>
              <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700">
                전화번호 *
              </label>
              <input
                id="contactPhone"
                name="contactPhone"
                type="tel"
                required
                placeholder="010-1234-5678"
                value={form.contactPhone}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700">
                이메일 (선택)
              </label>
              <input
                id="contactEmail"
                name="contactEmail"
                type="email"
                value={form.contactEmail}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
          </div>
        </fieldset>

        {/* 소유자/목적 */}
        <fieldset className="rounded-lg border border-gray-200 p-4">
          <legend className="px-2 text-sm font-semibold text-gray-700">
            소유자 정보
          </legend>
          <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ownerType" className="block text-sm font-medium text-gray-700">
                소유자 유형 *
              </label>
              <select
                id="ownerType"
                name="ownerType"
                value={form.ownerType}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="individual">개인</option>
                <option value="corporation">법인</option>
              </select>
            </div>
            <div>
              <label htmlFor="purpose" className="block text-sm font-medium text-gray-700">
                목적 *
              </label>
              <select
                id="purpose"
                name="purpose"
                value={form.purpose}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="lease">임대</option>
                <option value="sale">매각</option>
                <option value="self_development">자체개발</option>
                <option value="other">기타</option>
              </select>
            </div>
          </div>
        </fieldset>

        {/* 주소/지도 */}
        <fieldset className="rounded-lg border border-gray-200 p-4">
          <legend className="px-2 text-sm font-semibold text-gray-700">
            대상지 정보
          </legend>
          <div className="mt-2 space-y-4">
            <div>
              <label htmlFor="addressText" className="block text-sm font-medium text-gray-700">
                주소/지번 *
              </label>
              <input
                id="addressText"
                name="addressText"
                type="text"
                required
                placeholder="예: 서울특별시 강남구 역삼동 123-45"
                value={form.addressText}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <div>
              <label htmlFor="pnu" className="block text-sm font-medium text-gray-700">
                PNU 코드 (선택)
              </label>
              <input
                id="pnu"
                name="pnu"
                type="text"
                value={form.pnu || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <MapStub
              lat={mapLat}
              lng={mapLng}
              address={form.addressText}
              onLocationSelect={handleLocationSelect}
            />
          </div>
        </fieldset>

        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500">
            ※ 본 서비스는 참고용이며, 최종 판단은 관할 기관 확인이 필요합니다.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? '접수 중...' : '진단 신청하기'}
          </button>
        </div>
      </form>
    </main>
  );
}
