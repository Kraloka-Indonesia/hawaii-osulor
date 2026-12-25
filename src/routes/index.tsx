import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  Clock,
  Headphones,
  MapPin,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  COLLECTION_PAGES,
  HERO_SLIDES,
  HOURS,
  PRODUCTS,
  SITE,
  absoluteUrl,
} from '../data/site'
import type { HeroSlide } from '../data/site'
import { useLandingPage } from '../lib/use-landing-page'
import {
  categoryImage,
  staticProductViews,
  toProductViews,
  whatsappNumberFor,
  whatsappUrl,
} from '../lib/landing'
import ProductGrid from '../components/ProductGrid'
import SafeImage from '../components/SafeImage'
import WhatsAppBubble from '../components/WhatsAppBubble'
import WhatsAppIcon from '../components/WhatsAppIcon'

const CANONICAL_HOME = absoluteUrl('/')
const STRUCTURED_DATA = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ClothingStore',
      name: SITE.name,
      ...(CANONICAL_HOME ? { url: CANONICAL_HOME } : {}),
      description: SITE.description,
      image: absoluteUrl('/hero/slide-1.jpg') ?? '/hero/slide-1.jpg',
      logo: absoluteUrl('/logo.webp') ?? '/logo.webp',
      telephone: `+${SITE.whatsappNumber}`,
      sameAs: [SITE.instagram, SITE.tiktok, SITE.facebook],
      address: {
        '@type': 'PostalAddress',
        streetAddress: SITE.address,
        addressCountry: 'ID',
      },
      openingHours: ['Mo-Fr 09:00-20:00', 'Sa 09:00-18:00', 'Su 10:00-16:00'],
    },
    {
      '@type': 'ItemList',
      name: `Produk Unggulan ${SITE.name}`,
      itemListElement: PRODUCTS.map((product, index) => {
        const price = Number(product.price.replace(/[^\d]/g, ''))
        return {
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Product',
            name: product.name,
            description: product.description,
            sku: product.code,
            image: absoluteUrl(product.image) ?? product.image,
            ...(price > 0
              ? {
                  offers: {
                    '@type': 'Offer',
                    priceCurrency: 'IDR',
                    price,
                    availability: 'https://schema.org/InStock',
                  },
                }
              : {}),
          },
        }
      }),
    },
  ],
})

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search.q === 'string' ? search.q : undefined,
  }),
  head: () => ({
    meta: [
      { name: 'robots', content: 'index, follow, max-image-preview:large' },
      ...(CANONICAL_HOME
        ? [{ property: 'og:url', content: CANONICAL_HOME }]
        : []),
    ],
    ...(CANONICAL_HOME
      ? { links: [{ rel: 'canonical', href: CANONICAL_HOME }] }
      : {}),
    scripts: [{ type: 'application/ld+json', children: STRUCTURED_DATA }],
  }),
  component: Home,
})

type Feature = {
  title: string
  description: string
  icon: LucideIcon
}

