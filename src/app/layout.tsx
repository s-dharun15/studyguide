import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import SplashScreen from '@/components/SplashScreen';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'StudyGuide — TN State Board & CBSE PYQs, Mock Tests & Sample Papers',
  description:
    'Free Tamil Nadu State Board & CBSE (Class 6–12) PYQ-pattern questions, timed MCQ mock tests, and printable model question papers.',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SplashScreen />
        {children}
      </body>
    </html>
  );
}
