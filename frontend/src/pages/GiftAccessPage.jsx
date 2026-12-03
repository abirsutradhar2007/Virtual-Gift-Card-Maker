import { useEffect, useRef, useState } from 'react'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useParams } from 'react-router-dom'
import Logo from '../components/common/Logo'
import Button from '../components/common/Button'
import { verifyGiftAccess, getViewerGift } from '../services/viewerService'
import RecipientGiftExperience from './RecipientGiftExperience'

export default function GiftAccessPage() {
  const { publicId } = useParams()
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [gift, setGift] = useState(null)
  const [viewerToken, setViewerToken] = useState('')
  const inputs = useRef([])

  useEffect(() => {
    setDigits(['', '', '', '', '', ''])
    setError('')
    setGift(null)
    setViewerToken('')
  }, [publicId])

  const setCodeDigit = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    setDigits((current) => current.map((item, itemIndex) => itemIndex === index ? digit : item))
    if (digit && index < 5) inputs.current[index + 1]?.focus()
  }

  const pasteCode = (event) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    event.preventDefault()
    setDigits(Array.from({ length: 6 }, (_, index) => pasted[index] ?? ''))
    inputs.current[Math.min(pasted.length, 6) - 1]?.focus()
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      inputs.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowRight' && index < 5) {
      event.preventDefault()
      inputs.current[index + 1]?.focus()
    }
  }

  const submitCode = async (event) => {
    event.preventDefault()
    const accessCode = digits.join('')
    if (!/^\d{6}$/.test(accessCode)) {
      setError('Enter all six digits.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const verification = await verifyGiftAccess(publicId, accessCode)
      const giftData = await getViewerGift(publicId, verification.token)
      setViewerToken(verification.token)
      setGift(giftData)
    } catch (requestError) {
      const apiError = requestError.response?.data?.error
      if (apiError?.code === 'RATE_LIMITED') {
        setError('Too many attempts. Please wait a little while and try again.')
      } else if (apiError?.code === 'INVALID_ACCESS_CODE') {
        setError('That access code is not correct.')
      } else {
        setError(apiError?.message || 'We could not open this gift. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (gift) {
    return <RecipientGiftExperience gift={gift} publicId={publicId} viewerToken={viewerToken} />
  }

  return (
    <main className="grid min-h-screen place-items-center overflow-hidden bg-everly-ivory px-5 py-10">
      <div className="absolute -left-28 -top-28 size-80 rounded-full bg-everly-sage/50" />
      <div className="absolute -bottom-32 -right-24 size-96 rounded-full border border-everly-coral/50" />
      <section className="relative w-full max-w-lg rounded-[32px] border border-[#E9DCD3] bg-white/85 p-6 shadow-[0_25px_70px_rgba(116,89,75,0.12)] backdrop-blur-sm sm:p-10">
        <Logo />
        <div className="mt-12 grid size-14 place-items-center rounded-full bg-everly-soft-pink text-[#806457]">
          <LockKeyhole size={22} />
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#A27565]">Private gift</p>
        <h1 className="mt-2 font-serif text-4xl text-[#4e4039] sm:text-5xl">Enter your access code</h1>
        <p className="mt-3 leading-7 text-[#817269]">Use the six-digit code shared with you by the gift maker.</p>

        <form className="mt-8" onSubmit={submitCode} noValidate>
          <div className="grid grid-cols-6 gap-2" onPaste={pasteCode}>
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(element) => { inputs.current[index] = element }}
                value={digit}
                onChange={(event) => setCodeDigit(index, event.target.value)}
                onKeyDown={(event) => handleKeyDown(index, event)}
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                maxLength={1}
                aria-label={`Access code digit ${index + 1}`}
                className="h-14 min-w-0 rounded-2xl border border-[#DDD1C8] bg-everly-ivory text-center text-xl font-bold text-[#4e4039] outline-none focus:border-everly-coral focus:ring-4 focus:ring-everly-blush/40 sm:h-16"
              />
            ))}
          </div>
          {error && <p role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <Button type="submit" className="mt-6 w-full" disabled={loading}>
            {loading ? 'Checking...' : 'Open gift'} <ArrowRight size={17} />
          </Button>
        </form>
      </section>
    </main>
  )
}
