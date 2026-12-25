import { useEffect, useState } from 'react'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { Menu, Search, X } from 'lucide-react'
import { NAV_LINKS } from '../data/site'
import { useLandingPage } from '../lib/use-landing-page'
import SafeImage from './SafeImage'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const { data } = useLandingPage()
  const logoUrl = data?.tenant.logo_url || '/logo.webp'
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = query.trim()
    setSearchOpen(false)
    navigate({
      to: '/',
      search: term ? { q: term } : {},
      hash: 'products',
    })
  }

  const solid = scrolled || menuOpen

  function isActive(href: string) {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  const iconClass = solid
    ? 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
    : 'text-white hover:bg-white/15'

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid ? 'bg-white/95 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-24 lg:px-8">
        <div className="flex min-w-0 items-center gap-5 lg:gap-8">
          <Link
            to="/"
            className="flex shrink-0 items-center"
            aria-label="Hawaii Osulor - Home"
          >
            <SafeImage
              src={logoUrl}
              fallback="/logo.webp"
              alt="Hawaii Osulor"
              className="h-14 w-auto object-contain sm:h-16 lg:h-[4.5rem]"
            />
          </Link>

          <nav
            className="hidden items-center gap-7 lg:flex xl:gap-10"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href)
              const base = solid
                ? active
                  ? 'text-blue-700'
                  : 'text-slate-700 hover:text-blue-700'
                : active
                  ? 'text-sky-300'
                  : 'text-white/85 hover:text-white'

              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`font-elegant text-[21px] leading-none font-semibold tracking-[0.14em] uppercase transition-colors focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 sm:text-[23px] ${base}`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {searchOpen ? (
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className={`hidden items-center gap-1.5 rounded-full border px-4 py-2.5 sm:flex ${
                solid ? 'border-blue-200' : 'border-white/40'
              }`}
            >
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari produk..."
                aria-label="Kata kunci pencarian produk"
                autoFocus
                className={`w-36 border-0 bg-transparent font-sans text-sm outline-none lg:w-52 ${
                  solid
                    ? 'text-slate-800 placeholder:text-slate-400'
                    : 'text-white placeholder:text-white/60'
                }`}
              />
              <button
                type="submit"
                aria-label="Cari produk"
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                  solid
                    ? 'text-slate-500 hover:bg-blue-50 hover:text-blue-700'
                    : 'text-white/80 hover:bg-white/15 hover:text-white'
                }`}
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          ) : null}

          <button
            type="button"
            onClick={() => setSearchOpen((open) => !open)}
            aria-label="Search products"
            aria-expanded={searchOpen}
            aria-controls="search-panel"
            className={`inline-flex h-14 w-14 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${iconClass}`}
          >
            {searchOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Search className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 lg:hidden ${iconClass}`}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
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

      {searchOpen ? (
        <div
          id="search-panel"
          className="border-t border-blue-100 bg-white px-4 py-4 shadow-sm sm:hidden"
        >
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-3xl items-center gap-3 rounded-full border border-blue-200 px-5 py-3 focus-within:border-blue-700"
            role="search"
          >
            <Search
              className="h-5 w-5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari produk, contoh: kemeja..."
              aria-label="Kata kunci pencarian produk"
              autoFocus
              className="w-full border-0 bg-transparent font-sans text-base text-slate-800 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              aria-label="Cari produk"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white transition hover:bg-blue-800"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      ) : null}

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="border-t border-blue-100 bg-white px-4 py-5 lg:hidden"
        >
          <nav
            className="mx-auto flex max-w-7xl flex-col gap-1"
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="rounded-xl px-3 py-3.5 font-elegant text-[23px] leading-none font-semibold tracking-[0.14em] text-slate-700 uppercase transition hover:bg-blue-50 hover:text-blue-700"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
