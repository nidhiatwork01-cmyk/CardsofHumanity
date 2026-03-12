'use client'

import React from 'react'
import { clsx } from 'clsx'

interface QuantitySelectorProps {
  quantity: number
  onIncrement: () => void
  onDecrement: () => void
  onChange?: (value: number) => void
  min?: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}

export default function QuantitySelector({
  quantity,
  onIncrement,
  onDecrement,
  onChange,
  min = 1,
  max,
  size = 'md',
  disabled = false,
}: QuantitySelectorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10)
    if (!isNaN(val) && onChange) {
      const clamped = Math.max(min, max !== undefined ? Math.min(max, val) : val)
      onChange(clamped)
    }
  }

  const buttonClass = clsx(
    'font-cah font-bold text-white border border-white/30 hover:border-white hover:bg-white hover:text-black transition-all duration-200 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed select-none',
    {
      'w-7 h-7 text-sm': size === 'sm',
      'w-9 h-9 text-base': size === 'md',
      'w-12 h-12 text-lg': size === 'lg',
    }
  )

  const inputClass = clsx(
    'font-cah font-bold text-white text-center bg-transparent border-y border-white/30 focus:outline-none focus:border-white transition-colors duration-200',
    {
      'w-8 h-7 text-sm': size === 'sm',
      'w-10 h-9 text-base': size === 'md',
      'w-14 h-12 text-lg': size === 'lg',
    }
  )

  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={onDecrement}
        disabled={disabled || quantity <= min}
        className={buttonClass}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="number"
        value={quantity}
        onChange={handleChange}
        min={min}
        max={max}
        disabled={disabled}
        className={inputClass}
        aria-label="Quantity"
      />
      <button
        type="button"
        onClick={onIncrement}
        disabled={disabled || (max !== undefined && quantity >= max)}
        className={buttonClass}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  )
}
