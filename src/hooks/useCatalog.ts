import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { catalogApi } from '@/api'
import type { RoomFilters } from '@/types'
import { queryKeys } from './queryKeys'

const LONG = 5 * 60 * 1000

export const useCategories = () =>
  useQuery({ queryKey: queryKeys.categories, queryFn: catalogApi.categories, staleTime: LONG })

export const useAmenities = () =>
  useQuery({ queryKey: queryKeys.amenities, queryFn: catalogApi.amenities, staleTime: LONG })

export const useServices = () =>
  useQuery({ queryKey: queryKeys.services, queryFn: catalogApi.services, staleTime: LONG })

export const useRooms = (filters: RoomFilters) =>
  useQuery({
    queryKey: queryKeys.rooms(filters),
    queryFn: ({ signal }) => catalogApi.rooms(filters, signal),
    placeholderData: keepPreviousData,
  })

export const useRoom = (id: number) =>
  useQuery({ queryKey: queryKeys.room(id), queryFn: () => catalogApi.room(id), enabled: Number.isFinite(id) })

export const useBookedDates = (id: number) =>
  useQuery({
    queryKey: queryKeys.bookedDates(id),
    queryFn: () => catalogApi.bookedDates(id),
    enabled: Number.isFinite(id),
  })
