import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ReduxProvider } from '@/components/providers/ReduxProvider';
import { ToasterProvider } from '@/components/providers/ToasterProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'PulseApp',
  description: 'Project management for modern teams',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.className}>
      <body className="h-full antialiased">
        <ReduxProvider>
          <ToasterProvider />
          {children}
        </ReduxProvider>
      </body>
    </html>
  );
}
