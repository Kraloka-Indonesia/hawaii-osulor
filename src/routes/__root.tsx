import {
  HeadContent,
  Scripts,
  createRootRoute,
  useRouterState,
} from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import Footer from '../components/Footer'
import Header from '../components/Header'
import ErrorPage from '../components/ErrorPage'
import { absoluteUrl } from '../data/site'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Hawaii Osulor | Gaya Tropis Modern',
      },
      {
        name: 'description',
        content:
          'Hawaii Osulor menghadirkan pakaian dan aksesori bergaya tropis modern dengan bahan nyaman untuk pembelian ecer maupun grosir.',
      },
      { name: 'theme-color', content: '#172554' },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'id_ID' },
      { property: 'og:site_name', content: 'Hawaii Osulor' },
      { property: 'og:title', content: 'Hawaii Osulor | Gaya Tropis Modern' },
      { name: 'twitter:title', content: 'Hawaii Osulor | Gaya Tropis Modern' },
      {
        property: 'og:description',
        content:
          'Hawaii Osulor menghadirkan pakaian dan aksesori bergaya tropis modern dengan bahan nyaman untuk pembelian ecer maupun grosir.',
      },
      {
        name: 'twitter:description',
        content:
          'Hawaii Osulor menghadirkan pakaian dan aksesori bergaya tropis modern dengan bahan nyaman untuk pembelian ecer maupun grosir.',
      },
      {
        property: 'og:image',
        content: absoluteUrl('/hero/slide-1.jpg') ?? '/hero/slide-1.jpg',
      },
      {
        name: 'twitter:image',
        content: absoluteUrl('/hero/slide-1.jpg') ?? '/hero/slide-1.jpg',
      },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'icon',
        href: 'https://cdn.kraloka.com/images/2026/12/cb0ad115-05f5-4458-ab3a-46b5f1e03fbf.webp',
        type: 'image/webp',
      },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
  errorComponent: RootError,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')
  const isStandalonePage = isAdmin || pathname === '/login'

  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased">
        {isStandalonePage ? (
          children
        ) : (
          <>
            <Header />
            {children}
            <Footer />
          </>
        )}
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <ErrorPage
      code="404"
      title="Halaman tidak ditemukan"
      description="Alamat yang Anda buka tidak ada atau sudah dipindahkan. Periksa kembali tautannya, atau mulai lagi dari halaman utama."
    />
  )
}

function RootError({ error, reset }: ErrorComponentProps) {
  if (typeof window !== 'undefined') {
    console.error(error)
  }

  return (
    <ErrorPage
      code="500"
      title="Terjadi kesalahan"
      description="Ada masalah saat memuat halaman ini. Coba muat ulang, atau hubungi kami bila masalah tetap muncul."
      onRetry={reset}
    />
  )
}
