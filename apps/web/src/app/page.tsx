'use client';

import Link from 'next/link';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';

/* ──────────────────────────────────────────────
   Icons (inline SVG for zero dependencies)
   ────────────────────────────────────────────── */
function IconMap() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="currentColor" opacity="0.12" />
      <path d="M12 28L18 25L22 28L28 24V12L22 16L18 12L12 16V28Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function IconDoc() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="currentColor" opacity="0.12" />
      <rect x="12" y="10" width="16" height="20" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <line x1="16" y1="16" x2="24" y2="16" stroke="currentColor" strokeWidth="1.5" />
      <line x1="16" y1="20" x2="22" y2="20" stroke="currentColor" strokeWidth="1.5" />
      <line x1="16" y1="24" x2="20" y2="24" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
function IconShield() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="currentColor" opacity="0.12" />
      <path d="M20 10L28 14V20C28 25 24 29 20 30C16 29 12 25 12 20V14L20 10Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M16 20L19 23L24 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function IconClock() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="currentColor" opacity="0.12" />
      <circle cx="20" cy="20" r="8" stroke="currentColor" strokeWidth="1.8" />
      <path d="M20 16V20L23 22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ──────────────────────────────────────────────
   Landing Page
   ────────────────────────────────────────────── */
export default function Home() {
  return (
    <>
      <Navbar />

      {/* ── Hero ────────────────────────────────── */}
      <section
        className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pt-16"
        style={{ background: 'var(--color-bg)' }}
      >
        {/* Decorative blobs */}
        <div
          className="absolute -left-32 -top-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'var(--color-primary)' }}
        />
        <div
          className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full opacity-15 blur-3xl"
          style={{ background: 'var(--color-secondary)' }}
        />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <span
            className="mb-4 inline-block rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider"
            style={{
              background: 'var(--color-primary)',
              color: 'var(--color-surface)',
              opacity: 0.9,
            }}
          >
            토지 개발 가능성 진단 서비스
          </span>

          <h1
            className="mb-6 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl"
            style={{ color: 'var(--color-text)' }}
          >
            내 토지,{' '}
            <span style={{ color: 'var(--color-primary)' }}>개발 가능성</span>을<br />
            지금 바로 확인하세요
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg opacity-70 sm:text-xl" style={{ color: 'var(--color-text)' }}>
            주소·지번만 입력하면 공공데이터 기반 규제/리스크 요약과 <br className="hidden sm:block" />
            다음 액션이 포함된 전문 리포트를 받을 수 있습니다.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/intake" className="btn-primary text-lg" style={{ padding: '0.875rem 2.5rem' }}>
              무료 진단 시작하기 →
            </Link>
            <Link href="#how-it-works" className="btn-secondary text-lg" style={{ padding: '0.875rem 2.5rem' }}>
              이용 방법 보기
            </Link>
          </div>

          <p className="mt-6 text-xs opacity-40" style={{ color: 'var(--color-text)' }}>
            ※ 본 서비스는 참고용이며, 최종 인허가/법률 판단은 관할 기관 확인이 필요합니다.
          </p>
        </div>
      </section>

      {/* ── Features ────────────────────────────── */}
      <section id="features" className="px-4 py-20 sm:px-6" style={{ background: 'var(--color-bg)' }}>
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <h2 className="mb-3 text-3xl font-bold sm:text-4xl" style={{ color: 'var(--color-text)' }}>
              왜 <span style={{ color: 'var(--color-primary)' }}>LandInsight</span>인가요?
            </h2>
            <p className="text-lg opacity-60" style={{ color: 'var(--color-text)' }}>
              복잡한 토지 규제를 한눈에, 전문가 수준의 분석을 합리적인 비용으로
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <IconMap />,
                title: '지도 기반 확인',
                desc: '대상지를 지도에서 직접 확인하고 주변 환경까지 한눈에 파악',
              },
              {
                icon: <IconDoc />,
                title: 'PDF 리포트',
                desc: '규제 체크리스트, 리스크 요약, 다음 액션이 포함된 전문 리포트',
              },
              {
                icon: <IconShield />,
                title: '공공데이터 기반',
                desc: '국토교통부, 지적도, 용도지역 등 공공 데이터 기반 객관적 분석',
              },
              {
                icon: <IconClock />,
                title: '빠른 결과',
                desc: '접수 후 빠르게 자동 분석, 전문가 검토까지 3영업일 이내',
              },
            ].map((f, i) => (
              <div
                key={i}
                className="theme-card flex flex-col items-start gap-4 p-6"
              >
                <div style={{ color: 'var(--color-primary)' }}>{f.icon}</div>
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed opacity-70" style={{ color: 'var(--color-text)' }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────── */}
      <section
        id="how-it-works"
        className="px-4 py-20 sm:px-6"
        style={{ background: 'var(--color-surface)' }}
      >
        <div className="mx-auto max-w-4xl">
          <div className="mb-14 text-center">
            <h2 className="mb-3 text-3xl font-bold sm:text-4xl" style={{ color: 'var(--color-text)' }}>
              간단한 3단계로 시작
            </h2>
            <p className="text-lg opacity-60" style={{ color: 'var(--color-text)' }}>
              어려운 건 우리가 할게요
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {[
              {
                step: '01',
                title: '정보 입력',
                desc: '토지 주소·지번, 소유자 유형, 개발 목적 등 기본 정보를 입력합니다.',
              },
              {
                step: '02',
                title: '자동 분석',
                desc: '공공데이터를 조회하여 용도지역, 규제, 리스크를 자동으로 분석합니다.',
              },
              {
                step: '03',
                title: '리포트 수령',
                desc: '규제 체크리스트와 다음 액션이 포함된 PDF 리포트를 받아보세요.',
              },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div
                  className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-2xl font-extrabold"
                  style={{
                    background: 'var(--color-primary)',
                    color: 'var(--color-surface)',
                    borderRadius: 'var(--radius)',
                  }}
                >
                  {s.step}
                </div>
                <h3 className="mb-2 text-xl font-bold" style={{ color: 'var(--color-text)' }}>
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed opacity-60" style={{ color: 'var(--color-text)' }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sample Report Preview ────────────────── */}
      <section className="px-4 py-20 sm:px-6" style={{ background: 'var(--color-bg)' }}>
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-3xl font-bold sm:text-4xl" style={{ color: 'var(--color-text)' }}>
              리포트 미리보기
            </h2>
            <p className="text-lg opacity-60" style={{ color: 'var(--color-text)' }}>
              실제 리포트에 포함되는 내용을 미리 확인하세요
            </p>
          </div>

          <div
            className="theme-card overflow-hidden"
            style={{ border: `2px solid var(--color-primary)`, opacity: 0.95 }}
          >
            <div className="p-4 text-sm font-bold" style={{ background: 'var(--color-primary)', color: 'var(--color-surface)' }}>
              📋 토지 개발 가능성 리포트 (샘플)
            </div>
            <div className="grid gap-6 p-6 md:grid-cols-2">
              <div>
                <h4 className="mb-2 text-sm font-bold uppercase tracking-wider opacity-50">기본 정보</h4>
                <table className="w-full text-sm">
                  <tbody>
                    {[
                      ['소재지', '서울시 강남구 역삼동 123-45'],
                      ['용도지역', '제2종일반주거지역'],
                      ['면적', '682.5㎡ (약 206.4평)'],
                      ['소유구분', '개인'],
                    ].map(([k, v]) => (
                      <tr key={k} className="border-b" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
                        <td className="py-2 pr-4 font-medium opacity-60">{k}</td>
                        <td className="py-2" style={{ color: 'var(--color-text)' }}>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-bold uppercase tracking-wider opacity-50">규제 체크리스트</h4>
                <ul className="space-y-2 text-sm">
                  {[
                    { label: '건폐율/용적률', status: '적합', ok: true },
                    { label: '개발행위허가', status: '확인 필요', ok: false },
                    { label: '군사시설 보호구역', status: '해당 없음', ok: true },
                    { label: '문화재 보호구역', status: '해당 없음', ok: true },
                    { label: '환경영향평가', status: '검토 필요', ok: false },
                  ].map((item) => (
                    <li key={item.label} className="flex items-center gap-2">
                      <span
                        className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold"
                        style={{
                          background: item.ok ? 'var(--color-secondary)' : 'var(--color-accent)',
                          color: '#fff',
                        }}
                      >
                        {item.ok ? '✓' : '!'}
                      </span>
                      <span className="opacity-70">{item.label}</span>
                      <span className="ml-auto font-medium" style={{ color: item.ok ? 'var(--color-secondary)' : 'var(--color-accent)' }}>
                        {item.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────── */}
      <section
        id="pricing"
        className="px-4 py-20 sm:px-6"
        style={{ background: 'var(--color-surface)' }}
      >
        <div className="mx-auto max-w-5xl">
          <div className="mb-14 text-center">
            <h2 className="mb-3 text-3xl font-bold sm:text-4xl" style={{ color: 'var(--color-text)' }}>
              합리적인 요금제
            </h2>
            <p className="text-lg opacity-60" style={{ color: 'var(--color-text)' }}>
              필요에 맞는 리포트를 선택하세요
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                name: 'Basic',
                price: '9,900',
                desc: '기본 규제 확인',
                features: ['용도지역 확인', '기본 규제 체크', '지도 위치 표시', 'PDF 리포트'],
                popular: false,
              },
              {
                name: 'Plus',
                price: '19,900',
                desc: '심층 분석 리포트',
                features: ['Basic 전체 포함', '개발행위허가 분석', '주변 개발 동향', '전문가 코멘트', '우선 처리'],
                popular: true,
              },
              {
                name: 'Pro',
                price: '29,900',
                desc: '전문가 상담 포함',
                features: ['Plus 전체 포함', '1:1 전문가 상담', '맞춤 개발 전략', '투자 수익 시뮬레이션', 'ROI 분석'],
                popular: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className="theme-card relative flex flex-col p-8"
                style={{
                  border: plan.popular ? `2px solid var(--color-primary)` : '1px solid rgba(0,0,0,0.08)',
                  transform: plan.popular ? 'scale(1.03)' : 'none',
                }}
              >
                {plan.popular && (
                  <span
                    className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 text-xs font-bold"
                    style={{ background: 'var(--color-primary)', color: 'var(--color-surface)' }}
                  >
                    인기
                  </span>
                )}
                <h3 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>
                  {plan.name}
                </h3>
                <p className="mt-1 text-sm opacity-50">{plan.desc}</p>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-extrabold" style={{ color: 'var(--color-primary)' }}>
                    ₩{plan.price}
                  </span>
                  <span className="text-sm opacity-50"> / 건</span>
                </div>
                <ul className="mb-8 flex-1 space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm opacity-70">
                      <span style={{ color: 'var(--color-secondary)' }}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/intake"
                  className={plan.popular ? 'btn-primary text-center' : 'btn-secondary text-center'}
                >
                  시작하기
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA / Trust ──────────────────────────── */}
      <section className="px-4 py-20 sm:px-6" style={{ background: 'var(--color-bg)' }}>
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl" style={{ color: 'var(--color-text)' }}>
            지금 바로 시작하세요
          </h2>
          <p className="mb-8 text-lg opacity-60" style={{ color: 'var(--color-text)' }}>
            30초 만에 접수 완료 · 3영업일 이내 리포트 수령 · 100% 환불 보장
          </p>
          <Link href="/intake" className="btn-primary text-lg" style={{ padding: '1rem 3rem' }}>
            무료 진단 시작하기 →
          </Link>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-sm opacity-50">
            <span>🔒 SSL 보안</span>
            <span>📋 공공데이터 기반</span>
            <span>💳 안전한 결제</span>
            <span>📞 전문 상담</span>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
