'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ShoppingBag } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/lib/medusa'
import { getMediaUrl } from '@/lib/payload'
import QuantitySelector from './QuantitySelector'

export default function CartDrawer() {
  const { cart, isOpen, closeCart, removeItem, updateQuantity, loading } = useCart()

  const items = cart?.items ?? []
  const subtotal = cart?.subtotal ?? 0
  const currencyCode = 'usd'

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-black/70"
            onClick={closeCart}
          />

          {/* Drawer */}
          <motion.div
            key="cart-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-black border-l border-white/20 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/20 shrink-0">
              <div className="flex items-center gap-3">
                <ShoppingBag size={20} className="text-white" />
                <h2 className="font-cah font-black text-white uppercase tracking-widest text-sm">
                  YOUR CART
                </h2>
              </div>
              <button
                onClick={closeCart}
                className="text-white hover:text-white/60 transition-colors"
                aria-label="Close cart"
              >
                <X size={22} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-6 p-6 text-center">
                  <ShoppingBag size={48} className="text-white/20" />
                  <div>
                    <p className="font-cah font-black text-white uppercase tracking-wider text-lg mb-2">
                      YOUR CART IS EMPTY
                    </p>
                    <p className="font-cah text-white/50 text-sm">
                      Fill it with horrible things.
                    </p>
                  </div>
                  <Link
                    href="/#shop"
                    onClick={closeCart}
                    className="inline-block border border-white text-white font-cah font-black uppercase tracking-widest text-xs px-6 py-3 hover:bg-white hover:text-black transition-colors duration-200"
                  >
                    SHOP NOW
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-white/10">
                  {items.map((item) => {
                    const thumbnail = item.thumbnail
                      ? getMediaUrl(item.thumbnail)
                      : null

                    return (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-6 py-5"
                      >
                        <div className="flex gap-4">
                          {/* Image */}
                          <div className="relative w-20 h-20 border border-white/20 bg-gray-900 shrink-0">
                            {thumbnail ? (
                              <Image
                                src={thumbnail}
                                alt={item.title}
                                fill
                                className="object-cover"
                                sizes="80px"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ShoppingBag size={24} className="text-white/20" />
                              </div>
                            )}
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h3 className="font-cah font-bold text-white text-sm uppercase tracking-wide leading-tight">
                                {item.title}
                              </h3>
                              <button
                                onClick={() => removeItem(item.id)}
                                disabled={loading}
                                className="text-white/40 hover:text-white transition-colors shrink-0 disabled:opacity-50"
                                aria-label={`Remove ${item.title}`}
                              >
                                <X size={14} />
                              </button>
                            </div>

                            {item.description && (
                              <p className="font-cah text-white/50 text-xs mb-3 truncate">
                                {item.description}
                              </p>
                            )}

                            <div className="flex items-center justify-between mt-3">
                              <QuantitySelector
                                quantity={item.quantity}
                                onIncrement={() => updateQuantity(item.id, item.quantity + 1)}
                                onDecrement={() => updateQuantity(item.id, item.quantity - 1)}
                                onChange={(val) => updateQuantity(item.id, val)}
                                min={0}
                                size="sm"
                                disabled={loading}
                              />
                              <span className="font-cah font-bold text-white text-sm">
                                {formatPrice(item.unit_price * item.quantity, currencyCode)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    )
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-white/20 px-6 py-6 space-y-4 shrink-0">
                {/* Subtotal */}
                <div className="flex items-center justify-between">
                  <span className="font-cah text-white/70 uppercase tracking-wider text-sm">
                    SUBTOTAL
                  </span>
                  <span className="font-cah font-bold text-white text-lg">
                    {formatPrice(subtotal, currencyCode)}
                  </span>
                </div>

                <p className="font-cah text-white/40 text-xs">
                  Shipping and taxes calculated at checkout.
                </p>

                {/* CTA Buttons */}
                <div className="space-y-3">
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="block w-full bg-white text-black text-center font-cah font-black uppercase tracking-widest text-sm px-6 py-4 hover:bg-white/90 transition-colors duration-200"
                  >
                    CHECKOUT
                  </Link>
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="block w-full border border-white text-white text-center font-cah font-bold uppercase tracking-widest text-sm px-6 py-3 hover:bg-white hover:text-black transition-colors duration-200"
                  >
                    VIEW CART
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
