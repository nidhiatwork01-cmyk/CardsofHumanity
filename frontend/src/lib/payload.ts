import type {
  PayloadProduct,
  PayloadHomePage,
  PayloadNavigation,
  PayloadFooter,
  PayloadMedia,
  PayloadProductPageSettings,
  MedusaProduct,
  PaginatedResponse,
} from '@/types'
import { getMedusaProductByHandle, getMedusaProducts } from '@/lib/medusa'

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3001'
type LooseRecord = Record<string, any>
const NOW_ISO = new Date().toISOString()
const seenPayloadErrors = new Set<string>()
const PAYLOAD_BACKOFF_MS = 15_000
const PAYLOAD_REQUEST_TIMEOUT_MS = 5_000
let payloadDownUntil = 0
const LOCAL_FALLBACK_PRODUCTS: PayloadProduct[] = [
  {
    id: 'fallback-1',
    title: 'Cards Against Humanity',
    slug: 'cards-against-humanity',
    shortDescription: 'The original base game.',
    description:
      'Unlike most party games, this one is despicable and awkward in the best possible way.',
    price: 25,
    images: [mediaFromUrl('https://placehold.co/800x800/000000/FFFFFF?text=Base+Game', 'fallback-image-1')],
    featuredImage: mediaFromUrl(
      'https://placehold.co/800x800/000000/FFFFFF?text=Base+Game',
      'fallback-image-1-main'
    ),
    isActive: true,
    isFeatured: true,
    tags: ['base-game'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'fallback-2',
    title: 'More Cards Against Humanity',
    slug: 'more-cah',
    shortDescription: 'A chaotic expansion with 300 more cards.',
    description: 'Adds fresh black and white cards for bigger and meaner rounds.',
    price: 10,
    images: [mediaFromUrl('https://placehold.co/800x800/000000/FFFFFF?text=More+CAH', 'fallback-image-2')],
    featuredImage: mediaFromUrl(
      'https://placehold.co/800x800/000000/FFFFFF?text=More+CAH',
      'fallback-image-2-main'
    ),
    isActive: true,
    isFeatured: true,
    tags: ['expansion'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'fallback-3',
    title: 'Red Box',
    slug: 'red-box',
    shortDescription: 'Standalone expansion pack.',
    description: '300 cards that can be mixed with any edition.',
    price: 20,
    images: [mediaFromUrl('https://placehold.co/800x800/990000/FFFFFF?text=Red+Box', 'fallback-image-3')],
    featuredImage: mediaFromUrl(
      'https://placehold.co/800x800/990000/FFFFFF?text=Red+Box',
      'fallback-image-3-main'
    ),
    isActive: true,
    isFeatured: true,
    tags: ['expansion'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'fallback-4',
    title: 'Blue Box',
    slug: 'blue-box',
    shortDescription: 'Another standalone expansion pack.',
    description: '300 additional cards ready for terrible decisions.',
    price: 20,
    images: [mediaFromUrl('https://placehold.co/800x800/003399/FFFFFF?text=Blue+Box', 'fallback-image-4')],
    featuredImage: mediaFromUrl(
      'https://placehold.co/800x800/003399/FFFFFF?text=Blue+Box',
      'fallback-image-4-main'
    ),
    isActive: true,
    isFeatured: true,
    tags: ['expansion'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
]

const LOCAL_FALLBACK_HOMEPAGE: PayloadHomePage = {
  id: 'fallback-homepage',
  hero: {
    heading: 'A PARTY GAME FOR HORRIBLE PEOPLE',
    subheading:
      'Cards Against Humanity is a fill-in-the-blank party game first released in May 2011.',
    ctaText: 'SHOP NOW',
    ctaLink: '/#shop',
  },
  featuredProductsHeading: 'SHOP',
  featuredProducts: LOCAL_FALLBACK_PRODUCTS.slice(0, 4),
  aboutSection: {
    heading: 'ABOUT',
    body:
      'Cards Against Humanity is an adult party card game released in May 2011, created by a group of eight Highland Park High School alumni. The project began with a Kickstarter campaign in 2010-2011 and quickly grew into a bestselling game. In each round, one player acts as the Card Czar, reads a black prompt card, and everyone else submits white answer cards; the funniest answer wins the point. Over time, the game expanded far beyond the base set with major releases like the Red Box, Blue Box, and Green Box.',
  },
  ctaBanner: {
    heading: 'BUY IT NOW',
    subheading:
      'Base game, expansion boxes, and themed packs are available. Start with the base game, then add the Red, Blue, and Green boxes.',
    ctaText: 'VIEW PRODUCTS',
    ctaLink: '/products',
  },
  seo: {
    title: 'Cards Against Humanity - Party Game Store',
    description:
      'Shop the base game and expansions inspired by Cards Against Humanity.',
  },
}

const LOCAL_FALLBACK_NAVIGATION: PayloadNavigation = {
  id: 'fallback-navigation',
  links: [
    { id: 'nav-about', label: 'ABOUT', url: '/#about', newTab: false },
    { id: 'nav-rules', label: 'RULES', url: '/#about', newTab: false },
    { id: 'nav-shop', label: 'SHOP', url: '/products', newTab: false },
    { id: 'nav-contact', label: 'CONTACT', url: '/account', newTab: false },
  ],
}

const LOCAL_FALLBACK_FOOTER: PayloadFooter = {
  id: 'fallback-footer',
  columns: [
    {
      id: 'footer-col-game',
      heading: 'THE GAME',
      links: [
        { id: 'footer-about', label: 'About', url: '/#about' },
        { id: 'footer-how', label: 'How To Play', url: '/#about' },
        { id: 'footer-shop', label: 'Shop', url: '/products' },
      ],
    },
    {
      id: 'footer-col-products',
      heading: 'PRODUCTS',
      links: [
        { id: 'footer-base', label: 'Base Game', url: '/products/cards-against-humanity' },
        { id: 'footer-red', label: 'Red Box', url: '/products/red-box' },
        { id: 'footer-blue', label: 'Blue Box', url: '/products/blue-box' },
      ],
    },
    {
      id: 'footer-col-account',
      heading: 'ACCOUNT',
      links: [
        { id: 'footer-signin', label: 'Sign In', url: '/account' },
        { id: 'footer-cart', label: 'Cart', url: '/cart' },
        { id: 'footer-checkout', label: 'Checkout', url: '/checkout' },
      ],
    },
    {
      id: 'footer-col-legal',
      heading: 'INFO',
      links: [
        { id: 'footer-home', label: 'Homepage', url: '/' },
        { id: 'footer-products', label: 'All Products', url: '/products' },
        { id: 'footer-profile', label: 'Profile', url: '/account/profile' },
      ],
    },
  ],
  copyrightText: `© ${new Date().getFullYear()} Cards Against Humanity Fan Store.`,
  bottomText:
    'This is a fan-made storefront project for learning and development purposes.',
  bottomLinks: [
    { id: 'bottom-home', label: 'Home', url: '/' },
    { id: 'bottom-shop', label: 'Shop', url: '/products' },
  ],
}

function logPayloadErrorOnce(key: string, message: string, detail?: unknown): void {
  if (seenPayloadErrors.has(key)) return
  seenPayloadErrors.add(key)
  if (detail) {
    console.error(message, detail)
    return
  }
  console.error(message)
}

function asNumber(value: unknown): number | undefined {
  const num = Number(value)
  return Number.isFinite(num) ? num : undefined
}

function mediaFromUrl(url: string, idSeed: string): PayloadMedia {
  const filename = url.split('/').pop() || `${idSeed}.jpg`
  return {
    id: idSeed,
    filename,
    mimeType: 'image/jpeg',
    filesize: 0,
    width: 0,
    height: 0,
    url,
    alt: filename,
  }
}

function normalizeMedia(raw: unknown, idSeed: string): PayloadMedia | undefined {
  if (!raw) return undefined
  if (typeof raw === 'string') {
    return mediaFromUrl(raw, idSeed)
  }

  const media = raw as LooseRecord
  const url = typeof media.url === 'string' ? media.url : undefined
  if (!url) return undefined

  return {
    id: String(media.id ?? idSeed),
    filename: String(media.filename ?? url.split('/').pop() ?? `${idSeed}.jpg`),
    mimeType: String(media.mimeType ?? 'image/jpeg'),
    filesize: asNumber(media.filesize) ?? 0,
    width: asNumber(media.width) ?? 0,
    height: asNumber(media.height) ?? 0,
    url,
    alt: typeof media.alt === 'string' ? media.alt : undefined,
    sizes: media.sizes,
  }
}

function normalizeTags(rawTags: unknown): string[] {
  if (!Array.isArray(rawTags)) return []
  return rawTags
    .map((tag) => {
      if (typeof tag === 'string') return tag
      if (tag && typeof tag === 'object') {
        const rec = tag as LooseRecord
        return rec.tag ?? rec.value ?? null
      }
      return null
    })
    .filter(Boolean) as string[]
}

function normalizeProduct(raw: unknown): PayloadProduct | null {
  if (!raw || typeof raw !== 'object') return null
  const source = raw as LooseRecord

  const thumbnail = normalizeMedia(
    source.featuredImage ?? source.thumbnail,
    `product-thumb-${source.id ?? source.slug ?? 'unknown'}`
  )

  const imageList = Array.isArray(source.images)
    ? source.images
        .map((entry, index) => {
          if (entry && typeof entry === 'object') {
            const item = entry as LooseRecord
            return (
              normalizeMedia(
                item.image ?? item,
                `product-image-${source.id ?? source.slug ?? 'unknown'}-${index}`
              ) ?? null
            )
          }
          return null
        })
        .filter(Boolean)
    : []

  const price = asNumber(source.price) ?? 0
  const compareAtPrice = asNumber(source.compareAtPrice)
  const createdAt =
    (typeof source.createdAt === 'string' && source.createdAt) ||
    (typeof source.created_at === 'string' && source.created_at) ||
    new Date().toISOString()
  const updatedAt =
    (typeof source.updatedAt === 'string' && source.updatedAt) ||
    (typeof source.updated_at === 'string' && source.updated_at) ||
    createdAt

  const id = String(source.id ?? source._id ?? '')
  const slug = String(source.slug ?? source.handle ?? '')
  if (!id || !slug) return null

  return {
    id,
    title: String(source.title ?? 'Untitled Product'),
    slug,
    description: source.description,
    shortDescription: source.shortDescription ?? undefined,
    price,
    compareAtPrice: compareAtPrice ?? undefined,
    images: (imageList as PayloadMedia[]).length
      ? (imageList as PayloadMedia[])
      : thumbnail
        ? [thumbnail]
        : [],
    featuredImage: thumbnail,
    isActive:
      typeof source.isActive === 'boolean'
        ? source.isActive
        : source.status !== 'draft',
    isFeatured: Boolean(source.isFeatured),
    medusaProductId:
      typeof source.medusaProductId === 'string' ? source.medusaProductId : undefined,
    medusaVariantId:
      typeof source.medusaVariantId === 'string' ? source.medusaVariantId : undefined,
    category: source.category,
    tags: normalizeTags(source.tags),
    seo: {
      title: source.seo?.title ?? source.seoTitle ?? undefined,
      description: source.seo?.description ?? source.seoDescription ?? undefined,
      image: normalizeMedia(
        source.seo?.image,
        `product-seo-${source.id ?? source.slug ?? 'unknown'}`
      ),
    },
    createdAt,
    updatedAt,
  }
}

function normalizeMedusaProduct(product: MedusaProduct): PayloadProduct {
  const primaryVariant = product.variants?.[0]
  const variantPrice = primaryVariant?.prices?.[0]?.amount
  const price = typeof variantPrice === 'number' ? variantPrice / 100 : 0
  const thumbnail =
    typeof product.thumbnail === 'string'
      ? mediaFromUrl(product.thumbnail, `medusa-thumb-${product.id}`)
      : undefined
  const images = Array.isArray(product.images)
    ? product.images
        .map((image, index) => {
          if (!image?.url) return null
          return mediaFromUrl(image.url, `medusa-image-${product.id}-${index}`)
        })
        .filter(Boolean) as PayloadMedia[]
    : []

  return {
    id: product.id,
    title: product.title,
    slug: product.handle,
    description: product.description ?? undefined,
    shortDescription: product.description ?? undefined,
    price,
    images: images.length ? images : thumbnail ? [thumbnail] : [],
    featuredImage: thumbnail,
    isActive: product.status === 'published',
    isFeatured: false,
    medusaProductId: product.id,
    medusaVariantId: primaryVariant?.id,
    tags: (product.tags ?? []).map((tag) => tag.value).filter(Boolean),
    createdAt: product.created_at,
    updatedAt: product.updated_at,
  }
}

function normalizeHomePage(raw: unknown): PayloadHomePage | null {
  if (!raw || typeof raw !== 'object') return null
  const source = raw as LooseRecord

  const featuredProducts = Array.isArray(source.featuredProducts)
    ? source.featuredProducts
        .map((entry) => normalizeProduct((entry as LooseRecord)?.product ?? entry))
        .filter(Boolean) as PayloadProduct[]
    : []

  const about = source.aboutSection
  const cta = source.ctaBanner
  const fallbackAbout = LOCAL_FALLBACK_HOMEPAGE.aboutSection
  const aboutBody = about?.body ?? about?.content
  const hasAboutBody =
    (typeof aboutBody === 'string' && aboutBody.trim().length > 0) ||
    (Array.isArray(aboutBody) && aboutBody.length > 0)

  return {
    id: String(source.id ?? 'homepage'),
    hero: {
      heading: source.hero?.heading ?? 'A PARTY GAME FOR HORRIBLE PEOPLE',
      subheading: source.hero?.subheading ?? undefined,
      ctaText: source.hero?.ctaText ?? 'SHOP NOW',
      ctaLink: source.hero?.ctaLink ?? '/#shop',
      backgroundImage: normalizeMedia(source.hero?.backgroundImage, 'hero-bg'),
    },
    featuredProductsHeading:
      source.featuredProductsHeading ??
      source.featuredSection?.title ??
      undefined,
    featuredProducts,
    aboutSection: {
      heading: about?.heading ?? about?.title ?? fallbackAbout?.heading ?? 'ABOUT',
      body: hasAboutBody ? aboutBody : fallbackAbout?.body ?? '',
      image: normalizeMedia(about?.image, 'about-image'),
    },
    ctaBanner: cta
      ? {
          heading: cta.heading ?? cta.text ?? 'BUY IT NOW',
          subheading: cta.subheading ?? undefined,
          ctaText: cta.ctaText ?? cta.buttonText ?? 'SHOP NOW',
          ctaLink: cta.ctaLink ?? cta.buttonLink ?? '/#shop',
        }
      : undefined,
    seo: {
      title: source.seo?.title ?? source.metaTitle ?? undefined,
      description:
        source.seo?.description ?? source.metaDescription ?? undefined,
      image: normalizeMedia(source.seo?.image, 'homepage-seo'),
    },
  }
}

function normalizeNavigation(raw: unknown): PayloadNavigation | null {
  if (!raw || typeof raw !== 'object') return null
  const source = raw as LooseRecord

  const links = Array.isArray(source.links)
    ? source.links.map((link, index) => {
        const item = link as LooseRecord
        return {
          id: String(item.id ?? `nav-link-${index}`),
          label: String(item.label ?? 'LINK'),
          url: String(item.url ?? '/'),
          newTab: Boolean(item.newTab ?? item.isExternal),
        }
      })
    : []

  return {
    id: String(source.id ?? 'navigation'),
    links,
    ctaText: source.ctaButton?.text ?? source.ctaText ?? undefined,
    ctaUrl: source.ctaButton?.url ?? source.ctaUrl ?? undefined,
    logo: normalizeMedia(source.logo?.image ?? source.logo, 'nav-logo'),
  }
}

function normalizeFooter(raw: unknown): PayloadFooter | null {
  if (!raw || typeof raw !== 'object') return null
  const source = raw as LooseRecord

  const columns = Array.isArray(source.columns)
    ? source.columns.map((column, colIndex) => {
        const col = column as LooseRecord
        const links = Array.isArray(col.links)
          ? col.links.map((link, linkIndex) => {
              const item = link as LooseRecord
              return {
                id: String(item.id ?? `footer-link-${colIndex}-${linkIndex}`),
                label: String(item.label ?? 'Link'),
                url: String(item.url ?? '/'),
                newTab: Boolean(item.newTab ?? item.isExternal),
              }
            })
          : []

        return {
          id: String(col.id ?? `footer-col-${colIndex}`),
          heading: String(col.heading ?? col.title ?? 'Links'),
          links,
        }
      })
    : []

  const bottomLinks = Array.isArray(source.bottomLinks)
    ? source.bottomLinks.map((link, index) => {
        const item = link as LooseRecord
        return {
          id: String(item.id ?? `footer-bottom-${index}`),
          label: String(item.label ?? 'Link'),
          url: String(item.url ?? '/'),
          newTab: Boolean(item.newTab ?? item.isExternal),
        }
      })
    : []

  return {
    id: String(source.id ?? 'footer'),
    columns,
    socialLinks: Array.isArray(source.socialLinks) ? source.socialLinks : [],
    copyrightText:
      source.copyrightText ?? `© ${new Date().getFullYear()} Cards Against Humanity`,
    bottomText: source.bottomText ?? undefined,
    bottomLinks,
  }
}

function normalizeProductPageSettings(raw: unknown): PayloadProductPageSettings | null {
  if (!raw || typeof raw !== 'object') return null
  const source = raw as LooseRecord
  return {
    id: String(source.id ?? 'product-page'),
    relatedProductsHeading:
      source.relatedProductsHeading ?? source.relatedProductsTitle ?? undefined,
    addToCartText: source.addToCartText ?? undefined,
    viewCartText: source.viewCartText ?? undefined,
  }
}

async function getFallbackProductsFromMedusa(limit: number): Promise<PayloadProduct[]> {
  const medusaProducts = await getMedusaProducts(limit)
  return medusaProducts.map(normalizeMedusaProduct).filter((p) => p.isActive)
}

async function payloadFetch<T>(
  endpoint: string,
  tags: string[],
  revalidate: number = 60
): Promise<T | null> {
  if (Date.now() < payloadDownUntil) {
    return null
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), PAYLOAD_REQUEST_TIMEOUT_MS)
    const res = await fetch(`${PAYLOAD_URL}${endpoint}`, {
      next: {
        revalidate,
        tags,
      },
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout))

    if (!res.ok) {
      logPayloadErrorOnce(
        `${endpoint}:${res.status}`,
        `Payload fetch failed: ${res.status} ${res.statusText} for ${endpoint}`
      )
      if (res.status >= 500) {
        payloadDownUntil = Date.now() + PAYLOAD_BACKOFF_MS
      }
      return null
    }

    const data = await res.json()
    return data as T
  } catch (error) {
    payloadDownUntil = Date.now() + PAYLOAD_BACKOFF_MS
    const reason =
      error instanceof Error && error.message ? error.message : 'network error'
    logPayloadErrorOnce(
      `${endpoint}:network`,
      `Payload fetch error for ${endpoint}: ${reason}`
    )
    return null
  }
}

export async function getHomePage(): Promise<PayloadHomePage | null> {
  const data = await payloadFetch<LooseRecord>('/api/globals/homepage?depth=2', ['homepage', 'global'], 60)
  return normalizeHomePage(data) ?? LOCAL_FALLBACK_HOMEPAGE
}

export async function getNavigation(): Promise<PayloadNavigation | null> {
  const data = await payloadFetch<LooseRecord>(
    '/api/globals/navigation?depth=2',
    ['navigation', 'global'],
    300
  )
  return normalizeNavigation(data) ?? LOCAL_FALLBACK_NAVIGATION
}

export async function getFooter(): Promise<PayloadFooter | null> {
  const data = await payloadFetch<LooseRecord>('/api/globals/footer?depth=2', ['footer', 'global'], 300)
  return normalizeFooter(data) ?? LOCAL_FALLBACK_FOOTER
}

export async function getProducts(limit: number = 20): Promise<PayloadProduct[]> {
  const data = await payloadFetch<PaginatedResponse<LooseRecord>>(
    `/api/products?limit=${limit}&depth=2&where[isActive][equals]=true&sort=-createdAt`,
    ['products'],
    60
  )
  const products = (data?.docs ?? [])
    .map((doc) => normalizeProduct(doc))
    .filter(Boolean) as PayloadProduct[]

  if (products.length > 0) {
    return products
  }

  const fallbackProducts = await getFallbackProductsFromMedusa(limit)
  if (fallbackProducts.length > 0) {
    console.warn('Using Medusa fallback products because CMS returned no active products.')
    return fallbackProducts
  }

  return LOCAL_FALLBACK_PRODUCTS.slice(0, limit)
}

export async function getProductBySlug(slug: string): Promise<PayloadProduct | null> {
  const data = await payloadFetch<PaginatedResponse<LooseRecord>>(
    `/api/products?where[slug][equals]=${encodeURIComponent(slug)}&depth=2&limit=1`,
    [`product-${slug}`, 'products'],
    60
  )

  const product = normalizeProduct(data?.docs?.[0])
  if (product) return product

  const medusaProduct = await getMedusaProductByHandle(slug)
  if (medusaProduct) return normalizeMedusaProduct(medusaProduct)

  return LOCAL_FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null
}

export async function getProductPageSettings(): Promise<PayloadProductPageSettings | null> {
  const data = await payloadFetch<LooseRecord>(
    '/api/globals/product-page?depth=1',
    ['product-page', 'global'],
    300
  )
  return normalizeProductPageSettings(data)
}

export async function getAllProductSlugs(): Promise<string[]> {
  const data = await payloadFetch<PaginatedResponse<LooseRecord>>(
    '/api/products?limit=100&depth=0&where[isActive][equals]=true',
    ['products'],
    300
  )
  const cmsSlugs = (data?.docs ?? [])
    .map((p) => String(p.slug ?? ''))
    .filter(Boolean)

  if (cmsSlugs.length > 0) {
    return cmsSlugs
  }

  const medusaProducts = await getMedusaProducts(100)
  const medusaSlugs = medusaProducts.map((product) => product.handle).filter(Boolean)
  if (medusaSlugs.length > 0) return medusaSlugs

  return LOCAL_FALLBACK_PRODUCTS.map((product) => product.slug)
}

export function getMediaUrl(url: string | undefined): string {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return `${PAYLOAD_URL}${url}`
}
