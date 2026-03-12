import React from 'react'
import Link from 'next/link'
import { Twitter, Facebook, Instagram, Youtube } from 'lucide-react'
import type { PayloadFooter, SocialLink } from '@/types'

interface FooterProps {
  footer?: PayloadFooter | null
}

const defaultColumns = [
  {
    id: '1',
    heading: 'EXPLORE',
    links: [
      { id: '1', label: 'Home', url: '/' },
      { id: '2', label: 'About', url: '/#about' },
      { id: '3', label: 'Shop', url: '/#shop' },
    ],
  },
  {
    id: '2',
    heading: 'SHOP',
    links: [
      { id: '1', label: 'Products', url: '/products' },
      { id: '2', label: 'Cart', url: '/cart' },
      { id: '3', label: 'Checkout', url: '/checkout' },
    ],
  },
  {
    id: '3',
    heading: 'ACCOUNT',
    links: [
      { id: '1', label: 'Sign In', url: '/account' },
      { id: '2', label: 'Profile', url: '/account/profile' },
      { id: '3', label: 'Orders', url: '/account/profile' },
    ],
  },
  {
    id: '4',
    heading: 'QUICK LINKS',
    links: [
      { id: '1', label: 'Featured Products', url: '/#shop' },
      { id: '2', label: 'Top of Page', url: '/' },
      { id: '3', label: 'Start Checkout', url: '/checkout' },
    ],
  },
]

function SocialIcon({ platform }: { platform: SocialLink['platform'] }) {
  const props = { size: 18, strokeWidth: 2 }
  switch (platform) {
    case 'twitter':
      return <Twitter {...props} />
    case 'facebook':
      return <Facebook {...props} />
    case 'instagram':
      return <Instagram {...props} />
    case 'youtube':
      return <Youtube {...props} />
    default:
      return null
  }
}

export default function Footer({ footer }: FooterProps) {
  const columns = footer?.columns?.length ? footer.columns : defaultColumns
  const copyright = footer?.copyrightText ?? `© ${new Date().getFullYear()} Cards Against Humanity, LLC. All rights reserved.`
  const bottomText = footer?.bottomText
  const socialLinks = footer?.socialLinks ?? []
  const bottomLinks = footer?.bottomLinks ?? [
    { id: '1', label: 'Home', url: '/' },
    { id: '2', label: 'Shop', url: '/#shop' },
  ]

  return (
    <footer className="bg-black border-t border-white/20">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Top section */}
        <div className="mb-16">
          <p className="font-cah font-black text-white uppercase tracking-widest text-xl">
            CARDS AGAINST HUMANITY
          </p>
          <p className="font-cah text-white/50 text-sm mt-2 max-w-sm">
            A party game for horrible people. You know who you are.
          </p>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {columns.map((column) => (
            <div key={column.id}>
              <h3 className="font-cah font-black text-white uppercase tracking-widest text-xs mb-4">
                {column.heading}
              </h3>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.id}>
                    <Link
                      href={link.url}
                      target={'newTab' in link && link.newTab ? '_blank' : undefined}
                      rel={'newTab' in link && link.newTab ? 'noopener noreferrer' : undefined}
                      className="font-cah text-white/60 hover:text-white transition-colors duration-200 text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-white/20 pt-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Copyright */}
            <p className="font-cah text-white/40 text-xs">
              {copyright}
            </p>

            <div className="flex items-center gap-6">
              {/* Bottom links */}
              <div className="flex items-center gap-4">
                {bottomLinks.map((link) => (
                  <Link
                    key={link.id}
                    href={link.url}
                    target={link.newTab ? '_blank' : undefined}
                    rel={link.newTab ? 'noopener noreferrer' : undefined}
                    className="font-cah text-white/40 hover:text-white transition-colors duration-200 text-xs"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              {/* Social links */}
              {socialLinks.length > 0 && (
                <div className="flex items-center gap-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/40 hover:text-white transition-colors duration-200"
                      aria-label={social.platform}
                    >
                      <SocialIcon platform={social.platform} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {bottomText && (
            <p className="font-cah text-white/35 text-xs mt-4 max-w-3xl">
              {bottomText}
            </p>
          )}
        </div>
      </div>
    </footer>
  )
}
