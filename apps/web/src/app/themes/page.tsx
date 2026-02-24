'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { useTheme, THEME_LIST, ThemeName } from '@/lib/theme-context';

/* ──────────────────────────────────────────────
   Theme Preview Card
   ────────────────────────────────────────────── */
function ThemeCard({
  theme,
  isActive,
  onClick,
}: {
  theme: (typeof THEME_LIST)[number];
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col overflow-hidden text-left"
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow)',
        border: isActive ? '3px solid var(--color-primary)' : '1px solid rgba(0,0,0,0.08)',
      }}
    >
      {/* Gradient Preview */}
      <div
        className="h-28 w-full"
        style={{ background: theme.gradient }}
      />

      {/* Info */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>
            {theme.label}
          </h3>
          {isActive && (
            <span
              className="rounded-full px-2 py-0.5 text-xs font-bold"
              style={{ background: 'var(--color-primary)', color: 'var(--color-surface)' }}
            >
              적용 중
            </span>
          )}
        </div>
        <p className="mt-1 text-xs leading-relaxed opacity-60" style={{ color: 'var(--color-text)' }}>
          {theme.description}
        </p>
      </div>
    </button>
  );
}

/* ──────────────────────────────────────────────
   Live Preview Section
   ────────────────────────────────────────────── */
function LivePreview() {
  return (
    <div className="theme-card p-6">
      <h3 className="mb-4 text-lg font-bold" style={{ color: 'var(--color-text)' }}>
        🔍 실시간 미리보기
      </h3>

      {/* Mini hero */}
      <div
        className="mb-4 rounded-lg p-6 text-center"
        style={{ background: 'var(--color-bg)', borderRadius: 'var(--radius)' }}
      >
        <h4 className="mb-2 text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
          토지 개발 가능성 리포트
        </h4>
        <p className="mb-4 text-sm opacity-60" style={{ color: 'var(--color-text)' }}>
          공공데이터 기반 규제·리스크 분석
        </p>
        <button className="btn-primary text-sm">진단 시작</button>
      </div>

      {/* Mini cards */}
      <div className="grid grid-cols-3 gap-3">
        {['지도 분석', 'PDF 리포트', '전문가 상담'].map((title) => (
          <div
            key={title}
            className="rounded-lg p-3 text-center text-xs font-medium"
            style={{
              background: 'var(--color-surface)',
              border: '1px solid rgba(0,0,0,0.06)',
              borderRadius: 'var(--radius)',
              color: 'var(--color-text)',
            }}
          >
            {title}
          </div>
        ))}
      </div>

      {/* Mini pricing */}
      <div className="mt-4 flex items-center justify-between rounded-lg p-3" style={{ background: 'var(--color-bg)', borderRadius: 'var(--radius)' }}>
        <span className="text-sm opacity-60" style={{ color: 'var(--color-text)' }}>Plus 요금제</span>
        <span className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>₩19,900</span>
      </div>

      {/* Buttons preview */}
      <div className="mt-4 flex gap-3">
        <button className="btn-primary flex-1 text-sm">Primary</button>
        <button className="btn-secondary flex-1 text-sm">Secondary</button>
      </div>

      {/* Color tokens */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px] font-medium">
        {[
          { label: 'Primary', token: '--color-primary' },
          { label: 'Secondary', token: '--color-secondary' },
          { label: 'Accent', token: '--color-accent' },
          { label: 'BG', token: '--color-bg' },
          { label: 'Surface', token: '--color-surface' },
          { label: 'Text', token: '--color-text' },
        ].map(({ label, token }) => (
          <div key={token}>
            <div
              className="mx-auto mb-1 h-6 w-6 rounded-full border"
              style={{
                background: `var(${token})`,
                borderColor: 'rgba(0,0,0,0.15)',
              }}
            />
            <span className="opacity-60">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Themes Page
   ────────────────────────────────────────────── */
export default function ThemesPage() {
  const { currentTheme, applyTheme, revertTheme, resetTheme, history } = useTheme();
  const [justApplied, setJustApplied] = useState<string | null>(null);

  const handleApply = (name: ThemeName) => {
    applyTheme(name);
    setJustApplied(name);
    setTimeout(() => setJustApplied(null), 1500);
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen px-4 pt-24 pb-20 sm:px-6" style={{ background: 'var(--color-bg)' }}>
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <div className="mb-10 text-center">
            <h1 className="mb-3 text-3xl font-bold sm:text-4xl" style={{ color: 'var(--color-text)' }}>
              🎨 디자인 테마 설정
            </h1>
            <p className="text-lg opacity-60" style={{ color: 'var(--color-text)' }}>
              10가지 테마 중 마음에 드는 디자인을 선택하세요. 전체 사이트에 즉시 적용됩니다.
            </p>
          </div>

          {/* Status bar */}
          <div
            className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-lg p-4"
            style={{
              background: 'var(--color-surface)',
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div className="flex items-center gap-3">
              <span className="text-sm opacity-60" style={{ color: 'var(--color-text)' }}>현재 테마:</span>
              <span
                className="rounded-full px-3 py-1 text-sm font-bold"
                style={{ background: 'var(--color-primary)', color: 'var(--color-surface)' }}
              >
                {THEME_LIST.find((t) => t.name === currentTheme)?.label ?? currentTheme}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={revertTheme}
                disabled={history.length === 0}
                className="rounded-lg px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-30"
                style={{
                  border: '1px solid var(--color-primary)',
                  color: 'var(--color-primary)',
                  borderRadius: 'var(--radius)',
                }}
              >
                ↩ 되돌리기
              </button>
              <button
                onClick={resetTheme}
                className="rounded-lg px-4 py-2 text-sm font-medium"
                style={{
                  border: '1px solid var(--color-accent)',
                  color: 'var(--color-accent)',
                  borderRadius: 'var(--radius)',
                }}
              >
                초기화
              </button>
            </div>
          </div>

          {/* Toast */}
          {justApplied && (
            <div
              className="fixed bottom-6 right-6 z-50 rounded-lg px-5 py-3 text-sm font-bold shadow-lg"
              style={{
                background: 'var(--color-primary)',
                color: 'var(--color-surface)',
                borderRadius: 'var(--radius)',
              }}
            >
              ✓ 테마가 적용되었습니다
            </div>
          )}

          {/* Grid: themes + preview */}
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Theme Cards - 2/3 width */}
            <div className="lg:col-span-2">
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {THEME_LIST.map((theme) => (
                  <ThemeCard
                    key={theme.name}
                    theme={theme}
                    isActive={currentTheme === theme.name}
                    onClick={() => handleApply(theme.name)}
                  />
                ))}
              </div>
            </div>

            {/* Live Preview - 1/3 width, sticky */}
            <div className="lg:sticky lg:top-20 lg:self-start">
              <LivePreview />

              {/* Quick links */}
              <div className="mt-4 text-center">
                <Link
                  href="/"
                  className="text-sm font-medium underline opacity-60 hover:opacity-100"
                  style={{ color: 'var(--color-primary)' }}
                >
                  ← 메인 페이지에서 확인
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
