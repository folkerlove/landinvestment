'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: 'var(--color-surface)',
        boxShadow: 'var(--shadow)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="28" height="28" rx="6" fill="currentColor" opacity="0.15" />
            <path d="M7 20L14 8L21 20H7Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="14" cy="16" r="2" fill="currentColor" />
          </svg>
          LandInsight
        </Link>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-6 md:flex">
          <Link href="#features" className="text-sm font-medium hover:opacity-80" style={{ color: 'var(--color-text)' }}>
            서비스 소개
          </Link>
          <Link href="#how-it-works" className="text-sm font-medium hover:opacity-80" style={{ color: 'var(--color-text)' }}>
            이용 방법
          </Link>
          <Link href="#pricing" className="text-sm font-medium hover:opacity-80" style={{ color: 'var(--color-text)' }}>
            요금제
          </Link>
          <Link href="/themes" className="text-sm font-medium hover:opacity-80" style={{ color: 'var(--color-accent)' }}>
            🎨 테마
          </Link>
          <Link
            href="/intake"
            className="btn-primary text-sm"
            style={{ padding: '0.5rem 1.25rem' }}
          >
            무료 진단 시작
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          className="flex flex-col gap-1.5 md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="메뉴 열기"
        >
          <span className="block h-0.5 w-6 rounded" style={{ background: 'var(--color-text)' }} />
          <span className="block h-0.5 w-6 rounded" style={{ background: 'var(--color-text)' }} />
          <span className="block h-0.5 w-6 rounded" style={{ background: 'var(--color-text)' }} />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t px-4 pb-4 pt-2 md:hidden" style={{ background: 'var(--color-surface)', borderColor: 'rgba(0,0,0,0.06)' }}>
          <Link href="#features" onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium" style={{ color: 'var(--color-text)' }}>
            서비스 소개
          </Link>
          <Link href="#how-it-works" onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium" style={{ color: 'var(--color-text)' }}>
            이용 방법
          </Link>
          <Link href="#pricing" onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium" style={{ color: 'var(--color-text)' }}>
            요금제
          </Link>
          <Link href="/themes" onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium" style={{ color: 'var(--color-accent)' }}>
            🎨 테마 변경
          </Link>
          <Link href="/intake" onClick={() => setMenuOpen(false)} className="btn-primary mt-2 block text-center text-sm">
            무료 진단 시작
          </Link>
        </div>
      )}
    </nav>
  );
}
