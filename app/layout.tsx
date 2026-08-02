import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Christobal | Risk Intelligence Platform',
  description: 'Industrial asset risk management and vulnerability analytics',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
