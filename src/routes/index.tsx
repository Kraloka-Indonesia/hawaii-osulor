import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  Clock,
  Headphones,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  CATEGORIES,
  HERO_SLIDES,
  HOURS,
  PRODUCTS,
  SITE,
  WHATSAPP_URL,
  absoluteUrl,
  productWhatsappUrl,
} from '../data/site'

const CANONICAL_HOME = absoluteUrl('/')
const STRUCTURED_DATA = JSON.stringify({
  '@context': 'https://schema.org', '@graph': [
    { '@type': 'ClothingStore', name: SITE.name, ...(CANONICAL_HOME ? { url: CANONICAL_HOME } : {}), description: SITE.description, image: absoluteUrl('/hero/slide-1.jpg') ?? '/hero/slide-1.jpg', logo: absoluteUrl('/logo.webp') ?? '/logo.webp', telephone: `+${SITE.whatsappNumber}`, sameAs: [SITE.instagram, SITE.tiktok, SITE.facebook], address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressCountry: 'ID' }, openingHours: ['Mo-Fr 09:00-20:00', 'Sa 09:00-18:00', 'Su 10:00-16:00'] },
    { '@type': 'ItemList', name: `Produk Unggulan ${SITE.name}`, itemListElement: PRODUCTS.map((p, i) => { const price = Number(p.price.replace(/[^\d]/g, '')); return { '@type': 'ListItem', position: i + 1, item: { '@type': 'Product', name: p.name, description: p.description, sku: p.code, image: absoluteUrl(p.image) ?? p.image, ...(price > 0 ? { offers: { '@type': 'Offer', priceCurrency: 'IDR', price, availability: 'https://schema.org/InStock' } } : {}) } } }) },
  ],
})

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ name: 'robots', content: 'index, follow, max-image-preview:large' }, ...(CANONICAL_HOME ? [{ property: 'og:url', content: CANONICAL_HOME }] : [])], ...(CANONICAL_HOME ? { links: [{ rel: 'canonical', href: CANONICAL_HOME }] } : {}), scripts: [{ type: 'application/ld+json', children: STRUCTURED_DATA }] }),
  component: App,
})

type Feature = {
  title: string
  description: string
  icon: LucideIcon
}

const FEATURES: Feature[] = [
  {
    title: 'Kualitas Terjamin',
    description: 'Bahan pilihan dan jahitan rapi di setiap produk.',
    icon: ShieldCheck,
  },
  {
    title: 'Harga Bersaing',
    description: 'Harga ramah untuk pembelian ecer maupun grosir.',
    icon: BadgePercent,
  },
  {
    title: 'Pengiriman Cepat',
    description: 'Pesanan diproses cepat dan dikirim ke seluruh Indonesia.',
    icon: Truck,
  },
  {
    title: 'Layanan Responsif',
    description: 'Tim kami siap membantu pemesanan lewat WhatsApp.',
    icon: Headphones,
  },
]

