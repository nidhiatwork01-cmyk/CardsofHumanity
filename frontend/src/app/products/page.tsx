import type { Metadata } from 'next'
import Link from 'next/link'
import { getFooter, getNavigation, getProducts } from '@/lib/payload'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ProductCard from '@/components/ProductCard'
import AnimatedSection from '@/components/AnimatedSection'

export const metadata: Metadata = {
  title: 'Shop Products',
  description: 'Browse all Cards Against Humanity products and expansions.',
}

export default async function ProductsPage() {
  const [navigation, footer, products] = await Promise.all([
    getNavigation(),
    getFooter(),
    getProducts(100),
  ])

  return (
    <>
      <Navbar navigation={navigation} />

      <main className="pt-20 bg-black min-h-screen">
        <section className="py-16 md:py-24">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <AnimatedSection className="mb-12">
              <h1 className="font-cah font-black text-white uppercase tracking-widest text-4xl sm:text-5xl md:text-6xl">
                ALL PRODUCTS
              </h1>
              <div className="w-16 h-px bg-white mt-6" />
            </AnimatedSection>

            {products.length === 0 ? (
              <AnimatedSection>
                <div className="border border-white/20 p-16 text-center">
                  <p className="font-cah text-white/60 uppercase tracking-wider">
                    No products found yet. Start with the seed script or create products in CMS.
                  </p>
                </div>
              </AnimatedSection>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {products.map((product, index) => (
                  <AnimatedSection key={product.id} delay={index * 0.03}>
                    <ProductCard product={product} />
                  </AnimatedSection>
                ))}
              </div>
            )}

            <AnimatedSection className="mt-12 text-center">
              <Link href="/#shop" className="btn-cah-outline">
                BACK TO HOMEPAGE
              </Link>
            </AnimatedSection>
          </div>
        </section>
      </main>

      <Footer footer={footer} />
    </>
  )
}
