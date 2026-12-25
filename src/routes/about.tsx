import { createFileRoute } from '@tanstack/react-router'
import { SITE, WHATSAPP_URL, absoluteUrl } from '../data/site'

export const Route = createFileRoute('/about')({
  head: () => ({ meta: [{ title: `Tentang Kami | ${SITE.name}` }, { name: 'description', content: SITE.description }, { property: 'og:title', content: `Tentang Kami | ${SITE.name}` }, { property: 'og:description', content: SITE.description }, { name: 'twitter:title', content: `Tentang Kami | ${SITE.name}` }, { name: 'twitter:description', content: SITE.description }, { name: 'twitter:image', content: absoluteUrl('/hero/slide-1.jpg') ?? '/hero/slide-1.jpg' }, ...(absoluteUrl('/about') ? [{ property: 'og:url', content: absoluteUrl('/about')! }] : [])], ...(absoluteUrl('/about') ? { links: [{ rel: 'canonical', href: absoluteUrl('/about')! }] } : {}) }),
  component: About,
})

function About() {
  return (
    <main className="mx-auto max-w-4xl px-4 pt-32 pb-20 sm:px-6 lg:px-8">
      <section className="rounded-3xl border border-blue-100 bg-[#F4F8FF] p-8 sm:p-12">
        <p className="font-sans text-xs font-semibold tracking-[0.08em] text-blue-700 uppercase">Tentang {SITE.name}</p>
        <h1 className="mt-3 font-display text-5xl leading-[0.92] tracking-wide text-slate-900 uppercase sm:text-6xl">{SITE.tagline}</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">{SITE.description} Berlokasi di {SITE.address}, melayani ecer maupun grosir.</p>
        <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center justify-center rounded-full bg-blue-700 px-6 py-3 font-sans text-sm font-semibold text-white transition hover:bg-blue-800">Hubungi via WhatsApp</a>
      </section>
    </main>
  )
}