const FEATURES: Array<Feature> = [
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

type Slide = HeroSlide

type Collection = {
  id: string
  kicker: string
  title: string
  description: string
  image: string
  fallbackImage: string
  href: string
}

const COLLECTION_FALLBACKS = [
  '/products/dress-riviera.jpg',
  '/products/kemeja-aloha.jpg',
  '/products/kaos-oversize.jpg',
  '/products/tote-kanvas.jpg',
]

function collectionHref(name: string, slug: string | null) {
  const haystack = `${name} ${slug ?? ''}`.toLowerCase()
  const match = COLLECTION_PAGES.find((page) =>
    page.keywords.some((keyword) => haystack.includes(keyword)),
  )
  return match?.href ?? '/#products'
}

function Hero({ slides }: { slides: Array<Slide> }) {
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    if (slides.length < 2) return
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length)
    }, 6500)

    return () => window.clearInterval(timer)
  }, [slides.length])

  useEffect(() => {
    if (activeSlide >= slides.length) setActiveSlide(0)
  }, [activeSlide, slides.length])

  return (
    <section
      id="home"
      className="relative min-h-[100svh] overflow-hidden bg-blue-950"
    >
      {slides.map((item, index) => (
        <div
          key={`${item.image}-${index}`}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === activeSlide ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden={index !== activeSlide}
        >
          <SafeImage
            src={item.image}
            fallback="/hero/slide-1.jpg"
            alt={item.imageAlt}
            className="h-full w-full object-cover"
          />
          <div
            className={`absolute inset-0 ${
              item.align === 'right'
                ? 'bg-gradient-to-l from-blue-950/95 via-blue-950/70 to-blue-950/15'
                : 'bg-gradient-to-r from-blue-950/95 via-blue-950/60 to-blue-950/20'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950/85 via-transparent to-blue-950/35" />
        </div>
      ))}

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-4 pt-28 pb-16 sm:px-6 lg:px-8 lg:pr-24">
        <div className="grid w-full">
          {slides.map((item, index) => {
            const isActive = index === activeSlide
            const HeadingTag = index === 0 ? 'h1' : 'p'
            return (
              <div
                key={`${item.image}-${index}-text`}
                className={`flex flex-col justify-end transition-opacity duration-700 [grid-area:1/1] ${
                  isActive
                    ? 'opacity-100'
                    : 'pointer-events-none invisible opacity-0'
                } ${
                  item.align === 'right'
                    ? 'items-start justify-center lg:items-end lg:justify-center lg:text-right'
                    : 'items-start justify-end text-left'
                }`}
                aria-hidden={!isActive}
              >
                <div
                  className={
                    item.align === 'right'
                      ? 'max-w-2xl lg:ml-auto'
                      : 'max-w-2xl'
                  }
                >
                  <p
                    className={`flex items-center gap-3 font-sans text-[11px] font-semibold tracking-[0.34em] text-sky-300 uppercase ${
                      item.align === 'right' ? 'lg:justify-end' : ''
                    }`}
                  >
                    <span
                      className="h-px w-8 bg-sky-300/70"
                      aria-hidden="true"
                    />
                    {item.kicker}
                  </p>

                  <HeadingTag className="mt-4 block font-display text-[clamp(3rem,9vw,8.5rem)] leading-[0.9] tracking-wide text-white uppercase">
                    {item.title}
                    {item.accent ? (
                      <span className="mt-1 block font-elegant text-[0.42em] leading-none font-medium tracking-[0.02em] text-sky-200 italic normal-case">
                        {item.accent}
                      </span>
                    ) : null}
                  </HeadingTag>

                  <p className="mt-6 min-h-[5.25rem] max-w-lg font-serif text-lg leading-8 text-blue-100/90 sm:min-h-[3.5rem] sm:text-xl">
                    {item.description}
                  </p>

                  {item.cta !== 'none' ? (
                    <div
                      className={`mt-8 flex ${
                        item.align === 'right' ? 'lg:justify-end' : ''
                      }`}
                    >
                      {item.cta === 'products' ? (
                        <a
                          href="#products"
                          tabIndex={isActive ? undefined : -1}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 font-sans text-sm font-semibold tracking-[0.12em] text-white uppercase shadow-lg shadow-blue-950/20 transition hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          Produk
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          to="/about"
                          tabIndex={isActive ? undefined : -1}
                          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/70 px-8 py-3.5 font-sans text-sm font-semibold tracking-[0.12em] text-white uppercase transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          {item.ctaLabel ?? 'About'}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {slides.length > 1 ? (
        <div className="absolute inset-y-0 right-4 z-20 flex flex-col items-center justify-center gap-3 sm:right-6 lg:right-8">
          {slides.map((item, index) => (
            <button
              key={`${item.image}-${index}-dot`}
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
      ) : null}
    </section>
  )
}

function Home() {
  const { q = '' } = Route.useSearch()
  const { data } = useLandingPage()
  const tenant = data?.tenant ?? null
  const hero = tenant?.landing_page?.hero ?? null
  const tagline = tenant?.landing_page?.tagline ?? SITE.tagline
  const businessName = tenant?.name ?? SITE.name
  const whatsappNumber = whatsappNumberFor(tenant)
  const chatUrl = whatsappUrl(
    `Halo ${businessName}, saya ingin bertanya tentang produk Anda.`,
    whatsappNumber,
  )

  const brandSlide: Slide = {
    image: hero?.banner_url || '/hero/slide-1.jpg',
    imageAlt: 'Deretan pakaian tropis di rak gantung',
    kicker: 'Brand Kami',
    title: hero?.title || businessName,
    accent: 'gaya tropis, cerita kita.',
    description:
      hero?.subtitle ??
      'Dari resortwear santai sampai capsule wardrobe harian, satu katalog yang siap menyesuaikan mood',
    align: 'left',
    cta: 'products',
  }

  const slides: Array<Slide> = [brandSlide, ...HERO_SLIDES]

  const collections: Array<Collection> =
    data && data.categories.length > 0
      ? data.categories.slice(0, 4).map((category, index) => ({
          id: category.id,
          kicker: category.slug ?? 'Collection',
          title: category.name,
          description: category.description ?? '',
          image: categoryImage(category, index),
          fallbackImage:
            COLLECTION_FALLBACKS[index % COLLECTION_FALLBACKS.length],
          href: collectionHref(category.name, category.slug),
        }))
      : COLLECTION_PAGES.map((page) => ({
          id: page.href,
          kicker: page.kicker,
          title: page.title,
          description: page.description,
          image: page.image,
          fallbackImage: page.image,
          href: page.href,
        }))

  const allProducts =
    data && data.products.length > 0
      ? toProductViews(data.products.slice(0, 12), whatsappNumber)
      : staticProductViews(whatsappNumber)

  const searchTerm = q.trim().toLowerCase()
  const products = searchTerm
    ? allProducts.filter((product) =>
        product.name.toLowerCase().includes(searchTerm),
      )
    : allProducts

  const advantages = tenant?.landing_page?.advantages ?? []

  return (
    <main className="bg-white">
      <Hero slides={slides} />

      <section id="collection" className="bg-white py-20 sm:py-24 lg:py-28">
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
            {collections.map((category) => (
              <a
                key={category.id}
                href={category.href}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <SafeImage
                  src={category.image}
                  fallback={category.fallbackImage}
                  alt={category.title}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-950/25 to-transparent" />
                <span className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/50 text-white transition group-hover:bg-white group-hover:text-blue-950">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="font-sans text-xs font-semibold tracking-[0.08em] text-sky-300 uppercase">
                    {category.kicker}
                  </p>
                  <h3 className="mt-1 font-display text-5xl leading-none tracking-wide text-white uppercase">
                    {category.title}
                  </h3>
                  {category.description ? (
                    <p className="mt-2 max-w-xs text-sm leading-6 text-blue-100">
                      {category.description}
                    </p>
                  ) : null}
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section
        id="about"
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
              <p>{tenant?.description ?? SITE.description}</p>
              <p>{tagline}</p>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 font-sans text-sm font-semibold tracking-normal text-blue-700 normal-case hover:underline"
              >
                Selengkapnya tentang kami
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {advantages.length > 0 ? (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {advantages.map((advantage) => (
                    <li
                      key={advantage}
                      className="rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-medium text-blue-700"
                    >
                      {advantage}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          <div className="mt-16 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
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
        id="products"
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
              {searchTerm
                ? `Hasil pencarian untuk “${q.trim()}”`
                : 'Hubungi WhatsApp kami untuk harga dan ketersediaan.'}
            </p>
          </div>

          <div className="mt-12">
            <ProductGrid products={products} whatsappHref={chatUrl} />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-blue-950 py-24 sm:py-32">
        <img
          src="/hero/slide-3.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-blue-950/70" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-6xl leading-[0.86] tracking-wide text-white uppercase sm:text-8xl">
            Simple Fashion,
            <span className="block font-serif text-[0.5em] tracking-normal text-sky-200 italic normal-case">
              lasting impressions.
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-blue-100">
            Mulai dari pembelian ecer sampai kebutuhan grosir, {businessName}{' '}
            siap membantu Anda menemukan koleksi yang tepat dengan proses yang
            simpel.
          </p>
          <a
            href="#products"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-sans text-sm font-semibold tracking-normal text-blue-950 normal-case transition hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Jelajahi Koleksi
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section
        id="contact"
        className="scroll-mt-24 bg-white py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-[2rem] border border-blue-100 bg-[#F4F8FF] lg:grid-cols-2">
            <div className="px-8 py-12 sm:px-12 sm:py-14 lg:px-14">
              <p className="font-sans text-xs font-semibold tracking-[0.28em] text-blue-700 uppercase">
                Visit us
              </p>
              <h2 className="mt-4 font-display text-6xl leading-[0.9] tracking-wide text-slate-900 uppercase sm:text-7xl">
                Kunjungi{' '}
                <span className="font-serif text-[0.72em] tracking-normal text-blue-700 italic normal-case">
                  toko kami
                </span>
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 text-slate-600">
                Ingin melihat bahan dan potongan langsung? Mampir ke toko kami
                pada jam buka di bawah ini.
              </p>

              <dl className="mt-10 divide-y divide-blue-100 border-t border-blue-100">
                <div className="flex items-start gap-4 py-5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-sans text-[11px] font-semibold tracking-[0.18em] text-blue-700 uppercase">
                      Alamat
                    </dt>
                    <dd className="mt-1.5 font-serif text-lg leading-6 text-slate-800">
                      {tenant?.address ?? SITE.address}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-5">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-sans text-[11px] font-semibold tracking-[0.18em] text-blue-700 uppercase">
                      Jam Operasional
                    </dt>
                    <dd className="mt-1.5 font-serif text-lg leading-6 text-slate-800">
                      {tenant?.contact?.operational_hours ??
                        HOURS.map((item) => `${item.day}: ${item.time}`).join(
                          ' · ',
                        )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-5">
                  <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                  <div>
                    <dt className="font-sans text-[11px] font-semibold tracking-[0.18em] text-blue-700 uppercase">
                      WhatsApp
                    </dt>
                    <dd className="mt-1.5 font-serif text-lg leading-6 text-slate-800">
                      +{whatsappNumber}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="relative min-h-[340px] bg-blue-100 lg:min-h-full">
              <iframe
                title={`Peta lokasi ${businessName}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  tenant?.address ?? SITE.address,
                )}&z=15&output=embed`}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      <WhatsAppBubble href={chatUrl} label={`Chat WhatsApp ${businessName}`} />
    </main>
  )
}
