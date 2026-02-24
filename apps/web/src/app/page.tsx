import Link from 'next/link';

export default function Home(): React.ReactElement {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="max-w-2xl text-center">
        <h1 className="mb-4 text-4xl font-bold text-gray-900">
          내 토지, 개발 가능성을 확인하세요
        </h1>
        <p className="mb-8 text-lg text-gray-600">
          주소/지번만 입력하면 규제/리스크 요약과 다음 액션이 포함된 리포트를 받을 수 있습니다.
        </p>
        <Link
          href="/intake"
          className="inline-block rounded-lg bg-primary-600 px-8 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-primary-700"
        >
          내 토지 진단받기
        </Link>
        <p className="mt-4 text-sm text-gray-400">
          ※ 본 서비스는 참고용이며, 최종 인허가/법률 판단은 관할 기관 확인이 필요합니다.
        </p>
      </div>
    </main>
  );
}
