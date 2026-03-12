'use client'

import React from 'react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Menu, X } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import type { PayloadNavigation } from '@/types'
import { clsx } from 'clsx'

interface NavbarProps {
  navigation?: PayloadNavigation | null
}

export default function Navbar({ navigation }: NavbarProps) {
  const { itemCount, openCart } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const defaultLinks = [
    { id: '1', label: 'ABOUT', url: '/#about', newTab: false },
    { id: '2', label: 'ACCOUNT', url: '/account', newTab: false },
    { id: '3', label: 'SHOP', url: '/#shop', newTab: false },
    { id: '4', label: 'CART', url: '/cart', newTab: false },
  ]

  const links = navigation?.links?.length ? navigation.links : defaultLinks

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  return (
    <>
      <header
        className={clsx(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled ? 'bg-black border-b border-white/20' : 'bg-black'
        )}
      >
        <nav className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link
              href="/"
              className="font-cah font-black text-white uppercase tracking-widest text-sm sm:text-base hover:text-white/80 transition-colors duration-200 shrink-0"
            >
              CARDS AGAINST HUMANITY
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {links.map((link) => (
                <Link
                  key={link.id}
                  href={link.url}
                  target={link.newTab ? '_blank' : undefined}
                  rel={link.newTab ? 'noopener noreferrer' : undefined}
                  className="relative font-cah font-bold text-white uppercase tracking-wider text-sm group"
                >
                  <span>{link.label}</span>
                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
            </div>

            {/* Right side: Cart + Hamburger */}
            <div className="flex items-center gap-4">
              {/* Cart button */}
              <button
                onClick={openCart}
                className="relative flex items-center justify-center w-10 h-10 text-white hover:text-white/70 transition-colors duration-200"
                aria-label={`Shopping cart, ${itemCount} items`}
              >
                <ShoppingCart size={22} strokeWidth={2} />
                {itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -top-1 -right-1 bg-white text-black text-xs font-black rounded-full w-5 h-5 flex items-center justify-center leading-none"
                  >
                    {itemCount > 99 ? '99+' : itemCount}
                  </motion.span>
                )}
              </button>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(true)}
                className="md:hidden flex items-center justify-center w-10 h-10 text-white hover:text-white/70 transition-colors duration-200"
                aria-label="Open navigation menu"
              >
                <Menu size={22} strokeWidth={2} />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black/80"
              onClick={() => setMobileOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              key="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-72 bg-black border-l border-white/20 flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-white/20">
                <span className="font-cah font-black text-white uppercase tracking-widest text-sm">
                  MENU
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="text-white hover:text-white/70 transition-colors"
                  aria-label="Close navigation menu"
                >
                  <X size={22} />
                </button>
              </div>

              <nav className="flex flex-col p-6 gap-6 flex-1">
                {links.map((link, index) => (
                  <motion.div
                    key={link.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 + 0.1 }}
                  >
                    <Link
                      href={link.url}
                      target={link.newTab ? '_blank' : undefined}
                      rel={link.newTab ? 'noopener noreferrer' : undefined}
                      onClick={() => setMobileOpen(false)}
                      className="font-cah font-black text-white uppercase tracking-widest text-xl hover:text-white/70 transition-colors duration-200 block"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="p-6 border-t border-white/20">
                <button
                  onClick={() => {
                    setMobileOpen(false)
                    openCart()
                  }}
                  className="w-full flex items-center justify-between font-cah font-bold text-white uppercase tracking-wider text-sm"
                >
                  <span>CART</span>
                  <div className="flex items-center gap-2">
                    {itemCount > 0 && (
                      <span className="bg-white text-black text-xs font-black rounded-full w-5 h-5 flex items-center justify-center">
                        {itemCount}
                      </span>
                    )}
                    <ShoppingCart size={18} />
                  </div>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
