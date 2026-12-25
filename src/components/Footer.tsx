import { Link } from '@tanstack/react-router'
import { Camera, Clock, MapPin, Music2 } from 'lucide-react'
import { HOURS, NAV_LINKS, SITE } from '../data/site'
import { useLandingPage } from '../lib/use-landing-page'

export default function Footer() {
  const { data } = useLandingPage()
  const tenant = data?.tenant ?? null
  const businessName = tenant?.name ?? SITE.name
  const description = tenant?.description ?? SITE.description
  const address = tenant?.address ?? SITE.address
  const openingHours = tenant?.contact?.operational_hours ?? null

  const socialLinks = [
    {
      label: `Instagram ${businessName}`,
      href: tenant?.social_media?.instagram ?? SITE.instagram,
      icon: Camera,
    },
    {
      label: `TikTok ${businessName}`,
      href: tenant?.social_media?.tiktok ?? SITE.tiktok,
      icon: Music2,
    },
  ]

  return (
    <footer className="bg-blue-950 text-blue-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8 lg:py-16">
        <div>
          <div className="inline-flex rounded-lg bg-white px-3 py-2">
            <img
              src="/logo.webp"
              alt="Hawaii Osulor"
              className="h-9 w-auto object-contain"
            />
          </div>
          <p className="mt-5 max-w-xs text-sm leading-6 text-blue-200">
            {description}
          </p>
          <p className="mt-5 flex items-start gap-2 text-sm leading-6 text-blue-200">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
              aria-hidden="true"
            />
            <span>{address}</span>
          </p>
        </div>

        <div>
          <h3 className="flex items-center gap-2 font-sans text-sm font-semibold tracking-normal text-sky-400 normal-case">
            <Clock className="h-4 w-4" aria-hidden="true" />
            Jam Operasional
          </h3>
          {openingHours ? (
            <p className="mt-5 text-sm leading-6 text-blue-200">
              {openingHours}
            </p>
          ) : (
            <ul className="mt-5 space-y-3 text-sm text-blue-200">
              {HOURS.map((item) => (
                <li
                  key={item.day}
                  className="flex items-center justify-between gap-4 border-b border-blue-900/70 pb-3 last:border-b-0 last:pb-0"
                >
                  <span>{item.day}</span>
                  <span className="font-sans text-sm font-medium text-blue-50">
                    {item.time}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold tracking-normal text-sky-400 normal-case">
            Navigasi
          </h3>
          <ul className="mt-5 space-y-3 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  to={link.href}
                  className="text-blue-200 transition hover:text-white focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold tracking-normal text-sky-400 normal-case">
            Sosial Media
          </h3>
          <p className="mt-5 text-sm leading-6 text-blue-200">
            Ikuti kabar koleksi terbaru atau langsung dari social media kami.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {socialLinks.map((social) => {
              const Icon = social.icon
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-blue-800 bg-blue-900/60 text-blue-100 transition hover:border-sky-400 hover:bg-blue-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              )
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-blue-900">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-blue-300 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>&copy; 2026 Hawaii Osulor. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
