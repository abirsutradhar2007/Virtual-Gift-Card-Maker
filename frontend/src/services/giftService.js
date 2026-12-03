import { api } from './api'

export async function createGift(formData) {
  const response = await api.post('/gifts', formData)
  return response.data
}

export async function listGifts() {
  const response = await api.get('/gifts')
  return response.data.gifts ?? []
}

export async function getGift(giftId) {
  const response = await api.get(`/gifts/${giftId}`)
  return response.data.gift
}
