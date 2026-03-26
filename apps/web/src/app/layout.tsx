import type { Metadata } from 'next';
import { Syne, DM_Sans } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import './globals.css';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['700', '800'],
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm',
  weight: ['300', '400', '500'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Grana.AI — Controle financeiro inteligente',
    template: '%s | Grana.AI',
  },
  description: 'Controle suas finanças pelo WhatsApp com inteligência artificial. Registre gastos, acompanhe metas e receba insights automaticamente.',
  keywords: ['finanças pessoais', 'controle financeiro', 'whatsapp', 'ia', 'orçamento'],
  authors: [{ name: 'Grana.AI' }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Grana.AI',
    title: 'Grana.AI — Controle financeiro inteligente',
    description: 'Controle suas finanças pelo WhatsApp com IA.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Grana.AI',
    description: 'Controle financeiro inteligente via WhatsApp.',
  },
  manifest: '/manifest.json',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0a0f0d' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${syne.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: 'Grana.AI',
              applicationCategory: 'FinanceApplication',
              operatingSystem: 'Web, WhatsApp',
              description: 'Controle financeiro inteligente via WhatsApp com IA.',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'BRL',
              },
            }),
          }}
        />
      </head>
      <body className="font-dm">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
