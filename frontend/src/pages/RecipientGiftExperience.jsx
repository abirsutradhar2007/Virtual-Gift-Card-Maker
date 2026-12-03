import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowRight, Heart, Images, LetterText, Send } from 'lucide-react'
import PhotoOrbit3D from '../components/gift/PhotoOrbit3D'
import BackgroundMusicPlayer from '../components/gift/BackgroundMusicPlayer'
import Button from '../components/common/Button'
import { submitViewerResponse } from '../services/viewerService'

export default function RecipientGiftExperience({ gift, publicId, viewerToken }) {
  const reduceMotion = useReducedMotion()
  const [opened, setOpened] = useState(false)
  const [startMusic, setStartMusic] = useState(false)
  const [answer, setAnswer] = useState('')
  const [thankYouMessage, setThankYouMessage] = useState('')
  const [responseState, setResponseState] = useState('idle')
  const [responseError, setResponseError] = useState('')
  const [noOffsetIndex, setNoOffsetIndex] = useState(0)
  const [heroFailed, setHeroFailed] = useState(false)
  const noOffsets = [
    { x: 0, y: 0 },
    { x: 60, y: -45 },
    { x: -60, y: -45 },
    { x: 50, y: 45 },
    { x: -50, y: 45 },
  ]

  const openGift = () => {
    setOpened(true)
    setStartMusic(true)
  }

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const handleNoAnswer = () => {
    if (gift.surprise.noButtonEnabled) {
      setAnswer('no')
      return
    }

    setNoOffsetIndex((current) => (current + 1) % noOffsets.length)
  }

  const submitResponse = async () => {
    if (gift.surprise?.enabled && !answer) {
      setResponseError('Choose Yes or No before sending.')
      return
    }
    if (!thankYouMessage.trim()) {
      setResponseError('Write a short thank-you message before sending.')
      return
    }
    setResponseState('loading')
    setResponseError('')
    try {
      await submitViewerResponse(
        publicId,
        viewerToken,
        gift.surprise?.enabled ? answer : undefined,
        thankYouMessage.trim(),
      )
      setResponseState('success')
    } catch (error) {
      const apiError = error.response?.data?.error
      if (apiError?.code === 'INVALID_VIEWER_TOKEN') {
        setResponseError('This private gift session has expired. Reopen the gift link and enter the access code again.')
      } else if (apiError?.code === 'RESPONSE_ALREADY_SUBMITTED') {
        setResponseError('A response has already been sent from this gift session.')
      } else if (apiError?.code === 'RATE_LIMITED') {
        setResponseError('Too many response attempts. Please wait and try again.')
      } else {
        setResponseError(apiError?.message || 'We could not send your response. Please try again.')
      }
      setResponseState('idle')
    }
  }

  if (!opened) {
    return (
      <main className="relative grid min-h-screen place-items-center overflow-hidden bg-everly-ivory">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.8, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          {gift.heroImage?.url && !heroFailed ? (
            <img src={gift.heroImage.url} alt="" className="h-full w-full bg-everly-sage object-contain" onError={() => setHeroFailed(true)} />
          ) : (
            <div className="h-full w-full bg-everly-sage" />
          )}
          <div className="absolute inset-0 bg-[#4e4039]/45" />
        </motion.div>
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.15 }}
          className="relative mx-5 max-w-3xl text-center text-white"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">{gift.title}</p>
          <h1 className="mt-5 font-serif text-5xl leading-[1.05] sm:text-7xl">For {gift.recipientName}</h1>
          {gift.wishStatement && (
            <p className="mx-auto mt-7 max-w-xl whitespace-pre-line text-lg leading-8 text-white/95 sm:text-xl">
              {gift.wishStatement}
            </p>
          )}
          {gift.surprise?.enabled && (
            <div className="mx-auto mt-7 max-w-xl rounded-2xl border border-white/35 bg-white/10 px-5 py-4 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">One small surprise</p>
              <p className="mt-2 font-serif text-xl leading-relaxed text-white sm:text-2xl">A little surprise is waiting inside.</p>
            </div>
          )}
          <Button type="button" variant="primary" className="mt-9 px-7" onClick={openGift}>
            Open your memories <ArrowRight size={17} />
          </Button>
        </motion.section>
      </main>
    )
  }

  return (
    <main className="min-h-screen overflow-hidden bg-everly-ivory text-[#4e4039]">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-[#E9DCD3]/80 bg-everly-ivory/90 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8" aria-label="Gift journey">
          <button type="button" onClick={() => scrollTo('opening')} className="font-serif text-2xl">Everly</button>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => scrollTo('memories')} className="grid size-10 place-items-center rounded-full hover:bg-everly-soft-pink" aria-label="Photo memories"><Images size={18} /></button>
            {gift.letter && (
              <button type="button" onClick={() => scrollTo('letter')} className="grid size-10 place-items-center rounded-full hover:bg-everly-soft-pink" aria-label="Personal letter"><LetterText size={18} /></button>
            )}
            {gift.surprise?.enabled && (
              <button type="button" onClick={() => scrollTo('surprise')} className="grid size-10 place-items-center rounded-full hover:bg-everly-soft-pink" aria-label="Surprise question"><Heart size={18} /></button>
            )}
            <button type="button" onClick={() => scrollTo('thank-you')} className="grid size-10 place-items-center rounded-full hover:bg-everly-soft-pink" aria-label="Send a thank-you"><Send size={18} /></button>
          </div>
        </nav>
      </header>

      <section id="opening" className="relative grid min-h-[760px] items-end overflow-hidden pt-16 sm:min-h-screen">
        {gift.heroImage?.url && !heroFailed ? (
          <img src={gift.heroImage.url} alt="" className="absolute inset-0 h-full w-full bg-everly-sage object-contain" onError={() => setHeroFailed(true)} />
        ) : (
          <div className="absolute inset-0 bg-everly-sage" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#4e4039]/75 via-[#4e4039]/10 to-transparent" />
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.7 }}
          className="relative mx-auto w-full max-w-5xl px-5 pb-24 sm:px-8 sm:pb-32"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/80">{gift.title}</p>
          <h1 className="mt-3 max-w-3xl font-serif text-5xl leading-[1.05] text-white sm:text-7xl">For {gift.recipientName}</h1>
          {gift.wishStatement && (
            <p className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-8 text-white/95 sm:text-xl">{gift.wishStatement}</p>
          )}
          <button type="button" onClick={() => scrollTo('memories')} className="mt-8 flex items-center gap-2 rounded-full border border-white/50 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm">
            Explore the memories <ArrowDown size={17} />
          </button>
        </motion.div>
      </section>

      <section id="memories" className="scroll-mt-16 px-4 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A27565]">The memories</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">A little universe, made for you.</h2>
          </div>
          <WebGLAlbum photos={gift.photos} />
        </div>
      </section>

      {gift.letter && (
        <section id="letter" className="scroll-mt-16 px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-5xl gap-8 rounded-[34px] border border-[#E9DCD3] bg-everly-soft-pink/45 p-6 sm:p-10 lg:grid-cols-[220px_1fr] lg:p-14">
            <div>
              <div className="grid size-14 place-items-center rounded-full bg-everly-peach text-[#806457]"><LetterText size={22} /></div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#A27565]">A letter for you</p>
            </div>
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="whitespace-pre-wrap font-serif text-xl leading-9 text-[#5D4A41] sm:text-2xl sm:leading-10"
            >
              {gift.letter}
            </motion.p>
          </div>
        </section>
      )}

      {gift.surprise?.enabled && (
        <section id="surprise" className="scroll-mt-16 px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-everly-sage text-[#718276]"><Heart size={22} /></div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#A27565]">One small surprise</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">{gift.surprise.question}</h2>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setAnswer('yes')} aria-pressed={answer === 'yes'} className={`min-w-28 rounded-full px-6 py-3 text-sm font-semibold ${answer === 'yes' ? 'bg-everly-sage ring-2 ring-[#718276]/30' : 'bg-everly-sage/60 hover:bg-everly-sage'}`}>Yes</button>
              <button
                type="button"
                onClick={handleNoAnswer}
                aria-pressed={answer === 'no'}
                style={gift.surprise.noButtonEnabled
                  ? undefined
                  : {
                    transform: `translate(${noOffsets[noOffsetIndex].x}px, ${noOffsets[noOffsetIndex].y}px)`,
                  }}
                className={`min-w-28 rounded-full border border-everly-coral px-6 py-3 text-sm font-semibold transition ${answer === 'no' ? 'bg-everly-soft-pink' : 'bg-white hover:bg-everly-soft-pink'}`}
              >
                No
              </button>
            </div>
          </div>
        </section>
      )}

      <section id="thank-you" className="scroll-mt-16 px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-3xl text-center">
          {responseState === 'success' ? (
            <div role="status" className="rounded-[28px] border border-everly-sage bg-everly-sage/35 px-6 py-10">
              <p className="font-serif text-3xl">Your thank-you has been sent.</p>
              <p className="mt-2 text-sm text-[#817269]">Your response is safely connected to this gift.</p>
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A27565]">From you</p>
              <h2 className="mt-3 font-serif text-4xl text-[#4e4039]">Send a thank-you</h2>
              <div className="mx-auto mt-7 max-w-xl text-left">
                <label htmlFor="thankYou" className="mb-2 block text-sm font-semibold">Personal thank-you</label>
                <textarea
                  id="thankYou"
                  rows={5}
                  maxLength={2000}
                  value={thankYouMessage}
                  onChange={(event) => setThankYouMessage(event.target.value)}
                  placeholder="A few words to send back..."
                  className="w-full resize-y rounded-[22px] border border-[#DDD1C8] bg-white px-5 py-4 outline-none focus:border-everly-coral"
                />
                <div className="mt-2 text-right text-xs text-[#817269]">{thankYouMessage.length}/2000</div>
                {responseError && <p role="alert" className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{responseError}</p>}
                <div className="mt-5 text-center">
                  <Button type="button" disabled={responseState === 'loading'} onClick={submitResponse}>
                    <Send size={17} /> {responseState === 'loading' ? 'Sending...' : 'Send thank-you'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      <footer className="border-t border-[#E9DCD3] px-5 py-10 text-center text-sm text-[#817269]">
        Made with Everly
      </footer>
      <BackgroundMusicPlayer url={gift.audio?.url} startRequested={startMusic} />
    </main>
  )
}

function WebGLAlbum({ photos }) {
  const [supported] = useState(() => {
    try {
      const canvas = document.createElement('canvas')
      return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
    } catch {
      return false
    }
  })

  if (!supported) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Photo memory fallback">
        {photos?.map((photo, index) => (
          <article key={`${photo.url}-${index}`} className="overflow-hidden rounded-[24px] border border-[#E9DCD3] bg-white p-3">
            <img src={photo.url} alt="" className="h-72 w-full rounded-[18px] object-contain" />
            {photo.caption && <p className="px-2 py-3 text-sm text-[#817269]">{photo.caption}</p>}
          </article>
        ))}
      </div>
    )
  }

  return <PhotoOrbit3D photos={photos} />
}
