// =====================
// Payload CMS Types
// =====================

export interface PayloadMedia {
  id: string
  filename: string
  mimeType: string
  filesize: number
  width: number
  height: number
  url: string
  alt?: string
  sizes?: {
    thumbnail?: { url: string; width: number; height: number }
    card?: { url: string; width: number; height: number }
    tablet?: { url: string; width: number; height: number }
  }
}

export interface RichTextNode {
  type?: string
  text?: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  strikethrough?: boolean
  code?: boolean
  children?: RichTextNode[]
  url?: string
  newTab?: boolean
  fields?: {
    linkType?: string
    url?: string
    newTab?: boolean
  }
  tag?: string
  listType?: string
}

export interface PayloadProduct {
  id: string
  title: string
  slug: string
  description?: string | RichTextNode[]
  shortDescription?: string
  price: number
  compareAtPrice?: number
  images: PayloadMedia[]
  featuredImage?: PayloadMedia
  isActive: boolean
  isFeatured?: boolean
  medusaProductId?: string
  medusaVariantId?: string
  category?: {
    id: string
    name: string
    slug: string
  }
  tags?: string[]
  seo?: {
    title?: string
    description?: string
    image?: PayloadMedia
  }
  createdAt: string
  updatedAt: string
}

export interface NavLink {
  id: string
  label: string
  url: string
  newTab?: boolean
  children?: NavLink[]
}

export interface PayloadNavigation {
  id: string
  links: NavLink[]
  ctaText?: string
  ctaUrl?: string
  logo?: PayloadMedia
}

export interface FooterColumn {
  id: string
  heading: string
  links: Array<{
    id: string
    label: string
    url: string
    newTab?: boolean
  }>
}

export interface SocialLink {
  id: string
  platform: 'twitter' | 'facebook' | 'instagram' | 'youtube' | 'tiktok'
  url: string
}

export interface PayloadFooter {
  id: string
  columns: FooterColumn[]
  socialLinks?: SocialLink[]
  copyrightText?: string
  bottomText?: string
  bottomLinks?: Array<{
    id: string
    label: string
    url: string
    newTab?: boolean
  }>
}

export interface HeroData {
  heading: string
  subheading?: string
  ctaText?: string
  ctaLink?: string
  backgroundImage?: PayloadMedia
}

export interface AboutSection {
  heading: string
  body: string | RichTextNode[]
  image?: PayloadMedia
}

export interface CTABanner {
  heading: string
  subheading?: string
  ctaText: string
  ctaLink: string
}

export interface PayloadHomePage {
  id: string
  hero: HeroData
  featuredProductsHeading?: string
  featuredProducts?: PayloadProduct[]
  aboutSection?: AboutSection
  ctaBanner?: CTABanner
  seo?: {
    title?: string
    description?: string
    image?: PayloadMedia
  }
}

export interface PayloadProductPageSettings {
  id: string
  relatedProductsHeading?: string
  addToCartText?: string
  viewCartText?: string
}

// =====================
// Medusa Types
// =====================

export interface MedusaMoneyAmount {
  id: string
  currency_code: string
  amount: number
  min_quantity?: number | null
  max_quantity?: number | null
}

export interface MedusaVariant {
  id: string
  title: string
  sku?: string
  barcode?: string
  ean?: string
  upc?: string
  inventory_quantity: number
  allow_backorder: boolean
  manage_inventory: boolean
  prices: MedusaMoneyAmount[]
  options?: Array<{
    id: string
    value: string
    option_id: string
  }>
  product_id: string
  created_at: string
  updated_at: string
}

export interface MedusaProduct {
  id: string
  title: string
  handle: string
  description?: string
  thumbnail?: string
  images: Array<{ id: string; url: string }>
  variants: MedusaVariant[]
  options: Array<{
    id: string
    title: string
    values: Array<{ id: string; value: string }>
  }>
  collection_id?: string
  type_id?: string
  tags?: Array<{ id: string; value: string }>
  status: 'draft' | 'published' | 'proposed' | 'rejected'
  created_at: string
  updated_at: string
}

export interface MedusaLineItem {
  id: string
  cart_id: string
  title: string
  description?: string
  thumbnail?: string
  unit_price: number
  quantity: number
  variant: MedusaVariant
  variant_id: string
  total: number
  subtotal: number
  tax_total: number
  original_total: number
  discount_total: number
  adjustments?: Array<{
    id: string
    description: string
    amount: number
  }>
}

export interface MedusaAddress {
  id?: string
  first_name?: string
  last_name?: string
  address_1?: string
  address_2?: string
  city?: string
  province?: string
  postal_code?: string
  country_code?: string
  phone?: string
  company?: string
}

export interface MedusaShippingMethod {
  id: string
  shipping_option_id: string
  price: number
  data: Record<string, unknown>
}

export interface MedusaShippingOption {
  id: string
  name: string
  price_type: string
  amount: number
  region_id: string
  is_return: boolean
  data: Record<string, unknown>
}

export interface MedusaCart {
  id: string
  email?: string
  billing_address?: MedusaAddress
  shipping_address?: MedusaAddress
  items: MedusaLineItem[]
  region_id: string
  discounts?: Array<{
    id: string
    code: string
    type: string
    amount: number
  }>
  gift_cards?: unknown[]
  customer_id?: string
  payment_session?: {
    id: string
    provider_id: string
    data: Record<string, unknown>
    status: string
    amount: number
  }
  payment_sessions?: Array<{
    id: string
    provider_id: string
    data: Record<string, unknown>
    status: string
    amount: number
  }>
  shipping_methods: MedusaShippingMethod[]
  type: string
  completed_at?: string
  subtotal: number
  discount_total: number
  shipping_total: number
  tax_total: number
  gift_card_total: number
  total: number
  created_at: string
  updated_at: string
}

export interface MedusaCustomer {
  id: string
  email: string
  first_name: string
  last_name: string
  billing_address?: MedusaAddress
  shipping_addresses?: MedusaAddress[]
  has_account: boolean
  created_at: string
  updated_at: string
}

export interface MedusaOrder {
  id: string
  status: 'pending' | 'completed' | 'archived' | 'canceled' | 'requires_action'
  fulfillment_status: string
  payment_status: string
  display_id: number
  cart_id: string
  customer_id: string
  email: string
  billing_address: MedusaAddress
  shipping_address: MedusaAddress
  region_id: string
  currency_code: string
  items: MedusaLineItem[]
  shipping_methods: MedusaShippingMethod[]
  total: number
  subtotal: number
  tax_total: number
  shipping_total: number
  discount_total: number
  created_at: string
  updated_at: string
}

// =====================
// Cart Context Types
// =====================

export interface CartContextType {
  cart: MedusaCart | null
  cartId: string | null
  isOpen: boolean
  itemCount: number
  loading: boolean
  initCart: () => Promise<void>
  addItem: (variantId: string, quantity: number) => Promise<void>
  removeItem: (lineItemId: string) => Promise<void>
  updateQuantity: (lineItemId: string, quantity: number) => Promise<void>
  openCart: () => void
  closeCart: () => void
  setCartRegion: (regionId: string) => Promise<void>
}

// =====================
// Utility Types
// =====================

export interface ApiResponse<T> {
  data: T | null
  error: string | null
}

export interface PaginatedResponse<T> {
  docs: T[]
  totalDocs: number
  limit: number
  totalPages: number
  page: number
  pagingCounter: number
  hasPrevPage: boolean
  hasNextPage: boolean
  prevPage: number | null
  nextPage: number | null
}
