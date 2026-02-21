import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Chatbot from '@/components/Chatbot';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Webtoon Deep Dive',
  description: 'AI-powered Webtoon Recommendations',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="dark">
      <body className={`${inter.className} bg-gray-950 text-gray-50 min-h-screen antialiased selection:bg-blue-500/30 overflow-x-hidden`}>
        {/* Modern Glassmorphic Navbar */}
        <header className="fixed top-0 inset-x-0 h-16 bg-gray-950/70 backdrop-blur-xl border-b border-white/5 z-50 flex items-center px-6 shadow-sm">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500 bg-clip-text text-transparent hover:opacity-80 transition-opacity cursor-pointer">
                Webtoon Deep Dive
              </span>
            </div>
            <nav className="flex gap-4">
              <a href="/" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Home</a>
              <a href="#" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">About</a>
            </nav>
          </div>
        </header>
        <main className="pt-16 pb-24 min-h-[calc(100vh-64px)]">
          {children}
        </main>
        <Chatbot />
      </body>
    </html>
  );
}
