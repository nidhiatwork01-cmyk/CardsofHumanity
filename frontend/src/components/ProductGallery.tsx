'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { getMediaUrl } from '@/lib/payload'
import type { PayloadMedia } from '@/types'

interface ProductGalleryProps {
  images: PayloadMedia[]
  title: string
}

export default function ProductGallery({ images, title }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (images.length === 0) {
    return (
      <div className="aspect-square bg-gray-900 border border-white/20 flex items-center justify-center">
        <span className="font-cah font-black text-white/10 text-6xl uppercase select-none">
          CAH
        </span>
      </div>
    )
  }

  const activeImage = images[activeIndex]
  const activeImageUrl = activeImage?.url ? getMediaUrl(activeImage.url) : null

  return (
    <div className="space-y-4">
      {/* Main image */}
      <div className="relative aspect-square bg-gray-900 border border-white/20 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0"
          >
            {activeImageUrl ? (
              <Image
                src={activeImageUrl}
                alt={activeImage?.alt ?? title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="font-cah font-black text-white/10 text-6xl uppercase select-none">
                  CAH
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {images.map((img, index) => {
            const thumbUrl = img.sizes?.thumbnail?.url
              ? getMediaUrl(img.sizes.thumbnail.url)
              : img.url
                ? getMediaUrl(img.url)
                : null

            return (
              <button
                key={img.id}
                onClick={() => setActiveIndex(index)}
                className={`relative w-16 h-16 shrink-0 border overflow-hidden transition-colors duration-200 ${
                  activeIndex === index
                    ? 'border-white'
                    : 'border-white/20 hover:border-white/50'
                }`}
                aria-label={`View image ${index + 1}`}
              >
                {thumbUrl ? (
                  <Image
                    src={thumbUrl}
                    alt={img.alt ?? `${title} - image ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-900" />
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
