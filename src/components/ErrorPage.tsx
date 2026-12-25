import { ArrowLeft, Home, RefreshCw } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import WhatsAppIcon from './WhatsAppIcon'
import { WHATSAPP_URL } from '../data/site'

type ErrorPageProps = {
  code: string
  title: string
  description: string
  onRetry?: () => void
}

export default function ErrorPage({
  code,
  title,
  description,
  onRetry,
}: ErrorPageProps) {
  return (
    <section className="relative overflow-hidden bg-blue-950">
      <img
        src="/hero/slide-3.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-950/90 to-blue-900/70" />

      <div className="relative mx-auto flex min-h-[80vh] max-w-3xl flex-col items-center justify-center px-4 py-32 text-center sm:px-6 lg:px-8">
        <p className="font-display text-[7rem] leading-none tracking-wide text-sky-300/90 sm:text-[10rem]">
          {code}
        </p>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-wide text-white uppercase sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-blue-100">
          {description}
        </p>

        <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            to="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-sans text-sm font-semibold text-blue-950 transition hover:bg-sky-100 sm:w-auto"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Home
          </Link>

          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/70 px-6 py-3 font-sans text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Coba lagi
            </button>
          ) : (
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/70 px-6 py-3 font-sans text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali
            </button>
          )}

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/70 px-6 py-3 font-sans text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
          >
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
