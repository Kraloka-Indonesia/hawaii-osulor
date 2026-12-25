import WhatsAppIcon from './WhatsAppIcon'

export default function WhatsAppBubble({
  href,
  message = 'Halo? Ada yang bisa kami bantu?',
  label = 'Chat WhatsApp',
}: {
  href: string
  message?: string
  label?: string
}) {
  return (
    <div className="group fixed right-4 bottom-4 z-50 flex items-end gap-3 sm:right-6 sm:bottom-6">
      <div className="pointer-events-none max-w-[210px] translate-y-2 rounded-2xl rounded-br-sm bg-white px-4 py-2.5 shadow-xl ring-1 ring-blue-100 transition duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0 group-hover:opacity-100 group-focus-within:opacity-100 opacity-0">
        <p className="font-serif text-base leading-6 text-slate-800 italic">
          {message}
        </p>
      </div>

      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={label}
        className="inline-flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-emerald-900/25 transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 sm:h-14 sm:w-14"
      >
        <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
      </a>
    </div>
  )
}
