import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Toaster } from 'sonner'
import './globals.css'

export const metadata: Metadata = {
  title: {
    template: '%s | ARIA',
    default: 'ARIA — AI Interview Coach | Practice Interviews with AI',
  },
  description:
    'ARIA is your AI-powered interview coach. Upload your resume, practice with realistic AI interviews, get scored feedback, and land your dream job.',
  keywords: ['AI interview practice', 'resume ATS checker', 'mock interview', 'interview coach AI', 'Gemini AI'],
  authors: [{ name: 'ARIA Team' }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  openGraph: {
    title: 'ARIA — Practice Job Interviews with AI',
    description: 'AI-powered interview coaching with resume ATS analysis, voice interviews, and honest feedback.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ARIA — AI Interview Coach',
    description: 'Practice interviews with AI. Get hired faster.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  manifest: '/manifest.json',
}

/**
 * Root layout — wraps all pages with global providers and styling.
 * Server Component by default.
 */
export default function RootLayout({
  children,
}: {
  children: ReactNode
}): React.JSX.Element {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
        <Toaster
          position="top-right"
          theme="dark"
          toastOptions={{
            style: {
              background: 'hsl(220 20% 10%)',
              border: '1px solid hsl(220 15% 20%)',
              color: 'hsl(210 40% 98%)',
            },
          }}
        />
      </body>
    </html>
  )
}
