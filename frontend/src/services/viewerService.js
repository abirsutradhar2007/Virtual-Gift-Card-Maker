import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1'

const viewerApi = axios.create({ baseURL })

export async function verifyGiftAccess(publicId, accessCode) {
  const response = await viewerApi.post(`/viewer/${encodeURIComponent(publicId)}/verify`, { accessCode })
  return response.data
}

export async function getViewerGift(publicId, token) {
  const response = await viewerApi.get(`/viewer/${encodeURIComponent(publicId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return response.data.gift
}

export async function submitViewerResponse(publicId, token, answer, thankYouMessage) {
  const response = await viewerApi.post(
    `/viewer/${encodeURIComponent(publicId)}/response`,
    {
      ...(answer ? { answer } : {}),
      ...(thankYouMessage ? { thankYouMessage } : {}),
    },
    { headers: { Authorization: `Bearer ${token}` } },
  )
  return response.data.response
}
