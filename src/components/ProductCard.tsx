import { useState } from 'react'
import SafeImage from './SafeImage'
import WhatsAppIcon from './WhatsAppIcon'
import type { ProductView } from '../lib/landing'

export default function ProductCard({ product }: { product: ProductView }) {
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name ?? '',
  )

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-blue-50">
        <SafeImage
          src={product.image}
          fallback="/products/kemeja-aloha.jpg"
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        {product.badge ? (
          <span className="absolute top-3 left-3 rounded-full bg-blue-700 px-3 py-1 font-sans text-[11px] font-semibold tracking-normal text-white normal-case shadow-sm">
            {product.badge}
          </span>
        ) : null}
        {product.meta ? (
          <div className="absolute inset-x-0 bottom-0 bg-blue-950/80 px-3 py-2 font-sans text-[11px] font-medium text-white normal-case backdrop-blur-sm">
            {product.meta}
          </div>
        ) : null}
      </div>

      {product.colors.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-sans text-[11px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
            Warna
          </span>
          {product.colors.map((color) => {
            const active = selectedColor === color.name
            return (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColor(color.name)}
                aria-label={`Pilih warna ${color.name}`}
                aria-pressed={active}
                title={color.name}
                className={`h-5 w-5 rounded-full border transition ${
                  active
                    ? 'border-blue-700 ring-2 ring-blue-700/40 ring-offset-2'
                    : 'border-slate-300 hover:scale-110'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            )
          })}
          <span className="font-sans text-xs text-slate-500">
            {selectedColor}
          </span>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="font-serif text-2xl leading-tight text-slate-900">
          {product.name}
        </h3>
        <p className="mt-3 font-sans text-sm font-semibold tracking-normal text-blue-700 normal-case">
          {product.price}
        </p>

        <a
          href={product.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Pesan ${product.name} via WhatsApp${
            selectedColor ? ` warna ${selectedColor}` : ''
          }`}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-blue-700 px-4 py-3 font-sans text-sm font-semibold tracking-normal text-blue-700 normal-case transition hover:bg-blue-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Pesan via WhatsApp
        </a>
      </div>
    </article>
  )
}
