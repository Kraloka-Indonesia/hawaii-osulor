export const SITE_URL = ((import.meta.env as Record<string, unknown>).VITE_SITE_URL as string | undefined)?.trim().replace(/\/+$/, '') || ''
export const absoluteUrl = (path: string) => (SITE_URL ? `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}` : null)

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
  { label: 'Beranda', href: '/#beranda' },
  { label: 'Tentang Kami', href: '/#tentang' },
  { label: 'Produk Unggulan', href: '/#produk' },
  { label: 'Keunggulan', href: '/#keunggulan' },
  { label: 'Kontak', href: '/#kontak' },
]

export type HeroSlide = {
  image: string
  imageAlt: string
  title: string
  accent: string
  description: string
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    image: '/hero/slide-1.jpg',
    imageAlt: 'Deretan pakaian tropis di rak gantung',
    title: 'Gaya Tropis',
    accent: 'untuk semua.',
    description:
      'Koleksi pakaian dan aksesori dengan bahan nyaman untuk aktivitas harian, liburan, sampai kebutuhan grosir Anda.',
  },
  {
    image: '/products/dress-riviera.jpg',
    imageAlt: 'Model memakai dress putih dengan latar langit biru',
    title: 'Ringan & Anggun',
    accent: 'sepanjang hari.',
    description:
      'Dress dan atasan dengan potongan santai yang bikin tampilan tetap segar dari pagi sampai sore.',
  },
  {
    image: '/products/kemeja-aloha.jpg',
    imageAlt: 'Kemeja linen biru bermotif tropis',
    title: 'Santai & Rapi',
    accent: 'dalam satu gaya.',
    description:
      'Kemeja dan kaos dengan bahan adem, cocok untuk kerja santai maupun liburan akhir pekan.',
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
