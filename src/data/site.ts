export const SITE_URL =
  (
    (import.meta.env as Record<string, unknown>).VITE_SITE_URL as
      string | undefined
  )
    ?.trim()
    .replace(/\/+$/, '') || ''

export const absoluteUrl = (path: string) =>
  SITE_URL ? `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}` : null

export const SITE = {
  name: 'Hawaii Osulor',
  tagline: 'Gaya tropis modern untuk hari-harimu.',
  description:
    'Hawaii Osulor menghadirkan pakaian dan aksesori bergaya tropis modern dengan bahan nyaman, potongan rapi, dan harga bersahabat.',
  whatsappNumber: '6281234567890',
  address: 'Jl. Pesisir No. 12, Kota Bandung, Jawa Barat',
  instagram: 'https://instagram.com/hawaiiosulor',
  tiktok: 'https://tiktok.com/@hawaiiosulor',
  facebook: 'https://facebook.com/hawaiiosulor',
}

export const WHATSAPP_URL = `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
  'Halo Hawaii Osulor, saya ingin bertanya tentang produk Anda.',
)}`

export function productWhatsappUrl(productName: string) {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
    `Halo Hawaii Osulor, saya tertarik dengan ${productName}. Bisa info harga dan ketersediaan?`,
  )}`
}

export const NAV_LINKS = [
  { label: 'Home', href: '/', exact: true },
  { label: 'Men', href: '/men' },
  { label: 'Women', href: '/women' },
  { label: 'Kids', href: '/kids' },
  { label: 'About', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
]

export type CollectionPage = {
  title: string
  kicker: string
  description: string
  href: string
  image: string
  imageAlt: string
  keywords: Array<string>
}

export const COLLECTION_PAGES: CollectionPage[] = [
  {
    title: 'Men',
    kicker: 'Endless Style',
    description:
      'Kemeja dan kaos santai dengan bahan adem untuk aktivitas harian.',
    href: '/men',
    image: '/products/kemeja-aloha.jpg',
    imageAlt: 'Kemeja linen untuk koleksi pria',
    keywords: ['men', 'pria', 'male', 'man'],
  },
  {
    title: 'Women',
    kicker: 'The Essential Frocks',
    description: 'Dress dan atasan ringan untuk liburan dan hari aktif.',
    href: '/women',
    image: '/products/dress-riviera.jpg',
    imageAlt: 'Dress putih untuk koleksi wanita',
    keywords: ['women', 'wanita', 'female', 'woman'],
  },
  {
    title: 'Kids',
    kicker: 'Little Explorer',
    description: 'Pakaian nyaman dan ringan untuk anak yang aktif bergerak.',
    href: '/kids',
    image: '/hero/kids-collection.png',
    imageAlt: 'Anak-anak memakai pakaian tropis yang ceria',
    keywords: ['kids', 'anak', 'child', 'children'],
  },
]

export type HeroSlide = {
  image: string
  imageAlt: string
  kicker: string
  title: string
  accent: string
  decorative?: string
  description: string
  align: 'left' | 'right'
  cta: 'products' | 'about' | 'none'
  ctaLabel?: string
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    image: '/products/dress-riviera.jpg',
    imageAlt: 'Model memakai dress putih di bawah langit biru',
    kicker: 'Signature Look',
    title: 'Anggun',
    accent: 'di bawah mentari.',
    description:
      'Siluet ringan yang mengikuti gerak tubuh, dari pagi yang hangat sampai senja keemasan.',
    align: 'right',
    cta: 'about',
    ctaLabel: 'Kenali Kami',
  },
  {
    image: '/hero/slide-2.jpg',
    imageAlt: 'Model memakai kacamata dengan latar dinding kuning',
    kicker: 'Koleksi Terbaru',
    title: 'Pesona Tropis',
    accent: 'yang memikat jiwa.',
    description:
      'Bahan selembut angin laut, potongan yang ringan dipakai, dan warna hangat seperti senja di pesisir.',
    align: 'left',
    cta: 'none',
  },
]

export type Category = {
  id: string
  label: string
  title: string
  description: string
  image: string
  imageAlt: string
  href: string
}

export const CATEGORIES: Category[] = [
  {
    id: 'wanita',
    label: 'The Essential Frocks',
    title: 'Wanita',
    description: 'Dress dan atasan ringan untuk liburan dan hari aktif.',
    image: '/products/dress-riviera.jpg',
    imageAlt: 'Dress putih untuk koleksi wanita',
    href: '/#produk',
  },
  {
    id: 'pria',
    label: 'Endless Style',
    title: 'Pria',
    description: 'Kemeja dan kaos santai dengan bahan adem.',
    image: '/products/kemeja-aloha.jpg',
    imageAlt: 'Kemeja linen untuk koleksi pria',
    href: '/#produk',
  },
  {
    id: 'aksesori',
    label: 'Finishing Touch',
    title: 'Aksesori',
    description: 'Tas dan kacamata pelengkap gaya pantai.',
    image: '/products/tote-kanvas.jpg',
    imageAlt: 'Tote bag kanvas untuk koleksi aksesori',
    href: '/#produk',
  },
  {
    id: 'grosir',
    label: 'Partner Up Today',
    title: 'Grosir',
    description: 'Harga khusus untuk reseller dan kemitraan.',
    image: '/hero/slide-1.jpg',
    imageAlt: 'Rak pakaian untuk koleksi grosir',
    href: '/#kontak',
  },
]

export type Product = {
  id: string
  name: string
  description: string
  price: string
  badge?: string
  code: string
  unit: string
  image: string
  imageAlt: string
}

export const PRODUCTS: Product[] = [
  {
    id: 'kemeja-linen-aloha',
    name: 'Kemeja Linen Aloha',
    description:
      'Kemeja linen adem dengan motif tropis halus untuk gaya santai harian.',
    price: 'Rp 189.000',
    badge: 'Best Seller',
    code: '#HO-17080',
    unit: 'Per Seri (3 pcs)',
    image: '/products/kemeja-aloha.jpg',
    imageAlt: 'Kemeja linen biru bermotif tropis',
  },
  {
    id: 'kaos-oversize-breeze',
    name: 'Kaos Oversize Breeze',
    description:
      'Kaos katun oversized yang lembut, ringan, dan mudah dipadukan.',
    price: 'Rp 99.000',
    badge: 'Favorit',
    code: '#HO-81260',
    unit: 'Per Seri (4 pcs)',
    image: '/products/kaos-oversize.jpg',
    imageAlt: 'Kaos polos putih oversized',
  },
  {
    id: 'tote-bag-kanvas',
    name: 'Tote Bag Kanvas',
    description: 'Tas kanvas tebal untuk belanja, kuliah, dan liburan singkat.',
    price: 'Rp 79.000',
    badge: 'Best Seller',
    code: '#HO-52097',
    unit: 'Per Seri (3 pcs)',
    image: '/products/tote-kanvas.jpg',
    imageAlt: 'Tote bag kanvas polos',
  },
  {
    id: 'kacamata-pantai',
    name: 'Kacamata Pantai',
    description:
      'Kacamata lensa gelap dengan bingkai ringan, pelengkap gaya pantai.',
    price: 'Hubungi untuk Harga',
    badge: 'Baru',
    code: '#HO-91091',
    unit: 'Per Warna (3 pcs)',
    image: '/products/kacamata-pantai.jpg',
    imageAlt: 'Kacamata bulat dengan lensa gelap',
  },
]

export const HOURS = [
  { day: 'Senin – Jumat', time: '09.00 – 20.00' },
  { day: 'Sabtu', time: '09.00 – 18.00' },
  { day: 'Minggu', time: '10.00 – 16.00' },
]
