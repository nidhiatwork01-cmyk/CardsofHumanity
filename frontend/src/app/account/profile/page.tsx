'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { LogOut, Package, User } from 'lucide-react'
import { getCustomer, logoutCustomer, getCustomerOrders } from '@/lib/medusa'
import type { MedusaOrder } from '@/types'

export default function ProfilePage() {
  const [customer, setCustomer]   = useState<any>(null)
  const [orders, setOrders]       = useState<MedusaOrder[]>([])
  const [loading, setLoading]     = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function load() {
      try {
        const { customer: c, error: cErr } = await getCustomer()
        if (cErr || !c) {
          router.push('/account')
          return
        }
        setCustomer(c)
        const { orders: o } = await getCustomerOrders()
        setOrders((o as MedusaOrder[]) ?? [])
      } catch {
        router.push('/account')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [router])

  const handleLogout = async () => {
    await logoutCustomer()
    router.push('/')
  }

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })

  const formatCurrency = (amount: number, currency = 'usd') =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100)

  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center">
        <div className="font-cah text-white/40 uppercase tracking-widest text-sm animate-pulse">
          LOADING...
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black pt-20">
      <div className="max-w-screen-lg mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 mb-12"
        >
          <div>
            <h1 className="font-cah font-black text-white uppercase tracking-widest text-4xl sm:text-5xl mb-2">
              MY ACCOUNT
            </h1>
            <p className="font-cah text-white/50">
              {customer?.first_name
                ? `Welcome back, ${customer.first_name}.`
                : 'Welcome back.'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 font-cah font-bold text-white/50 uppercase tracking-wider text-sm hover:text-white transition-colors"
          >
            <LogOut size={16} />
            <span>LOG OUT</span>
          </button>
        </motion.div>

        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="border border-white/20 p-6 mb-10"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 bg-white/10 flex items-center justify-center">
              <User size={20} className="text-white/60" />
            </div>
            <h2 className="font-cah font-black text-white uppercase tracking-widest text-lg">
              PROFILE
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 text-sm font-cah">
            <div>
              <span className="text-white/40 uppercase tracking-wider text-xs">Name</span>
              <p className="text-white mt-1">
                {[customer?.first_name, customer?.last_name].filter(Boolean).join(' ') || '—'}
              </p>
            </div>
            <div>
              <span className="text-white/40 uppercase tracking-wider text-xs">Email</span>
              <p className="text-white mt-1">{customer?.email ?? '—'}</p>
            </div>
          </div>
        </motion.div>

        {/* Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-10 bg-white/10 flex items-center justify-center">
              <Package size={20} className="text-white/60" />
            </div>
            <h2 className="font-cah font-black text-white uppercase tracking-widest text-lg">
              ORDER HISTORY
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="border border-white/10 p-12 text-center">
              <p className="font-cah text-white/30 uppercase tracking-wider text-sm mb-4">
                No orders yet.
              </p>
              <Link href="/#shop" className="btn-cah-outline text-sm">
                SHOP NOW
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/10 border-t border-b border-white/20">
              {orders.map((order) => (
                <div key={order.id} className="py-5 flex flex-wrap gap-4 justify-between items-start">
                  <div>
                    <p className="font-cah font-bold text-white uppercase tracking-wider text-sm">
                      Order #{order.display_id ?? order.id.slice(-6).toUpperCase()}
                    </p>
                    <p className="font-cah text-white/40 text-xs mt-1">
                      {order.created_at ? formatDate(order.created_at) : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-cah font-black text-white text-sm">
                      {formatCurrency(order.total ?? 0, order.currency_code)}
                    </p>
                    <p className={`font-cah uppercase tracking-wider text-xs mt-1 ${
                      order.fulfillment_status === 'fulfilled'
                        ? 'text-green-400'
                        : order.fulfillment_status === 'canceled'
                        ? 'text-red-400'
                        : 'text-white/50'
                    }`}>
                      {order.fulfillment_status?.replace(/_/g, ' ') ?? 'Processing'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
