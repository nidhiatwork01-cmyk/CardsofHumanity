'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  createCart,
  getCart,
  addToCart,
  removeFromCart,
  updateCartItem,
  setCartRegion as setCartRegionApi,
} from '@/lib/medusa'
import type { CartContextType, MedusaCart } from '@/types'

const CartContext = createContext<CartContextType | undefined>(undefined)

const CART_ID_KEY = 'cah_cart_id'

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<MedusaCart | null>(null)
  const [cartId, setCartId] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const itemCount = useMemo(
    () => (cart?.items ?? []).reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  )

  const persistCartId = useCallback((id: string | null) => {
    if (typeof window === 'undefined') return
    if (id) {
      localStorage.setItem(CART_ID_KEY, id)
    } else {
      localStorage.removeItem(CART_ID_KEY)
    }
  }, [])

  const initCart = useCallback(async () => {
    setLoading(true)
    try {
      if (typeof window === 'undefined') return

      const storedId = localStorage.getItem(CART_ID_KEY)

      if (storedId) {
        const existingCart = await getCart(storedId)
        if (existingCart && !existingCart.completed_at) {
          setCart(existingCart)
          setCartId(storedId)
          setLoading(false)
          return
        }
      }

      // Create a new cart
      const newCart = await createCart()
      if (newCart) {
        setCart(newCart)
        setCartId(newCart.id)
        persistCartId(newCart.id)
      }
    } catch (error) {
      console.error('Failed to initialize cart:', error)
    } finally {
      setLoading(false)
    }
  }, [persistCartId])

  useEffect(() => {
    initCart()
  }, [initCart])

  const addItem = useCallback(
    async (variantId: string, quantity: number) => {
      setLoading(true)
      try {
        let activeCartId = cartId

        if (!activeCartId) {
          const newCart = await createCart()
          if (!newCart) {
            return
          }

          activeCartId = newCart.id
          setCart(newCart)
          setCartId(newCart.id)
          persistCartId(newCart.id)
        }

        const updatedCart = await addToCart(activeCartId, variantId, quantity)
        if (updatedCart) {
          setCart(updatedCart)
        }
      } catch (error) {
        console.error('Failed to add item to cart:', error)
      } finally {
        setLoading(false)
      }
    },
    [cartId, persistCartId]
  )

  const removeItem = useCallback(
    async (lineItemId: string) => {
      if (!cartId) return
      setLoading(true)
      try {
        const updatedCart = await removeFromCart(cartId, lineItemId)
        if (updatedCart) {
          setCart(updatedCart)
        }
      } catch (error) {
        console.error('Failed to remove item from cart:', error)
      } finally {
        setLoading(false)
      }
    },
    [cartId]
  )

  const updateQuantity = useCallback(
    async (lineItemId: string, quantity: number) => {
      if (!cartId) return
      setLoading(true)
      try {
        if (quantity <= 0) {
          await removeItem(lineItemId)
          return
        }
        const updatedCart = await updateCartItem(cartId, lineItemId, quantity)
        if (updatedCart) {
          setCart(updatedCart)
        }
      } catch (error) {
        console.error('Failed to update cart item:', error)
      } finally {
        setLoading(false)
      }
    },
    [cartId, removeItem]
  )

  const openCart = useCallback(() => {
    setIsOpen(true)
  }, [])

  const closeCart = useCallback(() => {
    setIsOpen(false)
  }, [])

  const setCartRegion = useCallback(
    async (regionId: string) => {
      if (!cartId) return
      setLoading(true)
      try {
        const updatedCart = await setCartRegionApi(cartId, regionId)
        if (updatedCart) {
          setCart(updatedCart)
        }
      } catch (error) {
        console.error('Failed to set cart region:', error)
      } finally {
        setLoading(false)
      }
    },
    [cartId]
  )

  const value: CartContextType = useMemo(
    () => ({
      cart,
      cartId,
      isOpen,
      itemCount,
      loading,
      initCart,
      addItem,
      removeItem,
      updateQuantity,
      openCart,
      closeCart,
      setCartRegion,
    }),
    [
      cart,
      cartId,
      isOpen,
      itemCount,
      loading,
      initCart,
      addItem,
      removeItem,
      updateQuantity,
      openCart,
      closeCart,
      setCartRegion,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextType {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export default CartContext
