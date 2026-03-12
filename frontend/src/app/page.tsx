import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getHomePage, getNavigation, getFooter, getProducts, getMediaUrl } from '@/lib/payload'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import HeroSection from '@/components/HeroSection'
import ProductCard from '@/components/ProductCard'
import RichText from '@/components/RichText'
import AnimatedSection from '@/components/AnimatedSection'

export async function generateMetadata(): Promise<Metadata> {
  const homepage = await getHomePage()

  const title = homepage?.seo?.title ?? 'Cards Against Humanity — A Party Game For Horrible People'
  const description =
    homepage?.seo?.description ??
    "Unlike most of the party games you've played before, Cards Against Humanity is as despicable and awkward as you and your friends."
  const ogImage = homepage?.seo?.image?.url
    ? getMediaUrl(homepage.seo.image.url)
    : undefined

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: ogImage ? [{ url: ogImage }] : [],
    },
    twitter: {
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
  }
}

export default async function HomePage() {
  const [homepage, navigation, footer, products] = await Promise.all([
    getHomePage(),
    getNavigation(),
    getFooter(),
    getProducts(20),
  ])

  const featuredProducts =
    homepage?.featuredProducts?.length
      ? homepage.featuredProducts.filter((p) => p.isActive)
      : products.filter((p) => p.isFeatured).slice(0, 8)

  const shopProducts = products.length ? products : []
  const aboutSection = homepage?.aboutSection
  const ctaBanner = homepage?.ctaBanner
  const shopHeading = homepage?.featuredProductsHeading ?? 'SHOP'
  const aboutImageUrl = aboutSection?.image?.url
    ? getMediaUrl(aboutSection.image.url)
    : null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Cards Against Humanity',
    url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
    description: homepage?.seo?.description ?? "A party game for horrible people.",
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar navigation={navigation} />

      <main>
        {/* Hero */}
        <HeroSection hero={homepage?.hero} />

        {/* Shop / Products Section */}
        <section id="shop" className="bg-black py-16 md:py-24 lg:py-32">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <AnimatedSection className="mb-12">
              <h2 className="font-cah font-black text-white uppercase tracking-widest text-4xl sm:text-5xl md:text-6xl">
                {shopHeading}
              </h2>
              <div className="w-16 h-px bg-white mt-6" />
            </AnimatedSection>

            {shopProducts.length === 0 ? (
              <AnimatedSection>
                <div className="border border-white/20 p-16 text-center">
                  <p className="font-cah text-white/50 uppercase tracking-wider">
                    Products coming soon. We&apos;re too busy being horrible.
                  </p>
                </div>
              </AnimatedSection>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {(featuredProducts.length > 0 ? featuredProducts : shopProducts).map(
                  (product, index) => (
                    <AnimatedSection key={product.id} delay={index * 0.05}>
                      <ProductCard product={product} />
                    </AnimatedSection>
                  )
                )}
              </div>
            )}

            {shopProducts.length > 8 && (
              <AnimatedSection className="mt-12 text-center">
                <Link href="/products" className="btn-cah-outline">
                  VIEW ALL PRODUCTS
                </Link>
              </AnimatedSection>
            )}
          </div>
        </section>

        {/* About Section */}
        {aboutSection && (
          <section id="about" className="bg-black border-t border-white/10 py-16 md:py-24 lg:py-32">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center">
                {/* Text */}
                <AnimatedSection>
                  <h2 className="font-cah font-black text-white uppercase tracking-tight text-4xl sm:text-5xl md:text-6xl leading-none mb-8">
                    {aboutSection.heading}
                  </h2>
                  <div className="border-l-2 border-white pl-6">
                    <RichText content={aboutSection.body} />
                  </div>
                </AnimatedSection>

                {/* Image */}
                {aboutImageUrl && (
                  <AnimatedSection delay={0.15} className="relative">
                    <div className="relative aspect-square md:aspect-auto md:h-96 border border-white/20">
                      <Image
                        src={aboutImageUrl}
                        alt={aboutSection.image?.alt ?? aboutSection.heading}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  </AnimatedSection>
                )}
              </div>
            </div>
          </section>
        )}

        {/* CTA Banner */}
        {ctaBanner && (
          <section className="bg-white py-16 md:py-24">
            <AnimatedSection className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h2 className="font-cah font-black text-black uppercase tracking-tight text-4xl sm:text-5xl md:text-6xl leading-none mb-6">
                {ctaBanner.heading}
              </h2>
              {ctaBanner.subheading && (
                <p className="font-cah text-black/70 text-lg mb-10 max-w-2xl mx-auto">
                  {ctaBanner.subheading}
                </p>
              )}
              <Link
                href={ctaBanner.ctaLink}
                className="inline-block bg-black text-white font-cah font-black uppercase tracking-widest text-sm px-10 py-5 hover:bg-black/90 transition-colors duration-200"
              >
                {ctaBanner.ctaText}
              </Link>
            </AnimatedSection>
          </section>
        )}

        {/* Default CTA if none from CMS */}
        {!ctaBanner && (
          <section className="bg-white py-16 md:py-24">
            <AnimatedSection className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h2 className="font-cah font-black text-black uppercase tracking-tight text-4xl sm:text-5xl md:text-6xl leading-none mb-6">
                BUY IT NOW
              </h2>
              <p className="font-cah text-black/70 text-lg mb-10 max-w-2xl mx-auto">
                The holiday expansion is here. Fill your loved ones with shame.
              </p>
              <Link
                href="/#shop"
                className="inline-block bg-black text-white font-cah font-black uppercase tracking-widest text-sm px-10 py-5 hover:bg-black/90 transition-colors duration-200"
              >
                SHOP NOW
              </Link>
            </AnimatedSection>
          </section>
        )}
      </main>

      <Footer footer={footer} />
    </>
  )
}
