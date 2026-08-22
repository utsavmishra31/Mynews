import type { Metadata } from 'next';
import { Merriweather } from 'next/font/google';
import './globals.css';
import '@measured/puck/dist/index.css';

const merriweather = Merriweather({
  weight: ['300', '400', '700', '900'],
  style: ['normal', 'italic'],
  variable: '--font-merriweather',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MyNews - Dashboard & Layout',
  description: 'Editorial layout management with Puck',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${merriweather.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-neutral-900 font-serif">
        {children}
      </body>
    </html>
  );
}
