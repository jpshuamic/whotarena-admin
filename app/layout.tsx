import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'WhotArena Admin',
  description: 'Internal control panel for WhotArena',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
