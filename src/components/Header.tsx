import { useEffect, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { Menu, MessageCircle, Search, X } from 'lucide-react'
import { NAV_LINKS, WHATSAPP_URL } from '../data/site'

export default function Header() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const [menuOpen, setMenuOpen] = useState(false)
  const [hasScrolled, setHasScrolled] = useState(false)
  const scrolled = hasScrolled || pathname !== '/'

  useEffect(() => {
    function onScroll() {
      setHasScrolled(window.scrollY > 48)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || menuOpen
          ? 'border-b border-blue-100 bg-white/95 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-8">
        <a
          href="/#beranda"
          className="flex shrink-0 items-center gap-3"
          aria-label="Hawaii Osulor - Beranda"
        >
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-none bg-white sm:h-14 sm:w-14">
            <img
              src="/logo.webp"
              alt="Hawaii Osulor"
              className="h-full w-full scale-110 object-contain"
            />
          </span>
        </a>

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Navigasi utama"
        >
          {NAV_LINKS.map((link, index) => {
            const isActive = pathname === '/' && index === 0
            let linkClass = 'text-white/80 hover:text-white'
            if (scrolled || menuOpen) {
              linkClass = 'text-slate-600 hover:text-blue-700'
            }
            if (isActive) {
              linkClass =
                scrolled || menuOpen ? 'text-blue-700' : 'text-sky-300'
            }

            return (
              <a
                key={link.href}
                href={link.href}
                className={`font-sans text-[15px] font-medium tracking-normal normal-case transition-colors focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 ${linkClass}`}
              >
                {link.label}
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="/#produk"
            aria-label="Cari produk"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
              scrolled || menuOpen
                ? 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                : 'text-white hover:bg-white/15'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className={`hidden items-center gap-2 rounded-full px-5 py-2.5 font-sans text-sm font-semibold tracking-normal normal-case transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 sm:inline-flex ${
              scrolled || menuOpen
                ? 'bg-blue-700 text-white hover:bg-blue-800'
                : 'border border-white/70 text-white hover:bg-white hover:text-blue-950'
            }`}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Chat WhatsApp
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 lg:hidden ${
              scrolled || menuOpen
                ? 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                : 'text-white hover:bg-white/15'
            }`}
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="border-t border-blue-100 bg-white px-4 py-4 lg:hidden"
        >
          <nav
            className="mx-auto flex max-w-7xl flex-col gap-1"
            aria-label="Navigasi mobile"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="rounded-xl px-3 py-3 font-sans text-sm font-medium tracking-normal text-slate-700 normal-case transition hover:bg-blue-50 hover:text-blue-700"
              >
                {link.label}
              </a>
            ))}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              onClick={closeMenu}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-blue-700 px-4 py-3 font-sans text-sm font-semibold tracking-normal text-white normal-case transition hover:bg-blue-800"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat WhatsApp
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
