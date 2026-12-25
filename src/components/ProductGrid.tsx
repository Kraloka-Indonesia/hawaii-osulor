import ProductCard from './ProductCard'
import WhatsAppIcon from './WhatsAppIcon'
import type { ProductView } from '../lib/landing'

export default function ProductGrid({
  products,
  emptyMessage = 'Belum ada produk di koleksi ini.',
  whatsappHref,
}: {
  products: Array<ProductView>
  emptyMessage?: string
  whatsappHref: string
}) {
  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-blue-100 bg-[#F4F8FF] px-6 py-14 text-center">
        <p className="font-serif text-2xl text-slate-900 italic">
          {emptyMessage}
        </p>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-sans text-sm font-semibold tracking-normal text-white normal-case transition hover:bg-[#1ebe5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Tanya ketersediaan
        </a>
      </div>
    )
  }

  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
