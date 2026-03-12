'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Check, Loader2 } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import QuantitySelector from '@/components/QuantitySelector'

interface AddToCartButtonProps {
  variantId: string | null
  addToCartText?: string
  productTitle?: string
}

export default function AddToCartButton({
  variantId,
  addToCartText = 'ADD TO CART',
  productTitle,
}: AddToCartButtonProps) {
  const { addItem, openCart, loading } = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const handleAddToCart = async () => {
    if (!variantId) return
    await addItem(variantId, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2500)
  }

  if (!variantId) {
    return (
      <button
        disabled
        className="w-full btn-cah opacity-40 cursor-not-allowed flex items-center justify-center gap-2"
        aria-label="Out of stock"
      >
        OUT OF STOCK
      </button>
    )
  }

  return (
    <div className="space-y-4">
      {/* Quantity */}
      <div className="flex items-center gap-4">
        <span className="font-cah text-white/50 uppercase tracking-widest text-xs">QTY</span>
        <QuantitySelector
          quantity={qty}
          onIncrement={() => setQty((q) => Math.min(99, q + 1))}
          onDecrement={() => setQty((q) => Math.max(1, q - 1))}
          onChange={setQty}
          min={1}
          max={99}
        />
      </div>

      {/* Add to cart */}
      <motion.button
        onClick={handleAddToCart}
        disabled={loading || added}
        className={`w-full flex items-center justify-center gap-3 font-cah font-black uppercase tracking-widest text-sm px-8 py-4 transition-all duration-300 disabled:cursor-not-allowed
          ${added
            ? 'bg-white text-black'
            : 'bg-white text-black hover:bg-white/90 active:bg-white/80'
          }`}
        whileTap={{ scale: 0.98 }}
        aria-label={`Add ${productTitle ?? 'item'} to cart`}
      >
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.span
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <Loader2 size={16} className="animate-spin" />
              ADDING...
            </motion.span>
          ) : added ? (
            <motion.span
              key="added"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <Check size={16} />
              ADDED TO CART
            </motion.span>
          ) : (
            <motion.span
              key="default"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <ShoppingCart size={16} />
              {addToCartText}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* View cart link after adding */}
      <AnimatePresence>
        {added && (
          <motion.button
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onClick={openCart}
            className="w-full btn-cah-outline text-sm"
          >
            VIEW CART
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
