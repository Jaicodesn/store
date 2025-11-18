'use client'

/**
 * Region Context for React Components
 * 
 * Provides access to current region throughout the component tree
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { RegionCode, getRegion, RegionConfig, formatPrice as formatPriceUtil } from '@/lib/regions'
import { getRegionFromBrowser, setRegionInBrowser, detectRegionFromBrowser } from '@/lib/regionContext'

interface RegionContextValue {
  region: RegionCode
  regionConfig: RegionConfig
  setRegion: (region: RegionCode) => void
  formatPrice: (amount: number) => string
  currency: string
  currencySymbol: string
}

const RegionContext = createContext<RegionContextValue | undefined>(undefined)

interface RegionProviderProps {
  children: ReactNode
  initialRegion?: RegionCode
}

export function RegionProvider({ children, initialRegion }: RegionProviderProps) {
  const [region, setRegionState] = useState<RegionCode>(() => {
    // Priority: initialRegion > browser detection > default
    if (initialRegion) return initialRegion
    if (typeof window !== 'undefined') {
      return getRegionFromBrowser() || detectRegionFromBrowser()
    }
    return 'india'
  })

  const regionConfig = getRegion(region)

  const setRegion = (newRegion: RegionCode) => {
    setRegionState(newRegion)
    setRegionInBrowser(newRegion)
  }

  const formatPrice = (amount: number) => {
    return formatPriceUtil(amount, region)
  }

  const value: RegionContextValue = {
    region,
    regionConfig,
    setRegion,
    formatPrice,
    currency: regionConfig.currency,
    currencySymbol: regionConfig.currencySymbol,
  }

  return (
    <RegionContext.Provider value={value}>
      {children}
    </RegionContext.Provider>
  )
}

/**
 * Hook to access region context
 * 
 * @example
 * const { region, formatPrice, setRegion } = useRegion()
 * console.log(region) // 'india'
 * console.log(formatPrice(1000)) // '₹1,000'
 */
export function useRegion(): RegionContextValue {
  const context = useContext(RegionContext)
  
  if (!context) {
    throw new Error('useRegion must be used within a RegionProvider')
  }
  
  return context
}

/**
 * Hook to get current region only (lighter alternative)
 */
export function useCurrentRegion(): RegionCode {
  const { region } = useRegion()
  return region
}

/**
 * Hook to format prices with current region
 */
export function useFormatPrice() {
  const { formatPrice } = useRegion()
  return formatPrice
}

/**
 * Hook to get currency info
 */
export function useCurrency() {
  const { currency, currencySymbol, regionConfig } = useRegion()
  return {
    code: currency,
    symbol: currencySymbol,
    config: regionConfig,
  }
}
