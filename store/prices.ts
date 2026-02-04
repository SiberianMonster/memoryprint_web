import { defineStore } from 'pinia'
import { BookCoverType, BookSize, BookSurfaceType, BookVariantType } from '~/static/enums/book'
import { CoverPrices, Prices, SurfacePrices, VariantPrices } from '~/static/types/book'
import { useApi } from '~/utils/FetchApi'

interface PricesState {
  prices: Prices
}

const generateInitialPrices = (): Prices => {
  const result: Partial<Prices> = {}
  Object.values(BookSize).forEach((size) => {
    const variantPrices: Partial<VariantPrices> = {}
    Object.values(BookVariantType).forEach((variant) => {
      const coverPrices: Partial<CoverPrices> = {}
      Object.values(BookCoverType).forEach((cover) => {
        const surfacePrices: Partial<SurfacePrices> = {}
        Object.values(BookSurfaceType).forEach((surface) => {
          surfacePrices[surface] = {
            base_price: 0,
            extra_page: 0,
          }
        })
        coverPrices[cover] = <SurfacePrices>surfacePrices
      })
      variantPrices[variant] = <CoverPrices>coverPrices
    })
    result[size] = <VariantPrices>variantPrices
  })
  return <Prices>result
}

export const usePricesStore = defineStore('prices', {
  state: (): PricesState => {
    return {
      prices: generateInitialPrices(),
    }
  },
  actions: {
    async loadPrices() {
      interface Price {
        cover: BookCoverType
        variant: BookVariantType
        surface: BookSurfaceType
        size: BookSize
        base_price: number
        extra_page: number
      }

      interface PricesResponse {
        prices: Price[]
      }

      const { response, error } = await useApi<PricesResponse>('load-prices', {})
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        response.prices.forEach((price) => {
          this.prices[price.size][price.variant][price.cover][price.surface] = {
            base_price: price.base_price,
            extra_page: price.extra_page,
          }
        })
      }
    },
  },
})
