import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Copy, Eye, Gift, Heart, MessageCircle, Plus, RefreshCw } from 'lucide-react'
import Button from '../components/common/Button'
import { useAuth } from '../context/AuthContext'
import { listGifts, getGift } from '../services/giftService'

export default function DashboardPage() {
  const { user } = useAuth()
  const [gifts, setGifts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedGift, setSelectedGift] = useState(null)
  const firstName = user?.displayName?.trim().split(' ')[0] || 'there'

  const loadGifts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setGifts(await listGifts())
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'We could not load your gifts.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadGifts()
  }, [loadGifts])

  const copyShareUrl = async (shareUrl) => {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch {
      const input = document.createElement('textarea')
      input.value = shareUrl
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.appendChild(input)
      input.select()
      document.execCommand?.('copy')
      input.remove()
    }
  }

  const openGift = async (giftId) => {
    try {
      setSelectedGift(await getGift(giftId))
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'We could not open this gift.')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A27565]">Your workspace</p>
          <h1 className="mt-2 font-serif text-4xl text-[#4e4039] sm:text-5xl">Hello, {firstName}.</h1>
        </div>
        <Button to="/gifts/new" className="w-full sm:w-auto">
          <Plus size={18} /> Create a gift
        </Button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-[22px] border border-[#E9DCD3] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A27565]">Total gifts</p>
          <p className="mt-2 font-serif text-4xl text-[#4e4039]">{gifts.length}</p>
        </div>
        <div className="rounded-[22px] border border-[#E9DCD3] bg-everly-sage/45 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#718276]">Active gifts</p>
          <p className="mt-2 font-serif text-4xl text-[#4e4039]">{gifts.filter((gift) => gift.status === 'active').length}</p>
        </div>
        <div className="rounded-[22px] border border-[#E9DCD3] bg-everly-soft-pink/45 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A27565]">Memories</p>
          <p className="mt-2 font-serif text-4xl text-[#4e4039]">{gifts.reduce((total, gift) => total + (gift.photos?.length ?? 0), 0)}</p>
        </div>
      </div>

      <section className="mt-10 overflow-hidden rounded-[32px] border border-[#E9DCD3] bg-white">
        <div className="border-b border-[#E9DCD3] px-6 py-5">
          <h2 className="font-serif text-2xl text-[#4e4039]">Your gifts</h2>
        </div>
        {loading ? (
          <div className="grid min-h-[420px] place-items-center" role="status">
            <div className="size-8 animate-spin rounded-full border-3 border-everly-blush border-t-everly-coral" />
            <span className="sr-only">Loading gifts</span>
          </div>
        ) : error ? (
          <div className="grid min-h-[420px] place-items-center px-6 py-16 text-center">
            <div className="max-w-sm">
              <h3 className="font-serif text-3xl text-[#4e4039]">Gifts could not be loaded</h3>
              <p className="mt-3 text-[#817269]">{error}</p>
              <Button type="button" variant="secondary" className="mt-6" onClick={loadGifts}><RefreshCw size={17} /> Try again</Button>
            </div>
          </div>
        ) : gifts.length === 0 ? (
          <div className="grid min-h-[420px] place-items-center px-6 py-16 text-center">
            <div className="max-w-sm">
              <div className="mx-auto grid size-16 place-items-center rounded-full bg-everly-sage text-[#6B7767]">
                <Gift size={26} />
              </div>
              <h3 className="mt-6 font-serif text-3xl text-[#4e4039]">Your first gift starts here</h3>
              <p className="mt-3 leading-7 text-[#817269]">
                A private collection of photographs and words, waiting to become someone’s keepsake.
              </p>
              <Button to="/gifts/new" className="mt-6"><Plus size={18} /> Create your first gift</Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {gifts.map((gift) => (
              <article key={gift.id} className="overflow-hidden rounded-[24px] border border-[#E9DCD3] bg-everly-ivory">
                <div className="h-48 bg-everly-sage/35">
                  {gift.heroImage?.url ? (
                    <img src={gift.heroImage.url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-[#91A096]"><Gift size={30} /></div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-2xl text-[#4e4039]">{gift.title}</h3>
                  <p className="mt-1 text-sm text-[#817269]">For {gift.recipientName}</p>
                  <p className="mt-4 flex items-center gap-2 text-xs text-[#817269]">
                    <CalendarDays size={14} />
                    {gift.createdAt ? new Date(gift.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Date unavailable'}
                  </p>
                  {gift.responses?.length > 0 && (
                    <div className="mt-4 rounded-2xl border border-everly-sage bg-everly-sage/25 px-3 py-3">
                      <p className="flex items-center gap-2 text-xs font-semibold text-[#718276]">
                        <MessageCircle size={14} />
                        {gift.responses.length} thank-you {gift.responses.length === 1 ? 'response' : 'responses'}
                      </p>
                      {gift.responses[0]?.thankYouMessage && (
                        <p className="mt-2 line-clamp-3 whitespace-pre-wrap font-serif text-base leading-7 text-[#5D4A41]">
                          “{gift.responses[0].thankYouMessage}”
                        </p>
                      )}
                      {gift.responses[0]?.answer && (
                        <p className="mt-2 flex items-center gap-1 text-xs text-[#817269]">
                          <Heart size={12} /> Surprise answer: {gift.responses[0].answer === 'yes' ? 'Yes' : 'No'}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="mt-5 flex gap-2">
                    <Button type="button" variant="secondary" className="flex-1 px-3" onClick={() => openGift(gift.id)}><Eye size={16} /> View</Button>
                    <button type="button" onClick={() => copyShareUrl(gift.shareUrl)} className="grid size-11 place-items-center rounded-full border border-everly-taupe bg-white text-[#817269]" aria-label={`Copy link for ${gift.title}`}><Copy size={16} /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedGift && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#4e4039]/35 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Gift details">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-[#E9DCD3] bg-everly-ivory p-5 shadow-xl sm:p-8">
            <button type="button" onClick={() => setSelectedGift(null)} className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-everly-taupe bg-white px-4 text-sm font-semibold text-[#4e4039] hover:bg-everly-soft-pink">
              <ArrowLeft size={17} /> Back to gifts
            </button>
            {selectedGift.heroImage?.url && (
              <img src={selectedGift.heroImage.url} alt="" className="h-48 w-full rounded-[20px] bg-everly-sage object-contain sm:h-64" />
            )}
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#A27565]">Gift details</p>
            <h2 className="mt-2 font-serif text-3xl text-[#4e4039]">{selectedGift.title}</h2>
            <p className="mt-2 text-[#817269]">For {selectedGift.recipientName}</p>
            {selectedGift.letter && <p className="mt-5 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-white p-4 font-serif leading-7 text-[#5D4A41]">{selectedGift.letter}</p>}
            {selectedGift.responses?.length > 0 ? (
              <div className="mt-5">
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#A27565]">
                  Recipient responses
                </p>
                <div className="space-y-4">
                  {selectedGift.responses.map((response) => (
                    <article key={response.id} className="rounded-2xl border border-everly-sage bg-white p-5 sm:p-6">
                      {response.answer && (
                        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-everly-sage/50 px-3 py-1.5 text-sm font-semibold text-[#56695C]">
                          <Heart size={15} /> Surprise answer: {response.answer === 'yes' ? 'Yes' : 'No'}
                        </p>
                      )}
                      {response.thankYouMessage && (
                        <p className="whitespace-pre-wrap font-serif text-lg leading-8 text-[#5D4A41] sm:text-xl sm:leading-9">
                          “{response.thankYouMessage}”
                        </p>
                      )}
                      {response.submittedAt && (
                        <p className="mt-4 border-t border-[#E9DCD3] pt-3 text-sm text-[#817269]">
                          {new Date(response.submittedAt).toLocaleString()}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-everly-taupe bg-white/70 px-5 py-6 text-center">
                <MessageCircle size={22} className="mx-auto text-[#A27565]" />
                <p className="mt-2 font-serif text-xl text-[#4e4039]">No responses yet</p>
                <p className="mt-1 text-sm text-[#817269]">Recipient thank-you messages will appear here.</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Button type="button" variant="secondary" onClick={() => copyShareUrl(selectedGift.shareUrl)}><Copy size={16} /> Copy link</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
