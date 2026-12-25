import { Check } from 'lucide-react'
import { Link, createFileRoute } from '@tanstack/react-router'
import PageHeader from '../components/PageHeader'
import WhatsAppBubble from '../components/WhatsAppBubble'
import { COLLECTION_PAGES, SITE } from '../data/site'
import { useLandingPage } from '../lib/use-landing-page'
import { whatsappNumberFor, whatsappUrl } from '../lib/landing'

export const Route = createFileRoute('/about')({
  component: About,
})

const DEFAULT_VALUES = [
  'Bahan pilihan yang nyaman dipakai harian.',
  'Jahitan rapi dan potongan yang mudah dipadukan.',
  'Harga bersahabat untuk ecer maupun grosir.',
  'Pelayanan cepat lewat WhatsApp.',
]

function About() {
  const { data } = useLandingPage()
  const tenant = data?.tenant ?? null
  const businessName = tenant?.name ?? SITE.name
  const tagline = tenant?.landing_page?.tagline ?? SITE.tagline
  const description = tenant?.description ?? SITE.description
  const advantages =
    tenant?.landing_page?.advantages &&
    tenant.landing_page.advantages.length > 0
      ? tenant.landing_page.advantages
      : DEFAULT_VALUES
  const number = whatsappNumberFor(tenant)
  const chatUrl = whatsappUrl(
    `Halo ${businessName}, saya ingin mengenal ${businessName} lebih dekat.`,
    number,
  )

  return (
    <main className="bg-white">
      <PageHeader
        kicker="About Us"
        title="About"
        accent={businessName}
        description={tagline}
        image="/hero/slide-1.jpg"
        imageAlt="Deretan pakaian tropis di rak gantung"
      />

      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div className="overflow-hidden rounded-[2rem] bg-blue-50">
            <img
              src="/hero/slide-1.jpg"
              alt="Koleksi pakaian tropis Hawaii Osulor"
              className="aspect-[5/4] h-full w-full object-cover"
            />
          </div>

          <div>
            <p className="font-sans text-[11px] font-semibold tracking-[0.3em] text-blue-700 uppercase">
              Our Story
            </p>
            <h2 className="mt-4 font-display text-6xl leading-[0.88] tracking-wide text-slate-900 uppercase sm:text-7xl">
              Gaya tropis{' '}
              <span className="block font-elegant text-[0.42em] leading-none font-medium tracking-[0.02em] text-blue-700 italic normal-case">
                yang santai
              </span>
            </h2>
            <p className="mt-6 font-serif text-lg leading-8 text-slate-600 italic">
              {description}
            </p>
            <p className="mt-4 text-base leading-7 text-slate-600">
              {businessName} melayani pembelian ecer maupun grosir. Proses
              pemesanan simpel: pilih produk, lalu hubungi kami lewat WhatsApp.
            </p>

            <ul className="mt-8 space-y-3">
              {advantages.map((advantage) => (
                <li key={advantage} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-sm leading-6 text-slate-700">
                    {advantage}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-[#F4F8FF] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-sans text-[11px] font-semibold tracking-[0.3em] text-blue-700 uppercase">
            Our Collections
          </p>
          <h2 className="mt-4 font-display text-6xl leading-[0.88] tracking-wide text-slate-900 uppercase sm:text-7xl">
            Pilih{' '}
            <span className="font-elegant text-[0.46em] leading-none font-medium tracking-[0.02em] text-blue-700 italic normal-case">
              koleksimu
            </span>
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {COLLECTION_PAGES.map((page) => (
              <Link
                key={page.href}
                to={page.href}
                className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <img
                  src={page.image}
                  alt={page.imageAlt}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="font-sans text-xs font-semibold tracking-[0.08em] text-sky-300 uppercase">
                    {page.kicker}
                  </p>
                  <h3 className="mt-1 font-display text-4xl leading-none tracking-wide text-white uppercase">
                    {page.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <WhatsAppBubble href={chatUrl} />
    </main>
  )
}
