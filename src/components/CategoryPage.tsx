import { Link } from '@tanstack/react-router'
import PageHeader from './PageHeader'
import ProductGrid from './ProductGrid'
import WhatsAppBubble from './WhatsAppBubble'
import { COLLECTION_PAGES, SITE } from '../data/site'
import { useLandingPage } from '../lib/use-landing-page'
import {
  productsForCollection,
  staticProductViews,
  toProductViews,
  whatsappNumberFor,
  whatsappUrl,
} from '../lib/landing'

export default function CategoryPage({ slug }: { slug: string }) {
  const page = COLLECTION_PAGES.find((item) => item.href === `/${slug}`)
  const { data } = useLandingPage()
  const tenant = data?.tenant ?? null
  const businessName = tenant?.name ?? SITE.name
  const number = whatsappNumberFor(tenant)
  const chatUrl = whatsappUrl(
    `Halo ${businessName}, saya ingin bertanya tentang koleksi ${
      page?.title ?? slug
    }.`,
    number,
  )

  if (!page) return null

  const matchedProducts = data
    ? productsForCollection(data.products, data.categories, page.keywords)
    : []

  const backendProducts =
    matchedProducts.length > 0 ? matchedProducts : (data?.products ?? [])

  const products =
    data && backendProducts.length > 0
      ? toProductViews(backendProducts, number)
      : staticProductViews(number)

  const otherCollections = COLLECTION_PAGES.filter(
    (item) => item.href !== page.href,
  )

  return (
    <main className="bg-white">
      <PageHeader
        kicker={page.kicker}
        title={page.title}
        accent="collection"
        description={page.description}
        image={page.image}
        imageAlt={page.imageAlt}
      />

      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 border-b border-blue-100 pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-sans text-[11px] font-semibold tracking-[0.3em] text-blue-700 uppercase">
                Koleksi {page.title}
              </p>
              <h2 className="mt-3 font-display text-6xl leading-[0.9] tracking-wide text-slate-900 uppercase sm:text-7xl">
                Pilihan{' '}
                <span className="font-elegant text-[0.5em] leading-none font-medium tracking-[0.02em] text-blue-700 italic normal-case">
                  terbaru
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={chatUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-700 px-6 py-3 font-sans text-sm font-semibold tracking-[0.08em] text-white uppercase transition hover:bg-blue-800"
              >
                Tanya koleksi
              </a>
              <Link
                to="/gallery"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-blue-200 px-6 py-3 font-sans text-sm font-semibold tracking-[0.08em] text-blue-700 uppercase transition hover:border-blue-700 hover:bg-blue-50"
              >
                Lihat galeri
              </Link>
            </div>
          </div>

          <div className="mt-12">
            <ProductGrid
              products={products}
              whatsappHref={chatUrl}
              emptyMessage={`Belum ada produk untuk koleksi ${page.title}.`}
            />
          </div>
        </div>
      </section>

      <section className="bg-[#F4F8FF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-sans text-[11px] font-semibold tracking-[0.3em] text-blue-700 uppercase">
            Explore other collections
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {otherCollections.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-5 py-2.5 font-sans text-sm font-semibold text-blue-700 transition hover:border-blue-700 hover:bg-blue-50"
              >
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <WhatsAppBubble href={chatUrl} />
    </main>
  )
}
