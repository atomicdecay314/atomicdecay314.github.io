import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import { projects, siteUrl } from '@/lib/site'
import './globals.css'

const _geistSans = Geist({ subsets: ['latin'] })

const title = 'Akshay Chitre | Full-stack AI apps'
const description =
  'Akshay Chitre builds full-stack AI apps, from data model to deployment. Final-year BTech CSE student at Manipal University Jaipur, open to 2027 SWE and AI roles.'

// The link preview image is app/opengraph-image.png.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: { type: 'website', siteName: 'Akshay Chitre', title, description },
  twitter: { card: 'summary_large_image', title, description },
  authors: [{ name: 'Akshay Chitre' }],
  keywords: ['Akshay Chitre', 'AI Engineer', 'Software Engineer', 'Full-stack', 'FastAPI', 'MediTrace', 'Apex Dental Scheduler', 'Portfolio'],
  // Made from public/retro.png, on a light tile so it shows on dark and light browser tabs.
  icons: {
    icon: [
      { url: '/retro-icon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/retro-icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/retro-apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0a0c',
}

// Runs before hydration: if one of the site's own scripts fails to load, switch to
// the no-js styles. Third-party scripts, such as blocked analytics, are ignored.
const flagFailedScripts = `addEventListener('error',function(e){var t=e.target,d=document.documentElement;if(t&&t.tagName==='SCRIPT'&&t.src.indexOf('/_next/')>-1&&!d.dataset.hydrated)d.dataset.noJs=''},true)`

// Projects used to open as a panel at /?project=<id>. Shared links lead to their pages.
const followOldLinks = `(function(){var p=new URLSearchParams(location.search).get('project');if(location.pathname==='/'&&${JSON.stringify(projects.map((p) => p.id))}.indexOf(p)>-1)location.replace('/projects/'+p+'/')})()`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="bg-background" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flagFailedScripts + ';' + followOldLinks }} />
      </head>
      <body className="font-sans antialiased">
        {children}
        {/* Only works on Vercel, which sets this while building. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  )
}
