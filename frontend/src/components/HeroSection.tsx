'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { getMediaUrl } from '@/lib/payload'
import type { HeroData } from '@/types'

interface HeroSectionProps {
  hero?: HeroData | null
}

const defaultHero: HeroData = {
  heading: 'A PARTY GAME FOR HORRIBLE PEOPLE',
  subheading:
    'Unlike most of the party games you\'ve played before, Cards Against Humanity is as despicable and awkward as you and your friends.',
  ctaText: 'SHOP NOW',
  ctaLink: '/#shop',
}

export default function HeroSection({ hero }: HeroSectionProps) {
  const data = hero ?? defaultHero
  const bgImageUrl = data.backgroundImage?.url
    ? getMediaUrl(data.backgroundImage.url)
    : null

  return (
    <section className="relative min-h-screen flex items-center bg-black overflow-hidden">
      {/* Background image */}
      {bgImageUrl && (
        <div className="absolute inset-0">
          <Image
            src={bgImageUrl}
            alt="Hero background"
            fill
            className="object-cover opacity-30"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80" />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-32 md:py-40 w-full">
        <div className="max-w-4xl">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="font-cah font-black text-white uppercase leading-none tracking-tight text-5xl sm:text-7xl md:text-8xl lg:text-9xl mb-8"
          >
            {data.heading}
          </motion.h1>

          {data.subheading && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="font-cah text-white/70 text-lg sm:text-xl md:text-2xl max-w-2xl mb-12 leading-relaxed"
            >
              {data.subheading}
            </motion.p>
          )}

          {data.ctaText && data.ctaLink && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <Link
                href={data.ctaLink}
                className="inline-block bg-white text-black font-cah font-black uppercase tracking-widest text-sm px-10 py-5 hover:bg-white/90 transition-colors duration-200"
              >
                {data.ctaText}
              </Link>
            </motion.div>
          )}
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-px h-10 bg-white/30"
        />
      </motion.div>
    </section>
  )
}
