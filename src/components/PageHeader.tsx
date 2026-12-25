export default function PageHeader({
  kicker,
  title,
  accent,
  description,
  image,
  imageAlt,
}: {
  kicker: string
  title: string
  accent?: string
  description: string
  image: string
  imageAlt: string
}) {
  return (
    <section className="relative overflow-hidden bg-blue-950">
      <img
        src={image}
        alt={imageAlt}
        className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-blue-950 via-blue-950/80 to-blue-950/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-blue-950 via-transparent to-blue-950/45" />

      <div className="relative mx-auto flex min-h-[64vh] max-w-7xl flex-col justify-end px-4 pt-40 pb-14 sm:px-6 sm:pt-48 sm:pb-20 lg:px-8">
        <p className="font-sans text-[11px] font-semibold tracking-[0.34em] text-sky-300 uppercase">
          {kicker}
        </p>

        <h1 className="mt-5 font-display text-[clamp(3.5rem,9vw,7rem)] leading-[0.86] tracking-wide text-white uppercase">
          {title}
          {accent ? (
            <span className="mt-2 block font-elegant text-[0.36em] leading-none font-medium tracking-[0.05em] text-sky-200 italic normal-case">
              {accent}
            </span>
          ) : null}
        </h1>

        <p className="mt-7 max-w-3xl font-serif text-lg leading-8 text-blue-100/90 italic sm:text-xl lg:leading-9">
          {description}
        </p>
      </div>
    </section>
  )
}
