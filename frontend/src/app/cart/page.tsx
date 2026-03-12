'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { getMediaUrl } from '@/lib/payload'

export default function CartPage() {
  const { cart, removeItem, updateQuantity, loading } = useCart()
  const router = useRouter()
  const items = cart?.items ?? []

  const subtotal = cart?.subtotal ?? 0
  const total = cart?.total ?? subtotal
  const tax = cart?.tax_total ?? 0
  const currency = 'usd'

  const formatCurrency = (amount: number, curr = currency) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr.toUpperCase(),
    }).format(amount / 100)

  return (
    <div className="min-h-screen bg-black pt-20">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-cah font-black text-white uppercase tracking-widest text-4xl sm:text-5xl md:text-6xl mb-12"
        >
          YOUR CART
        </motion.h1>

        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <ShoppingBag size={64} className="text-white/20 mb-6" />
            <p className="font-cah text-white/50 uppercase tracking-widest text-xl mb-8">
              YOUR CART IS EMPTY
            </p>
            <p className="font-cah text-white/30 mb-10 max-w-sm">
              Go buy something. You came all the way here.
            </p>
            <Link href="/#shop" className="btn-cah">
              SHOP NOW
            </Link>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Items */}
            <div className="lg:col-span-2">
              <div className="border-t border-white/20">
                <AnimatePresence>
                  {items.map((item) => {
                    const imgUrl = item.thumbnail
                      ? item.thumbnail.startsWith('http')
                        ? item.thumbnail
                        : getMediaUrl(item.thumbnail)
                      : null

                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20, height: 0 }}
                        className="flex gap-6 py-6 border-b border-white/20"
                      >
                        {/* Image */}
                        <div className="relative w-20 h-20 sm:w-28 sm:h-28 bg-white/5 shrink-0 border border-white/10">
                          {imgUrl ? (
                            <Image
                              src={imgUrl}
                              alt={item.title}
                              fill
                              className="object-cover"
                              sizes="112px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ShoppingBag size={24} className="text-white/20" />
                            </div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-cah font-black text-white uppercase tracking-wide text-base sm:text-lg line-clamp-2">
                            {item.title}
                          </h3>
                          {item.variant?.title && item.variant.title !== 'Default' && (
                            <p className="font-cah text-white/40 text-sm mt-1">
                              {item.variant.title}
                            </p>
                          )}
                          <p className="font-cah text-white font-bold mt-2">
                            {formatCurrency(item.unit_price, currency)}
                          </p>

                          {/* Quantity + Remove */}
                          <div className="flex items-center gap-4 mt-4">
                            <div className="flex items-center border border-white/30">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                disabled={loading || item.quantity <= 1}
                                className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/10 transition-colors disabled:opacity-30"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="w-10 text-center font-cah font-bold text-white text-sm">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                disabled={loading}
                                className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/10 transition-colors disabled:opacity-30"
                                aria-label="Increase quantity"
                              >
                                <Plus size={14} />
                              </button>
                            </div>

                            <button
                              onClick={() => removeItem(item.id)}
                              disabled={loading}
                              className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-sm font-cah uppercase tracking-wider"
                            >
                              <X size={14} />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>

                        {/* Line total */}
                        <div className="shrink-0 text-right">
                          <p className="font-cah font-black text-white">
                            {formatCurrency(item.subtotal ?? item.unit_price * item.quantity, currency)}
                          </p>
                        </div>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="border border-white/20 p-6 sticky top-24"
              >
                <h2 className="font-cah font-black text-white uppercase tracking-widest text-xl mb-6 pb-4 border-b border-white/20">
                  ORDER SUMMARY
                </h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between font-cah text-white/70 text-sm">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal, currency)}</span>
                  </div>
                  {tax > 0 && (
                    <div className="flex justify-between font-cah text-white/70 text-sm">
                      <span>Tax</span>
                      <span>{formatCurrency(tax, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-cah text-white font-black text-base pt-3 border-t border-white/20">
                    <span>TOTAL</span>
                    <span>{formatCurrency(total, currency)}</span>
                  </div>
                </div>

                <button
                  onClick={() => router.push('/checkout')}
                  className="btn-cah w-full mb-3"
                  disabled={loading || items.length === 0}
                >
                  PROCEED TO CHECKOUT
                </button>

                <Link
                  href="/#shop"
                  className="block text-center font-cah text-white/50 text-sm uppercase tracking-wider hover:text-white transition-colors mt-3"
                >
                  Continue Shopping
                </Link>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
