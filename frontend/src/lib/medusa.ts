import Medusa from '@medusajs/medusa-js'
import type { MedusaProduct, MedusaCart } from '@/types'

export const medusaClient = new Medusa({
  baseUrl: process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 'http://localhost:9000',
  maxRetries: 3,
})
const seenMedusaErrors = new Set<string>()
const MEDUSA_BACKOFF_MS = 15_000
const MEDUSA_REQUEST_TIMEOUT_MS = 5_000
let medusaDownUntil = 0

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Request timed out after ${timeoutMs}ms`))
    }, timeoutMs)

    promise
      .then((value) => {
        clearTimeout(timer)
        resolve(value)
      })
      .catch((error) => {
        clearTimeout(timer)
        reject(error)
      })
  })
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message?.trim()) return error.message
  if (error && typeof error === 'object' && 'code' in error && typeof (error as any).code === 'string') {
    return (error as any).code
  }
  if (typeof error === 'string') return error
  return 'Unknown error'
}

function logMedusaErrorOnce(key: string, message: string): void {
  if (seenMedusaErrors.has(key)) return
  seenMedusaErrors.add(key)
  console.error(message)
}

export async function getMedusaProduct(id: string): Promise<MedusaProduct | null> {
  if (Date.now() < medusaDownUntil) return null
  try {
    const { product } = await withTimeout<{ product: MedusaProduct }>(
      medusaClient.products.retrieve(id),
      MEDUSA_REQUEST_TIMEOUT_MS
    )
    return product as unknown as MedusaProduct
  } catch (error) {
    medusaDownUntil = Date.now() + MEDUSA_BACKOFF_MS
    logMedusaErrorOnce(`product:${id}`, `Error fetching Medusa product: ${getErrorMessage(error)}`)
    return null
  }
}

export async function getMedusaProductByHandle(handle: string): Promise<MedusaProduct | null> {
  if (Date.now() < medusaDownUntil) return null
  try {
    const { products } = await withTimeout<{ products: MedusaProduct[] }>(
      medusaClient.products.list({ handle }),
      MEDUSA_REQUEST_TIMEOUT_MS
    )
    return (products?.[0] as unknown as MedusaProduct) ?? null
  } catch (error) {
    medusaDownUntil = Date.now() + MEDUSA_BACKOFF_MS
    logMedusaErrorOnce(`product-handle:${handle}`, `Error fetching Medusa product by handle: ${getErrorMessage(error)}`)
    return null
  }
}

export async function getMedusaProducts(limit: number = 20): Promise<MedusaProduct[]> {
  if (Date.now() < medusaDownUntil) return []
  try {
    const { products } = await withTimeout<{ products: MedusaProduct[] }>(
      medusaClient.products.list({ limit }),
      MEDUSA_REQUEST_TIMEOUT_MS
    )
    return (products as unknown as MedusaProduct[]) ?? []
  } catch (error) {
    medusaDownUntil = Date.now() + MEDUSA_BACKOFF_MS
    logMedusaErrorOnce(`products:${limit}`, `Error fetching Medusa products: ${getErrorMessage(error)}`)
    return []
  }
}

export async function createCart(): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.create()
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error creating cart:', error)
    return null
  }
}

export async function getCart(cartId: string): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.retrieve(cartId)
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error fetching cart:', error)
    return null
  }
}

export async function addToCart(
  cartId: string,
  variantId: string,
  quantity: number
): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.lineItems.create(cartId, {
      variant_id: variantId,
      quantity,
    })
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error adding to cart:', error)
    return null
  }
}

export async function removeFromCart(
  cartId: string,
  lineItemId: string
): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.lineItems.delete(cartId, lineItemId)
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error removing from cart:', error)
    return null
  }
}

export async function updateCartItem(
  cartId: string,
  lineItemId: string,
  quantity: number
): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.lineItems.update(cartId, lineItemId, { quantity })
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error updating cart item:', error)
    return null
  }
}

export async function setCartRegion(
  cartId: string,
  regionId: string
): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.update(cartId, { region_id: regionId })
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error setting cart region:', error)
    return null
  }
}

export async function addShippingMethod(
  cartId: string,
  optionId: string
): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.addShippingMethod(cartId, {
      option_id: optionId,
    })
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error adding shipping method:', error)
    return null
  }
}

export async function updateCartEmail(
  cartId: string,
  email: string
): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.update(cartId, { email })
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error updating cart email:', error)
    return null
  }
}

export async function updateCartShippingAddress(
  cartId: string,
  address: {
    first_name: string
    last_name: string
    address_1: string
    address_2?: string
    city: string
    province?: string
    postal_code: string
    country_code: string
    phone?: string
  }
): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.update(cartId, {
      shipping_address: address,
    })
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error updating shipping address:', error)
    return null
  }
}

export async function initPaymentSession(cartId: string): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.createPaymentSessions(cartId)
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error initializing payment session:', error)
    return null
  }
}

export async function selectPaymentSession(
  cartId: string,
  providerId: string
): Promise<MedusaCart | null> {
  try {
    const { cart } = await medusaClient.carts.setPaymentSession(cartId, {
      provider_id: providerId,
    })
    return cart as unknown as MedusaCart
  } catch (error) {
    console.error('Error selecting payment session:', error)
    return null
  }
}

export async function createOrder(cartId: string) {
  try {
    const { type, data } = await medusaClient.carts.complete(cartId)
    return { type, data }
  } catch (error) {
    console.error('Error creating order:', error)
    return null
  }
}

export async function loginCustomer(email: string, password: string) {
  try {
    const { customer } = await medusaClient.auth.authenticate({ email, password })
    return { customer, error: null }
  } catch (error) {
    console.error('Error logging in:', error)
    return { customer: null, error: 'Invalid email or password. Try harder.' }
  }
}

export async function registerCustomer(
  first_name: string,
  last_name: string,
  email: string,
  password: string
) {
  try {
    const { customer } = await medusaClient.customers.create({
      first_name,
      last_name,
      email,
      password,
    })
    return { customer, error: null }
  } catch (error) {
    console.error('Error registering:', error)
    return { customer: null, error: 'Registration failed. The universe rejects you.' }
  }
}

export async function getCustomer() {
  try {
    const { customer } = await medusaClient.auth.getSession()
    return { customer, error: null }
  } catch (error) {
    console.error('Error getting customer:', error)
    return { customer: null, error: 'Not authenticated' }
  }
}

export async function logoutCustomer() {
  try {
    await medusaClient.auth.deleteSession()
    return { error: null }
  } catch (error) {
    console.error('Error logging out:', error)
    return { error: 'Logout failed' }
  }
}

export async function getCustomerOrders() {
  try {
    const { orders } = await medusaClient.customers.listOrders()
    return { orders, error: null }
  } catch (error) {
    console.error('Error fetching orders:', error)
    return { orders: [], error: 'Failed to load orders' }
  }
}

export async function getShippingOptions(cartId: string) {
  try {
    const { shipping_options } = await medusaClient.shippingOptions.listCartOptions(cartId)
    return { options: shipping_options, error: null }
  } catch (error) {
    console.error('Error fetching shipping options:', error)
    return { options: [], error: 'Failed to load shipping options' }
  }
}

export function formatPrice(amount: number, currencyCode: string = 'usd'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(amount / 100)
}
