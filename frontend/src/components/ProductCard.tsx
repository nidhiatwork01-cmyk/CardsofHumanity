'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import type { PayloadProduct } from '@/types'
import { getMediaUrl } from '@/lib/payload'

interface ProductCardProps {
  product: PayloadProduct
}

export default function ProductCard({ product }: ProductCardProps) {
  const image = product.featuredImage ?? product.images?.[0]
  const imageUrl = image?.url ? getMediaUrl(image.url) : null
  const imageAlt = image?.alt ?? product.title

  const priceDisplay = product.price
    ? `$${product.price.toFixed(2)}`
    : null

  const comparePriceDisplay = product.compareAtPrice
    ? `$${product.compareAtPrice.toFixed(2)}`
    : null

  return (
    <Link href={`/products/${product.slug}`} className="block group">
      <motion.article
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="border border-white/20 group-hover:border-white transition-colors duration-300 flex flex-col h-full"
      >
        {/* Image */}
        <div className="relative aspect-square bg-gray-900 overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt ?? product.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="font-cah font-black text-white/10 text-6xl text-center px-4 select-none leading-none uppercase">
                CAH
              </span>
            </div>
          )}

          {/* Featured badge */}
          {product.isFeatured && (
            <div className="absolute top-3 left-3 bg-white text-black font-cah font-black text-xs uppercase tracking-wider px-2 py-1">
              FEATURED
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4 flex flex-col gap-2 flex-1">
          <h3 className="font-cah font-black text-white uppercase tracking-wide text-sm leading-tight group-hover:text-white/80 transition-colors duration-200 flex-1">
            {product.title}
          </h3>

          {product.shortDescription && (
            <p className="font-cah text-white/50 text-xs line-clamp-2">
              {product.shortDescription}
            </p>
          )}

          {priceDisplay && (
            <div className="flex items-center gap-2 mt-auto pt-2">
              <span className="font-cah font-bold text-white text-sm">
                {priceDisplay}
              </span>
              {comparePriceDisplay && (
                <span className="font-cah text-white/40 text-xs line-through">
                  {comparePriceDisplay}
                </span>
              )}
            </div>
          )}
        </div>
      </motion.article>
    </Link>
  )
}
