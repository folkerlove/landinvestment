import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/lib/theme-context';

export const metadata: Metadata = {
  title: '토지 개발 가능성 리포트 | LandInvestment',
  description:
    '주소/지번만 입력하면 규제/리스크 요약과 다음 액션이 포함된 PDF 리포트를 받을 수 있습니다.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
