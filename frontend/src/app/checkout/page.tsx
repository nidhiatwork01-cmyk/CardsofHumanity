'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronRight, Loader2 } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import {
  updateCartEmail,
  updateCartShippingAddress,
  addShippingMethod,
  initPaymentSession,
  selectPaymentSession,
  createOrder,
  getShippingOptions,
  formatPrice,
} from '@/lib/medusa'

type Step = 'info' | 'shipping' | 'payment' | 'review'
const STEPS: Step[] = ['info', 'shipping', 'payment', 'review']
const STEP_LABELS: Record<Step, string> = {
  info: 'CONTACT',
  shipping: 'SHIPPING',
  payment: 'PAYMENT',
  review: 'REVIEW',
}

interface ShippingForm {
  email: string
  firstName: string
  lastName: string
  address1: string
  address2: string
  city: string
  province: string
  postalCode: string
  countryCode: string
  phone: string
}

export default function CheckoutPage() {
  const { cart, cartId, initCart } = useCart()
  const router = useRouter()

  const [step, setStep] = useState<Step>('info')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [shippingOptions, setShippingOptions] = useState<any[]>([])
  const [selectedShipping, setSelectedShipping] = useState('')
  const [orderId, setOrderId] = useState<string | null>(null)

  const [form, setForm] = useState<ShippingForm>({
    email: '',
    firstName: '',
    lastName: '',
    address1: '',
    address2: '',
    city: '',
    province: '',
    postalCode: '',
    countryCode: 'us',
    phone: '',
  })

  const items = cart?.items ?? []
  const subtotal = cart?.subtotal ?? 0
  const shippingTotal = cart?.shipping_total ?? 0
  const tax = cart?.tax_total ?? 0
  const total = cart?.total ?? subtotal

  const currency = cart?.region_id ? 'usd' : 'usd'

  useEffect(() => {
    if (!cartId && !cart) initCart()
  }, [cartId, cart, initCart])

  useEffect(() => {
    if (items.length === 0 && !orderId) {
      router.push('/cart')
    }
  }, [items.length, orderId, router])

  const field = (key: keyof ShippingForm) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  })

  const inputClass =
    'w-full bg-black border border-white/30 text-white font-cah px-4 py-3 focus:outline-none focus:border-white transition-colors placeholder:text-white/20 text-sm'

  const labelClass = 'block font-cah text-white/60 uppercase tracking-widest text-xs mb-2'

  // ── Step 1: Contact & Shipping Address ──────────────────────────────────
  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cartId) return
    setError('')
    setLoading(true)
    try {
      await updateCartEmail(cartId, form.email)
      await updateCartShippingAddress(cartId, {
        first_name: form.firstName,
        last_name: form.lastName,
        address_1: form.address1,
        address_2: form.address2 || undefined,
        city: form.city,
        province: form.province || undefined,
        postal_code: form.postalCode,
        country_code: form.countryCode,
        phone: form.phone || undefined,
      })
      const { options } = await getShippingOptions(cartId)
      setShippingOptions(options ?? [])
      if (options?.length === 1) setSelectedShipping(options[0].id)
      setStep('shipping')
    } catch {
      setError('Failed to save your information. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── Step 2: Shipping Method ──────────────────────────────────────────────
  const handleShippingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cartId || !selectedShipping) return
    setError('')
    setLoading(true)
    try {
      await addShippingMethod(cartId, selectedShipping)
      await initPaymentSession(cartId)
      await selectPaymentSession(cartId, 'manual')
      setStep('payment')
    } catch {
      setError('Failed to set shipping method. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── Step 3: Payment (manual/test) ───────────────────────────────────────
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStep('review')
  }

  // ── Step 4: Place Order ──────────────────────────────────────────────────
  const handlePlaceOrder = async () => {
    if (!cartId) return
    setError('')
    setLoading(true)
    try {
      const result = await createOrder(cartId)
      if (result?.type === 'order' && result.data?.id) {
        setOrderId(result.data.id)
        localStorage.removeItem('cah_cart_id')
        await initCart()
      } else {
        setError('Order could not be completed. Please try again.')
      }
    } catch {
      setError('Something went wrong placing your order.')
    } finally {
      setLoading(false)
    }
  }

  const currentStepIndex = STEPS.indexOf(step)

  // ── Order Confirmation ───────────────────────────────────────────────────
  if (orderId) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-lg"
        >
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-8">
            <Check size={32} className="text-black" />
          </div>
          <h1 className="font-cah font-black text-white uppercase tracking-widest text-4xl sm:text-5xl mb-4">
            ORDER PLACED
          </h1>
          <p className="font-cah text-white/60 mb-2 text-sm">
            Order ID: <span className="text-white font-bold">{orderId.slice(-8).toUpperCase()}</span>
          </p>
          <p className="font-cah text-white/50 mb-10 text-sm max-w-sm mx-auto">
            Thanks for your purchase. You'll receive an email confirmation shortly. Congratulations on being horrible.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => router.push('/')} className="btn-cah">
              CONTINUE SHOPPING
            </button>
            <button onClick={() => router.push('/account/profile')} className="btn-cah-outline">
              VIEW ORDERS
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black pt-20">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        {/* Header */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-cah font-black text-white uppercase tracking-widest text-4xl sm:text-5xl md:text-6xl mb-10"
        >
          CHECKOUT
        </motion.h1>

        {/* Step indicator */}
        <div className="flex items-center gap-0 mb-12 overflow-x-auto pb-2">
          {STEPS.map((s, i) => {
            const done = i < currentStepIndex
            const active = s === step
            return (
              <div key={s} className="flex items-center shrink-0">
                <div
                  className={`flex items-center gap-2 px-4 py-2 text-xs font-cah font-black uppercase tracking-widest transition-colors ${
                    active
                      ? 'text-black bg-white'
                      : done
                      ? 'text-white/60'
                      : 'text-white/20'
                  }`}
                >
                  {done ? (
                    <Check size={12} />
                  ) : (
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-xs ${active ? 'border-black' : 'border-current'}`}>
                      {i + 1}
                    </span>
                  )}
                  {STEP_LABELS[s]}
                </div>
                {i < STEPS.length - 1 && (
                  <ChevronRight size={14} className="text-white/20 mx-1 shrink-0" />
                )}
              </div>
            )
          })}
        </div>

        {error && (
          <div className="mb-8 border border-red-500/50 bg-red-900/20 p-4 font-cah text-red-300 text-sm">
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-12">
          {/* Form area */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">

              {/* ── STEP 1: Contact Info ── */}
              {step === 'info' && (
                <motion.form
                  key="info"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handleInfoSubmit}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="font-cah font-black text-white uppercase tracking-widest text-xl mb-5">
                      CONTACT
                    </h2>
                    <div>
                      <label className={labelClass}>Email</label>
                      <input type="email" required autoComplete="email" className={inputClass} placeholder="horrible@person.com" {...field('email')} />
                    </div>
                  </div>

                  <div>
                    <h2 className="font-cah font-black text-white uppercase tracking-widest text-xl mb-5">
                      SHIPPING ADDRESS
                    </h2>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>First Name</label>
                          <input type="text" required autoComplete="given-name" className={inputClass} placeholder="Horrible" {...field('firstName')} />
                        </div>
                        <div>
                          <label className={labelClass}>Last Name</label>
                          <input type="text" required autoComplete="family-name" className={inputClass} placeholder="Person" {...field('lastName')} />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Address</label>
                        <input type="text" required autoComplete="address-line1" className={inputClass} placeholder="123 Awful Street" {...field('address1')} />
                      </div>
                      <div>
                        <label className={labelClass}>Apt / Suite (optional)</label>
                        <input type="text" autoComplete="address-line2" className={inputClass} placeholder="Apt 4B" {...field('address2')} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>City</label>
                          <input type="text" required autoComplete="address-level2" className={inputClass} placeholder="Chicago" {...field('city')} />
                        </div>
                        <div>
                          <label className={labelClass}>State / Province</label>
                          <input type="text" autoComplete="address-level1" className={inputClass} placeholder="IL" {...field('province')} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>ZIP / Postal Code</label>
                          <input type="text" required autoComplete="postal-code" className={inputClass} placeholder="60601" {...field('postalCode')} />
                        </div>
                        <div>
                          <label className={labelClass}>Country</label>
                          <select required autoComplete="country" className={inputClass} {...field('countryCode')}>
                            <option value="us">United States</option>
                            <option value="ca">Canada</option>
                            <option value="gb">United Kingdom</option>
                            <option value="au">Australia</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Phone (optional)</label>
                        <input type="tel" autoComplete="tel" className={inputClass} placeholder="+1 (555) 000-0000" {...field('phone')} />
                      </div>
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="btn-cah w-full flex items-center justify-center gap-2">
                    {loading ? <><Loader2 size={16} className="animate-spin" /> SAVING...</> : 'CONTINUE TO SHIPPING'}
                  </button>
                </motion.form>
              )}

              {/* ── STEP 2: Shipping Method ── */}
              {step === 'shipping' && (
                <motion.form
                  key="shipping"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handleShippingSubmit}
                  className="space-y-6"
                >
                  <h2 className="font-cah font-black text-white uppercase tracking-widest text-xl">
                    SHIPPING METHOD
                  </h2>

                  {shippingOptions.length === 0 ? (
                    <div className="border border-white/20 p-6">
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          id="free-shipping"
                          checked
                          readOnly
                          className="accent-white w-4 h-4"
                        />
                        <label htmlFor="free-shipping" className="font-cah text-white font-bold text-sm uppercase tracking-wider cursor-pointer">
                          Standard Shipping — Free
                        </label>
                      </div>
                      <p className="font-cah text-white/40 text-xs mt-2 ml-7">
                        Estimated 5–7 business days
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {shippingOptions.map((opt) => (
                        <label
                          key={opt.id}
                          htmlFor={opt.id}
                          className={`flex items-center justify-between border p-5 cursor-pointer transition-colors ${
                            selectedShipping === opt.id
                              ? 'border-white bg-white/5'
                              : 'border-white/20 hover:border-white/50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              id={opt.id}
                              name="shipping"
                              value={opt.id}
                              checked={selectedShipping === opt.id}
                              onChange={() => setSelectedShipping(opt.id)}
                              className="accent-white w-4 h-4"
                            />
                            <span className="font-cah text-white font-bold text-sm uppercase tracking-wider">
                              {opt.name}
                            </span>
                          </div>
                          <span className="font-cah text-white font-black text-sm">
                            {opt.amount === 0 ? 'FREE' : formatPrice(opt.amount, currency)}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-4">
                    <button type="button" onClick={() => setStep('info')} className="btn-cah-outline">
                      BACK
                    </button>
                    <button type="submit" disabled={loading || (!selectedShipping && shippingOptions.length > 0)} className="btn-cah flex-1 flex items-center justify-center gap-2">
                      {loading ? <><Loader2 size={16} className="animate-spin" /> SAVING...</> : 'CONTINUE TO PAYMENT'}
                    </button>
                  </div>
                </motion.form>
              )}

              {/* ── STEP 3: Payment ── */}
              {step === 'payment' && (
                <motion.form
                  key="payment"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handlePaymentSubmit}
                  className="space-y-6"
                >
                  <h2 className="font-cah font-black text-white uppercase tracking-widest text-xl">
                    PAYMENT
                  </h2>

                  {/* Test / manual payment */}
                  <div className="border border-white/20 p-6 space-y-5">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <input type="radio" id="manual" defaultChecked className="accent-white w-4 h-4" />
                      <label htmlFor="manual" className="font-cah text-white font-bold text-sm uppercase tracking-wider">
                        Test / Manual Payment
                      </label>
                      <span className="ml-auto text-xs font-cah text-white/40 uppercase tracking-wider border border-white/20 px-2 py-1">
                        TEST MODE
                      </span>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className={labelClass}>Card Number</label>
                        <input
                          type="text"
                          className={inputClass}
                          placeholder="4242 4242 4242 4242"
                          maxLength={19}
                          readOnly
                          defaultValue="4242 4242 4242 4242"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Expiry</label>
                          <input type="text" className={inputClass} placeholder="12/26" readOnly defaultValue="12/26" />
                        </div>
                        <div>
                          <label className={labelClass}>CVC</label>
                          <input type="text" className={inputClass} placeholder="123" readOnly defaultValue="123" />
                        </div>
                      </div>
                    </div>
                    <p className="text-xs font-cah text-white/30">
                      This is a test store. No real payment will be charged.
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <button type="button" onClick={() => setStep('shipping')} className="btn-cah-outline">
                      BACK
                    </button>
                    <button type="submit" className="btn-cah flex-1">
                      REVIEW ORDER
                    </button>
                  </div>
                </motion.form>
              )}

              {/* ── STEP 4: Review ── */}
              {step === 'review' && (
                <motion.div
                  key="review"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <h2 className="font-cah font-black text-white uppercase tracking-widest text-xl">
                    REVIEW YOUR ORDER
                  </h2>

                  <div className="border border-white/20 divide-y divide-white/10">
                    {/* Contact */}
                    <div className="p-5 flex justify-between items-start">
                      <div>
                        <p className="font-cah text-white/40 uppercase tracking-wider text-xs mb-1">Contact</p>
                        <p className="font-cah text-white text-sm">{form.email}</p>
                      </div>
                      <button onClick={() => setStep('info')} className="font-cah text-white/40 text-xs uppercase tracking-wider hover:text-white transition-colors">
                        Edit
                      </button>
                    </div>
                    {/* Ship to */}
                    <div className="p-5 flex justify-between items-start">
                      <div>
                        <p className="font-cah text-white/40 uppercase tracking-wider text-xs mb-1">Ship To</p>
                        <p className="font-cah text-white text-sm">
                          {form.firstName} {form.lastName}, {form.address1}, {form.city} {form.postalCode}
                        </p>
                      </div>
                      <button onClick={() => setStep('info')} className="font-cah text-white/40 text-xs uppercase tracking-wider hover:text-white transition-colors">
                        Edit
                      </button>
                    </div>
                    {/* Payment */}
                    <div className="p-5 flex justify-between items-start">
                      <div>
                        <p className="font-cah text-white/40 uppercase tracking-wider text-xs mb-1">Payment</p>
                        <p className="font-cah text-white text-sm">Test / Manual — •••• 4242</p>
                      </div>
                      <button onClick={() => setStep('payment')} className="font-cah text-white/40 text-xs uppercase tracking-wider hover:text-white transition-colors">
                        Edit
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button onClick={() => setStep('payment')} className="btn-cah-outline">
                      BACK
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={loading}
                      className="btn-cah flex-1 flex items-center justify-center gap-2"
                    >
                      {loading ? <><Loader2 size={16} className="animate-spin" /> PLACING ORDER...</> : 'PLACE ORDER'}
                    </button>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Order Summary sidebar */}
          <div className="lg:col-span-2">
            <div className="border border-white/20 p-6 sticky top-24">
              <h2 className="font-cah font-black text-white uppercase tracking-widest text-lg mb-6 pb-4 border-b border-white/20">
                ORDER SUMMARY
              </h2>

              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 text-sm font-cah">
                    <span className="text-white/40 shrink-0">×{item.quantity}</span>
                    <span className="text-white flex-1 line-clamp-2">{item.title}</span>
                    <span className="text-white font-bold shrink-0">
                      {formatPrice(item.subtotal ?? item.unit_price * item.quantity, currency)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm font-cah border-t border-white/20 pt-4">
                <div className="flex justify-between text-white/60">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Shipping</span>
                  <span>{shippingTotal === 0 ? 'Free' : formatPrice(shippingTotal, currency)}</span>
                </div>
                {tax > 0 && (
                  <div className="flex justify-between text-white/60">
                    <span>Tax</span>
                    <span>{formatPrice(tax, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white font-black text-base pt-3 border-t border-white/20">
                  <span>TOTAL</span>
                  <span>{formatPrice(total, currency)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