function Hero() {
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % HERO_SLIDES.length)
    }, 6500)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <section
      id="beranda"
      className="relative min-h-[100svh] overflow-hidden bg-blue-950"
    >
      {HERO_SLIDES.map((item, index) => (
        <div
          key={item.image}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === activeSlide ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden={index !== activeSlide}
        >
          <img src={item.image} alt={item.imageAlt} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/60 to-blue-950/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950/85 via-transparent to-blue-950/35" />
        </div>
      ))}

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-4 pt-24 pb-16 sm:px-6 lg:px-8 lg:pr-24">
        <div className="grid max-w-4xl">
          {HERO_SLIDES.map((item, index) => {
            const isActive = index === activeSlide
            const HeadingTag = index === 0 ? 'h1' : 'p'
            return (
              <div
                key={item.image}
                className={`flex flex-col justify-end transition-opacity duration-700 [grid-area:1/1] ${
                  isActive
                    ? 'opacity-100'
                    : 'pointer-events-none invisible opacity-0'
                }`}
                aria-hidden={!isActive}
              >
                <HeadingTag className="font-display text-[clamp(3rem,9vw,8.5rem)] leading-[0.92] tracking-wide text-white uppercase">
                  {item.title}
                  <span className="block font-serif text-[0.48em] tracking-normal text-sky-200 italic normal-case">
                    {item.accent}
                  </span>
                </HeadingTag>
                <p className="mt-6 min-h-[5.25rem] max-w-2xl text-lg leading-7 text-blue-100 sm:min-h-[3.5rem] sm:text-xl">
                  {item.description}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="#produk"
                    tabIndex={isActive ? undefined : -1}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 font-sans text-sm font-semibold tracking-normal text-white normal-case shadow-lg shadow-blue-950/20 transition hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Lihat Katalog
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={isActive ? undefined : -1}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/70 px-7 py-3.5 font-sans text-sm font-semibold tracking-normal text-white normal-case transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Pesan via WhatsApp
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="absolute inset-y-0 right-4 z-20 flex flex-col items-center justify-center gap-3 sm:right-6 lg:right-8">
        {HERO_SLIDES.map((item, index) => (
          <button
            key={item.image}
            type="button"
            onClick={() => setActiveSlide(index)}
            aria-label={`Tampilkan slide ${index + 1}: ${item.title}`}
            aria-current={index === activeSlide}
            className={`w-1.5 rounded-full transition-all ${
              index === activeSlide
                ? 'h-9 bg-sky-300'
                : 'h-3 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </section>
  )
}

function App() {
  return (
    <main className="bg-white">
      <Hero />

      <section className="bg-white py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-6xl leading-[0.9] tracking-wide text-slate-900 uppercase sm:text-7xl lg:text-8xl">
              Explore Our{' '}
              <span className="font-serif text-[0.72em] tracking-normal text-blue-700 italic normal-case">
                collection
              </span>
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => (
              <a
                key={category.id}
                href={category.href}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <img src={category.image} alt={category.imageAlt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-950/25 to-transparent" />
                <span className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/50 text-white transition group-hover:bg-white group-hover:text-blue-950">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="font-sans text-xs font-semibold tracking-[0.08em] text-sky-300 normal-case">
                    {category.label}
                  </p>
                  <h3 className="mt-1 font-display text-5xl leading-none tracking-wide text-white uppercase">
                    {category.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-blue-100">
                    {category.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section
        id="tentang"
        className="scroll-mt-24 bg-[#F4F8FF] py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <h2 className="max-w-3xl font-display text-6xl leading-[0.9] tracking-wide text-slate-900 uppercase sm:text-7xl lg:text-8xl">
                Tropis yang santai,{' '}
                <span className="font-serif text-[0.72em] tracking-normal text-blue-700 italic normal-case">
                  kualitas serius.
                </span>
              </h2>
            </div>
            <div className="space-y-4 text-base leading-7 text-slate-600">
              <p>
                Hawaii Osulor adalah brand lokal yang menghadirkan pakaian dan
                aksesori bergaya tropis modern. Setiap produk dipilih dari bahan
                nyaman, jahitan rapi, dan potongan yang mudah dipakai.
              </p>
              <p>
                Kami melayani pembelian ecer maupun grosir dan kemitraan. Proses
                pemesanan simpel: pilih produk, lalu hubungi kami langsung lewat
                WhatsApp.
              </p>
            </div>
          </div>

          <div
            id="keunggulan"
            className="mt-16 grid scroll-mt-24 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
          >
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon
              return (
                <article
                  key={feature.title}
                  className="border-t border-blue-200 pt-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-sm font-semibold text-blue-700">
                      0{index + 1}
                    </span>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-blue-100 bg-white text-blue-700">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-4xl leading-none tracking-wide text-slate-900 uppercase">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {feature.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section
        id="produk"
        className="scroll-mt-24 bg-white py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-6xl leading-[0.9] tracking-wide text-slate-900 uppercase sm:text-7xl lg:text-8xl">
              Produk{' '}
              <span className="font-serif text-[0.72em] tracking-normal text-blue-700 italic normal-case">
                unggulan
              </span>
            </h2>
            <p className="mt-4 font-serif text-lg text-slate-600 italic">
              Hubungi WhatsApp kami untuk harga dan ketersediaan.
            </p>
          </div>

          <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {PRODUCTS.map((product) => (
              <article key={product.id} className="group flex flex-col">
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-blue-50">
                  <img src={product.image} alt={product.imageAlt} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  {product.badge ? (
                    <span className="absolute top-3 left-3 rounded-full bg-blue-700 px-3 py-1 font-sans text-[11px] font-semibold tracking-normal text-white normal-case shadow-sm">
                      {product.badge}
                    </span>
                  ) : null}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-blue-950/80 px-3 py-2 font-sans text-[11px] font-medium text-white normal-case backdrop-blur-sm">
                    <span>{product.unit}</span>
                    <span>{product.code}</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col pt-4">
                  <h3 className="font-serif text-2xl leading-tight text-slate-900">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {product.description}
                  </p>
                  <p className="mt-4 font-sans text-sm font-semibold tracking-normal text-blue-700 normal-case">
                    {product.price}
                  </p>

                  <a
                    href={productWhatsappUrl(product.name)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Pesan ${product.name} via WhatsApp`}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-blue-700 px-4 py-3 font-sans text-sm font-semibold tracking-normal text-blue-700 normal-case transition hover:bg-blue-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Pesan via WhatsApp
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-blue-950 py-24 sm:py-32">
        <img src="/hero/slide-3.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-blue-950/70" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-6xl leading-[0.86] tracking-wide text-white uppercase sm:text-8xl">
            Simple Fashion,
            <span className="block font-serif text-[0.5em] tracking-normal text-sky-200 italic normal-case">
              lasting impressions.
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-blue-100">
            Mulai dari pembelian ecer sampai kebutuhan grosir, Hawaii Osulor
            siap membantu Anda menemukan koleksi yang tepat dengan proses yang
            simpel.
          </p>
          <a
            href="#produk"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-sans text-sm font-semibold tracking-normal text-blue-950 normal-case transition hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Jelajahi Koleksi
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section
        id="kontak"
        className="scroll-mt-24 bg-white py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-3xl border border-blue-100 bg-[#F4F8FF] lg:grid-cols-2">
            <div className="p-8 sm:p-12 lg:p-14">
              <h2 className="font-display text-6xl leading-[0.9] tracking-wide text-slate-900 uppercase sm:text-7xl">
                Kunjungi{' '}
                <span className="font-serif text-[0.72em] tracking-normal text-blue-700 italic normal-case">
                  toko kami
                </span>
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 text-slate-600">
                Ingin melihat bahan dan potongan langsung? Mampir ke toko kami
                atau tanya lokasi lewat WhatsApp.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-white text-blue-700">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-sans text-xs font-semibold tracking-normal text-blue-700 normal-case">
                      Alamat
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      {SITE.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-white text-blue-700">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-sans text-xs font-semibold tracking-normal text-blue-700 normal-case">
                      Jam Operasional
                    </p>
                    <ul className="mt-1 space-y-1 text-sm leading-6 text-slate-700">
                      {HOURS.map((item) => (
                        <li key={item.day}>
                          {item.day}: {item.time}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-700 px-6 py-3 font-sans text-sm font-semibold tracking-normal text-white normal-case transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  Buka di Google Maps
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-blue-200 bg-white px-6 py-3 font-sans text-sm font-semibold tracking-normal text-blue-700 normal-case transition hover:border-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat WhatsApp
                </a>
              </div>
            </div>

            <div className="relative min-h-[340px] overflow-hidden bg-blue-100">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-50"
                style={{
                  backgroundImage:
                    'linear-gradient(#93c5fd 1px, transparent 1px), linear-gradient(90deg, #93c5fd 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />
              <div className="relative flex h-full flex-col items-center justify-center p-8 text-center">
                <span className="inline-flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-blue-700 text-white shadow-lg shadow-blue-900/20">
                  <MapPin className="h-8 w-8" aria-hidden="true" />
                </span>
                <p className="mt-5 font-display text-5xl leading-none tracking-wide text-slate-900 uppercase">
                  Bandung
                </p>
                <p className="mt-2 font-sans text-xs font-medium tracking-[0.06em] text-slate-600">
                  Jawa Barat, Indonesia
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat WhatsApp Hawaii Osulor"
        className="fixed right-4 bottom-4 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-emerald-900/25 transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 sm:right-6 sm:bottom-6"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </a>
    </main>
  )
}
