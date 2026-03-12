import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import {
  getProductBySlug,
  getAllProductSlugs,
  getNavigation,
  getFooter,
  getProductPageSettings,
  getMediaUrl,
} from '@/lib/payload'
import { getMedusaProductByHandle } from '@/lib/medusa'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import RichText from '@/components/RichText'
import ProductCard from '@/components/ProductCard'
import ProductGallery from '@/components/ProductGallery'
import AddToCartButton from '@/components/AddToCartButton'
import AnimatedSection from '@/components/AnimatedSection'
import { getProducts } from '@/lib/payload'

interface ProductPageProps {
  params: { slug: string }
}

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const product = await getProductBySlug(params.slug)
  if (!product) {
    return { title: 'Product Not Found' }
  }

  const title = product.seo?.title ?? `${product.title} | Cards Against Humanity`
  const description =
    product.seo?.description ??
    product.shortDescription ??
    `Buy ${product.title} from Cards Against Humanity.`
  const ogImage = product.seo?.image?.url
    ? getMediaUrl(product.seo.image.url)
    : product.featuredImage?.url
      ? getMediaUrl(product.featuredImage.url)
      : undefined

  const priceDisplay = product.price
    ? product.price.toFixed(2)
    : undefined

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description,
    image: ogImage,
    offers: priceDisplay
      ? {
          '@type': 'Offer',
          price: priceDisplay,
          priceCurrency: 'USD',
          availability: product.isActive
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        }
      : undefined,
  }

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: ogImage ? [{ url: ogImage }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
    other: {
      'product:price:amount': priceDisplay ?? '',
      'product:price:currency': 'USD',
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const [product, navigation, footer, pageSettings, allProducts] = await Promise.all([
    getProductBySlug(params.slug),
    getNavigation(),
    getFooter(),
    getProductPageSettings(),
    getProducts(12),
  ])

  if (!product) {
    notFound()
  }

  // Fetch corresponding Medusa product if medusaProductId exists
  const medusaProduct = product.medusaProductId
    ? await getMedusaProductByHandle(product.slug)
    : null

  const variantId =
    product.medusaVariantId ??
    medusaProduct?.variants?.[0]?.id ??
    null

  const images = product.images?.length
    ? product.images
    : product.featuredImage
      ? [product.featuredImage]
      : []

  const priceDisplay = product.price
    ? `$${product.price.toFixed(2)}`
    : null

  const comparePriceDisplay = product.compareAtPrice
    ? `$${product.compareAtPrice.toFixed(2)}`
    : null

  // Related products: same category, excluding current
  const relatedProducts = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (product.category ? p.category?.id === product.category?.id : p.isFeatured)
    )
    .slice(0, 4)

  const addToCartText = pageSettings?.addToCartText ?? 'ADD TO CART'
  const relatedHeading = pageSettings?.relatedProductsHeading ?? 'YOU MAY ALSO LIKE'

  return (
    <>
      <Navbar navigation={navigation} />

      <main className="pt-20">
        {/* Product Detail */}
        <section className="bg-black py-12 md:py-16 lg:py-20">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-10 md:gap-16 lg:gap-24">
              {/* Gallery */}
              <AnimatedSection>
                <ProductGallery images={images} title={product.title} />
              </AnimatedSection>

              {/* Product Info */}
              <AnimatedSection delay={0.1} className="flex flex-col">
                {/* Category */}
                {product.category && (
                  <p className="font-cah text-white/50 uppercase tracking-widest text-xs mb-4">
                    {product.category.name}
                  </p>
                )}

                {/* Title */}
                <h1 className="font-cah font-black text-white uppercase tracking-tight leading-none text-4xl sm:text-5xl md:text-4xl lg:text-5xl mb-6">
                  {product.title}
                </h1>

                {/* Price */}
                <div className="flex items-center gap-4 mb-6">
                  {priceDisplay && (
                    <span className="font-cah font-black text-white text-3xl">
                      {priceDisplay}
                    </span>
                  )}
                  {comparePriceDisplay && (
                    <span className="font-cah text-white/40 text-xl line-through">
                      {comparePriceDisplay}
                    </span>
                  )}
                </div>

                {/* Short description */}
                {product.shortDescription && (
                  <p className="font-cah text-white/70 text-base leading-relaxed mb-8">
                    {product.shortDescription}
                  </p>
                )}

                {/* Divider */}
                <div className="border-t border-white/20 mb-8" />

                {/* Add to Cart */}
                <AddToCartButton
                  variantId={variantId}
                  addToCartText={addToCartText}
                  productTitle={product.title}
                />

                {/* Divider */}
                <div className="border-t border-white/20 mt-8 mb-8" />

                {/* Rich text description */}
                {product.description && (
                  <div className="prose-cah">
                    <h2 className="font-cah font-black text-white uppercase tracking-wider text-xs mb-4">
                      DETAILS
                    </h2>
                    <RichText content={product.description} />
                  </div>
                )}

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="mt-8 pt-8 border-t border-white/20">
                    <div className="flex flex-wrap gap-2">
                      {product.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-cah text-white/50 text-xs uppercase tracking-wider border border-white/20 px-3 py-1"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </AnimatedSection>
            </div>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="bg-black border-t border-white/10 py-16 md:py-24">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
              <AnimatedSection className="mb-12">
                <h2 className="font-cah font-black text-white uppercase tracking-widest text-3xl sm:text-4xl">
                  {relatedHeading}
                </h2>
                <div className="w-12 h-px bg-white mt-4" />
              </AnimatedSection>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {relatedProducts.map((p, index) => (
                  <AnimatedSection key={p.id} delay={index * 0.05}>
                    <ProductCard product={p} />
                  </AnimatedSection>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer footer={footer} />
    </>
  )
}
