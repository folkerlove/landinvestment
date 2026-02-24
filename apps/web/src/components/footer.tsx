'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer
      className="border-t"
      style={{
        background: 'var(--color-surface)',
        borderColor: 'rgba(0,0,0,0.08)',
        color: 'var(--color-text)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <h3 className="mb-3 text-lg font-bold" style={{ color: 'var(--color-primary)' }}>
              LandInsight
            </h3>
            <p className="text-sm opacity-70">
              토지소유주를 위한 개발 가능성 · 리스크 분석 리포트 서비스
            </p>
          </div>

          {/* Services */}
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-60">서비스</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li><Link href="/intake" className="hover:opacity-100">토지 진단 신청</Link></li>
              <li><Link href="#pricing" className="hover:opacity-100">요금제 안내</Link></li>
              <li><Link href="#how-it-works" className="hover:opacity-100">이용 방법</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-60">고객지원</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li><a href="mailto:support@landinsight.kr" className="hover:opacity-100">이메일 문의</a></li>
              <li><span>전화: 02-1234-5678</span></li>
              <li><span>평일 09:00 - 18:00</span></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-60">안내</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li><Link href="/themes" className="hover:opacity-100">🎨 테마 설정</Link></li>
              <li><span>이용약관</span></li>
              <li><span>개인정보 처리방침</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t pt-6 text-center text-xs opacity-50" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
          <p>© 2026 LandInsight. 본 서비스의 리포트는 참고용이며, 최종 인허가/법률 판단은 관할 기관 확인이 필요합니다.</p>
        </div>
      </div>
    </footer>
  );
}
