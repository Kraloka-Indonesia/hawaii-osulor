import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { createFileRoute } from '@tanstack/react-router'
import PageHeader from '../components/PageHeader'
import SafeImage from '../components/SafeImage'
import WhatsAppBubble from '../components/WhatsAppBubble'
import { SITE } from '../data/site'
import { useLandingPage } from '../lib/use-landing-page'
import { whatsappNumberFor, whatsappUrl } from '../lib/landing'

export const Route = createFileRoute('/gallery')({
  component: Gallery,
})

const FALLBACK_IMAGES = [
  '/hero/slide-1.jpg',
  '/hero/slide-2.jpg',
  '/hero/slide-3.jpg',
  '/products/kemeja-aloha.jpg',
  '/products/dress-riviera.jpg',
  '/products/kaos-oversize.jpg',
  '/products/tote-kanvas.jpg',
  '/products/kacamata-pantai.jpg',
]

const STATIC_GALLERY = [
  {
    id: 'static-1',
    image: '/hero/slide-1.jpg',
    title: 'Rak koleksi',
    caption: 'Deretan pakaian tropis di toko kami.',
  },
  {
    id: 'static-2',
    image: '/products/kemeja-aloha.jpg',
    title: 'Kemeja Aloha',
    caption: 'Kemeja linen dengan motif tropis halus.',
  },
  {
    id: 'static-3',
    image: '/products/dress-riviera.jpg',
    title: 'Dress Riviera',
    caption: 'Dress ringan untuk hari aktif.',
  },
  {
    id: 'static-4',
    image: '/products/tote-kanvas.jpg',
    title: 'Tote Kanvas',
    caption: 'Tas kanvas tebal untuk harian.',
  },
  {
    id: 'static-5',
    image: '/hero/slide-3.jpg',
    title: 'Suasana toko',
    caption: 'Koleksi tersusun rapi dan mudah dilihat.',
  },
]

function Gallery() {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const { data } = useLandingPage()
  const tenant = data?.tenant ?? null
  const businessName = tenant?.name ?? SITE.name
  const chatUrl = whatsappUrl(
    `Halo ${businessName}, saya ingin bertanya tentang koleksi Anda.`,
    whatsappNumberFor(tenant),
  )

  const items =
    data && data.galleries.length > 0
      ? data.galleries.map((gallery, index) => ({
          id: gallery.id,
          image: gallery.image,
          fallback: FALLBACK_IMAGES[index % FALLBACK_IMAGES.length],
          title: gallery.title,
          caption: gallery.caption,
        }))
      : STATIC_GALLERY.map((gallery, index) => ({
          ...gallery,
          fallback: FALLBACK_IMAGES[index % FALLBACK_IMAGES.length],
        }))

  function scrollBy(direction: 1 | -1) {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: 'smooth',
    })
  }

  return (
    <main className="bg-white">
      <PageHeader
        kicker="Our Gallery"
        title="Gallery"
        accent={businessName}
        description="Lihat suasana toko dan koleksi pilihan kami. Geser untuk melihat foto lainnya."
        image="/hero/slide-2.jpg"
        imageAlt="Suasana toko Hawaii Osulor"
      />

      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-sans text-xs font-semibold tracking-[0.2em] text-blue-700 uppercase">
                Photo gallery
              </p>
              <h2 className="mt-2 font-display text-5xl leading-none tracking-wide text-slate-900 uppercase sm:text-6xl">
                Momen{' '}
                <span className="font-serif text-[0.72em] tracking-normal text-blue-700 italic normal-case">
                  kami
                </span>
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                aria-label="Foto sebelumnya"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-blue-200 text-blue-700 transition hover:border-blue-700 hover:bg-blue-50"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                aria-label="Foto berikutnya"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-blue-200 text-blue-700 transition hover:border-blue-700 hover:bg-blue-50"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            ref={trackRef}
            className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item) => (
              <figure
                key={item.id}
                className="group relative aspect-[4/5] w-[80vw] shrink-0 snap-start overflow-hidden rounded-2xl bg-blue-950 sm:w-[420px] lg:w-[460px]"
              >
                <SafeImage
                  src={item.image}
                  fallback={item.fallback}
                  alt={item.title ?? businessName}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/20 to-transparent" />
                {item.title || item.caption ? (
                  <figcaption className="absolute inset-x-0 bottom-0 p-5">
                    {item.title ? (
                      <p className="font-display text-3xl leading-none tracking-wide text-white uppercase">
                        {item.title}
                      </p>
                    ) : null}
                    {item.caption ? (
                      <p className="mt-2 text-sm leading-6 text-blue-100">
                        {item.caption}
                      </p>
                    ) : null}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        </div>
      </section>

      <WhatsAppBubble href={chatUrl} />
    </main>
  )
}
