import type { Metadata } from 'next';
import { Outfit, IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'WHAT IF SHA-256 BREAKS? — The Day Digital Trust Dies',
  description:
    'An interactive cryptographic disaster simulator, SHA-256 laboratory, Bitcoin crisis model, and post-quantum recovery dossier.',
  openGraph: {
    title: 'WHAT IF SHA-256 BREAKS? — The Day Digital Trust Dies',
    description:
      'Explore how SHA-256 works, what hypothetical breaks would affect Bitcoin and passwords, Satoshi Nakamoto’s 2010 recovery proposal, and modern post-quantum defenses.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WHAT IF SHA-256 BREAKS? — The Day Digital Trust Dies',
    description:
      'An interactive cryptographic disaster simulator, SHA-256 laboratory, Bitcoin crisis model, and post-quantum recovery dossier.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${ibmPlexSans.variable} ${jetbrainsMono.variable} dark scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#05070A] text-[#E6EDF3] font-sans antialiased selection:bg-[#2F81F7]/30 selection:text-white overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
