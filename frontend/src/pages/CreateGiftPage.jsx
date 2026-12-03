import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Eye,
  Heart,
  ImagePlus,
  LetterText,
  Music2,
  Pause,
  Play,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import Button from '../components/common/Button'
import FormField from '../components/common/FormField'
import { createGift } from '../services/giftService'

const schema = z.object({
  title: z.string().trim().min(1, 'Gift title is required.').max(120, 'Keep the title under 120 characters.'),
  recipientName: z.string().trim().min(1, 'Recipient name is required.').max(100, 'Keep the name under 100 characters.'),
  wishStatement: z.string().trim().max(300, 'Keep the wish under 300 characters.'),
  letter: z.string().trim().max(10000, 'Keep the letter under 10,000 characters.'),
  surpriseEnabled: z.boolean(),
  surpriseQuestion: z.string().max(500, 'Keep the question under 500 characters.'),
  noButtonEnabled: z.boolean(),
})

const steps = [
  { id: 'cover', label: 'Cover', icon: ImagePlus },
  { id: 'photos', label: 'Memories', icon: Heart },
  { id: 'letter', label: 'Letter', icon: LetterText },
  { id: 'music', label: 'Music', icon: Music2 },
  { id: 'surprise', label: 'Surprise', icon: SparkleIcon },
]

function SparkleIcon({ size = 18 }) {
  return <Heart size={size} />
}

function createPreviewUrl(file) {
  return file ? URL.createObjectURL(file) : ''
}

export default function CreateGiftPage() {
  const [activeStep, setActiveStep] = useState(0)
  const [heroFile, setHeroFile] = useState(null)
  const [heroPreview, setHeroPreview] = useState('')
  const [photos, setPhotos] = useState([])
  const [audioFile, setAudioFile] = useState(null)
  const [audioPreview, setAudioPreview] = useState('')
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [success, setSuccess] = useState(null)
  const [submitError, setSubmitError] = useState('')
  const [fileError, setFileError] = useState('')
  const audioRef = useRef(null)

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      recipientName: '',
      wishStatement: '',
      letter: '',
      surpriseEnabled: false,
      surpriseQuestion: '',
      noButtonEnabled: true,
    },
  })

  const values = watch()
  const heroUrl = heroPreview || ''

  useEffect(() => () => {
    if (heroPreview) URL.revokeObjectURL(heroPreview)
  }, [heroPreview])

  useEffect(() => () => {
    if (audioPreview) URL.revokeObjectURL(audioPreview)
  }, [audioPreview])

  const handleHero = (event) => {
    setFileError('')
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFileError('Choose a JPEG, PNG or WebP image.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setFileError('The hero image must be 8 MB or smaller.')
      return
    }
    if (heroPreview) URL.revokeObjectURL(heroPreview)
    setHeroFile(file)
    setHeroPreview(createPreviewUrl(file))
  }

  const removeHero = () => {
    if (heroPreview) URL.revokeObjectURL(heroPreview)
    setHeroFile(null)
    setHeroPreview('')
  }

  const handlePhotos = (event) => {
    setFileError('')
    const selected = Array.from(event.target.files ?? [])
    if (photos.length + selected.length > 10) {
      setFileError('A gift can include no more than 10 photos.')
      return
    }
    const next = []
    for (const file of selected) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setFileError('Photos must be JPEG, PNG or WebP images.')
        return
      }
      if (file.size > 8 * 1024 * 1024) {
        setFileError('Each photo must be 8 MB or smaller.')
        return
      }
      next.push({ id: crypto.randomUUID(), file, caption: '', previewUrl: createPreviewUrl(file) })
    }
    setPhotos((current) => [...current, ...next])
    event.target.value = ''
  }

  const removePhoto = (id) => {
    setPhotos((current) => {
      const removed = current.find((photo) => photo.id === id)
      if (removed) URL.revokeObjectURL(removed.previewUrl)
      return current.filter((photo) => photo.id !== id)
    })
  }

  const updateCaption = (id, caption) => {
    setPhotos((current) => current.map((photo) => photo.id === id ? { ...photo, caption } : photo))
  }

  const movePhoto = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= photos.length) return
    setPhotos((current) => {
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const handleAudio = (event) => {
    setFileError('')
    const file = event.target.files?.[0]
    if (!file) return
    if (file.type !== 'audio/mpeg' && !file.name.toLowerCase().endsWith('.mp3')) {
      setFileError('Background music must be an MP3 file.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setFileError('The audio file must be 8 MB or smaller.')
      return
    }
    if (audioPreview) URL.revokeObjectURL(audioPreview)
    setAudioPlaying(false)
    setAudioFile(file)
    setAudioPreview(createPreviewUrl(file))
  }

  const removeAudio = () => {
    if (audioPreview) URL.revokeObjectURL(audioPreview)
    setAudioFile(null)
    setAudioPreview('')
    setAudioPlaying(false)
  }

  const toggleAudio = () => {
    if (!audioRef.current) return
    if (audioPlaying) {
      audioRef.current.pause()
      setAudioPlaying(false)
    } else {
      audioRef.current.play()
        .then(() => setAudioPlaying(true))
        .catch(() => setFileError('The selected MP3 could not be played.'))
    }
  }

  const validateBeforeSubmit = () => {
    setFileError('')
    if (!heroFile) return 'Upload one hero cover image.'
    if (photos.length < 1) return 'Add at least one photograph.'
    const missingCaption = photos.find((photo) => !photo.caption.trim())
    if (missingCaption) return 'Add a caption for every photograph.'
    if (values.surpriseEnabled && !values.surpriseQuestion.trim()) return 'Enter the surprise question.'
    return ''
  }

  const onSubmit = async (textValues) => {
    setSubmitError('')
    const mediaError = validateBeforeSubmit()
    if (mediaError) {
      setFileError(mediaError)
      if (!heroFile) setActiveStep(0)
      else if (photos.length < 1) setActiveStep(1)
      else if (values.surpriseEnabled && !values.surpriseQuestion.trim()) setActiveStep(4)
      return
    }

    const formData = new FormData()
    formData.append('title', textValues.title)
    formData.append('recipientName', textValues.recipientName)
    formData.append('wishStatement', textValues.wishStatement)
    formData.append('photoCaptions', JSON.stringify(photos.map((photo) => photo.caption.trim())))
    formData.append('letter', textValues.letter)
    formData.append('surpriseEnabled', String(textValues.surpriseEnabled))
    formData.append('surpriseQuestion', textValues.surpriseEnabled ? textValues.surpriseQuestion : '')
    formData.append('noButtonEnabled', String(textValues.noButtonEnabled))
    formData.append('heroImage', heroFile)
    photos.forEach((photo) => formData.append('photos', photo.file))
    if (audioFile) formData.append('audio', audioFile)

    try {
      const result = await createGift(formData)
      setSuccess(result)
    } catch (error) {
      setSubmitError(error.response?.data?.error?.message || 'We could not create the gift. Check your connection and try again.')
    }
  }

  const copyText = async (text) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const input = document.createElement('textarea')
      input.value = text
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.appendChild(input)
      input.select()
      document.execCommand?.('copy')
      input.remove()
    }
  }

  if (success) {
    return (
      <>
        <SuccessScreen
          success={success}
          copyText={copyText}
          onPreview={() => setPreviewOpen(true)}
        />
        {previewOpen && (
          <PreviewModal
            values={values}
            heroUrl={heroUrl}
            photos={photos}
            audioFile={audioFile}
            onClose={() => setPreviewOpen(false)}
          />
        )}
      </>
    )
  }

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-8 sm:py-10">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A27565]">Gift maker</p>
          <h1 className="mt-2 font-serif text-4xl text-[#4e4039] sm:text-5xl">Create a gift</h1>
        </div>
        <Button type="button" variant="secondary" onClick={() => setPreviewOpen(true)}><Eye size={17} /> Preview gift</Button>
      </div>

      <div className="mb-6 rounded-2xl border border-[#E9DCD3] bg-white p-2">
        <nav className="grid grid-cols-5 gap-1" aria-label="Gift creation sections">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(index)}
                className={`flex min-h-14 items-center justify-center gap-2 rounded-xl px-2 text-xs font-semibold sm:text-sm ${activeStep === index ? 'bg-everly-soft-pink text-[#4e4039]' : 'text-[#817269] hover:bg-[#FAF3ED]'}`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{step.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {fileError && <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{fileError}</div>}
      {submitError && <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</div>}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="rounded-[28px] border border-[#E9DCD3] bg-white p-5 sm:p-8">
            {activeStep === 0 && (
              <CoverSection
                register={register}
                errors={errors}
                watch={watch}
                heroPreview={heroPreview}
                handleHero={handleHero}
                removeHero={removeHero}
              />
            )}
            {activeStep === 1 && (
              <PhotosSection photos={photos} handlePhotos={handlePhotos} updateCaption={updateCaption} removePhoto={removePhoto} movePhoto={movePhoto} />
            )}
            {activeStep === 2 && <LetterSection register={register} errors={errors} watch={watch} />}
            {activeStep === 3 && (
              <MusicSection
                audioFile={audioFile}
                audioPreview={audioPreview}
                audioRef={audioRef}
                audioPlaying={audioPlaying}
                handleAudio={handleAudio}
                removeAudio={removeAudio}
                toggleAudio={toggleAudio}
                setAudioPlaying={setAudioPlaying}
              />
            )}
            {activeStep === 4 && <SurpriseSection register={register} watch={watch} setValue={setValue} errors={errors} />}

            <div className="mt-8 flex items-center justify-between border-t border-[#E9DCD3] pt-6">
              <Button type="button" variant="secondary" disabled={activeStep === 0} onClick={() => setActiveStep((step) => step - 1)}>
                <ArrowLeft size={17} /> Back
              </Button>
              {activeStep < steps.length - 1 ? (
                <Button type="button" onClick={() => setActiveStep((step) => step + 1)}>Continue <ArrowRight size={17} /></Button>
              ) : (
                <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating gift...' : 'Create gift'}</Button>
              )}
            </div>
          </div>

          <aside className="hidden xl:block">
            <GiftPreview values={values} heroUrl={heroUrl} photos={photos} audioFile={audioFile} compact />
          </aside>
        </div>
      </form>

      {previewOpen && (
        <PreviewModal
          values={values}
          heroUrl={heroUrl}
          photos={photos}
          audioFile={audioFile}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  )
}

function CoverSection({ register, errors, watch, heroPreview, handleHero, removeHero }) {
  const wishStatement = watch('wishStatement') || ''
  return (
    <div>
      <SectionHeading number="01" title="The opening cover" copy="This is the first view of the gift." />
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <FormField label="Gift title" id="title" placeholder="Our favorite chapter" error={errors.title?.message} {...register('title')} />
        <FormField label="Recipient name" id="recipientName" placeholder="For someone special" error={errors.recipientName?.message} {...register('recipientName')} />
      </div>
      <div className="mt-7">
        <label className="mb-3 block text-sm font-semibold text-[#4e4039]">Hero cover image <span className="text-[#A27565]">*</span></label>
        {heroPreview ? (
          <div className="relative h-72 overflow-hidden rounded-[26px] bg-everly-soft-pink">
            <img src={heroPreview} alt="Hero cover preview" className="h-full w-full object-contain" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#4e4039]/70 to-transparent px-6 pb-6 pt-16">
              <p className="font-serif text-2xl text-white">{watch('recipientName') || 'Your recipient'}</p>
              {wishStatement && <p className="mt-2 max-w-md whitespace-pre-line text-sm leading-6 text-white/95">{wishStatement}</p>}
            </div>
            <button type="button" onClick={removeHero} className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/90 text-[#4e4039] shadow" aria-label="Remove hero image"><Trash2 size={18} /></button>
          </div>
        ) : (
          <label className="grid h-72 cursor-pointer place-items-center rounded-[26px] border-2 border-dashed border-everly-coral bg-everly-soft-pink/50 text-center">
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleHero} className="sr-only" />
            <span>
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-white text-[#A27565]"><Upload size={22} /></span>
              <span className="mt-4 block font-semibold text-[#4e4039]">Choose a cover image</span>
              <span className="mt-1 block text-xs text-[#817269]">JPEG, PNG or WebP · up to 8 MB</span>
            </span>
          </label>
        )}
        {heroPreview && (
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#7C6257]">
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleHero} className="sr-only" />
            Replace image
          </label>
        )}
      </div>
      <div className="mt-7">
        <FormField
          label="Wish statement"
          id="wishStatement"
          as="textarea"
          placeholder="Write the few lines that tell them how much this moment means..."
          {...register('wishStatement')}
          error={errors.wishStatement?.message}
          hint={`${wishStatement.length}/300 characters · 2–3 short lines`}
        />
      </div>
    </div>
  )
}

function PhotosSection({ photos, handlePhotos, updateCaption, removePhoto, movePhoto }) {
  return (
    <div>
      <SectionHeading number="02" title="Photo memories" copy="Each photograph carries its own words." />
      <div className="mt-7 flex items-center justify-between">
        <p className="text-sm text-[#817269]">{photos.length}/10 photographs</p>
        {photos.length < 10 && (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-everly-sage px-4 py-2 text-sm font-semibold text-[#4e4039]">
            <Upload size={16} />
            Add photos
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handlePhotos} className="sr-only" />
          </label>
        )}
      </div>
      {photos.length === 0 ? (
        <label className="mt-5 grid min-h-72 cursor-pointer place-items-center rounded-[26px] border-2 border-dashed border-everly-sky-sage bg-everly-sage/25 text-center">
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handlePhotos} className="sr-only" />
          <span>
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-white text-[#78877A]"><ImagePlus size={22} /></span>
            <span className="mt-4 block font-semibold text-[#4e4039]">Upload 1–10 photographs</span>
            <span className="mt-1 block text-xs text-[#817269]">JPEG, PNG or WebP · up to 8 MB each</span>
          </span>
        </label>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {photos.map((photo, index) => (
            <article key={photo.id} className="rounded-[22px] border border-[#E9DCD3] p-3">
              <div className="relative h-44 overflow-hidden rounded-2xl">
                <img src={photo.previewUrl} alt={`Memory ${index + 1}`} className="h-full w-full object-cover" />
                <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#4e4039]">{index + 1}</div>
              </div>
              <label htmlFor={`caption-${photo.id}`} className="mt-3 block text-xs font-semibold text-[#817269]">Caption for photo {index + 1}</label>
              <input
                id={`caption-${photo.id}`}
                value={photo.caption}
                maxLength={300}
                onChange={(event) => updateCaption(photo.id, event.target.value)}
                placeholder="A moment I'll always keep..."
                className="mt-2 min-h-11 w-full rounded-xl border border-[#DDD1C8] bg-white px-3 text-sm outline-none focus:border-everly-coral"
              />
              <div className="mt-3 flex justify-end gap-1">
                <button type="button" onClick={() => movePhoto(index, -1)} disabled={index === 0} className="grid size-9 place-items-center rounded-full hover:bg-everly-soft-pink disabled:opacity-30" aria-label="Move photo earlier"><ArrowLeft size={16} /></button>
                <button type="button" onClick={() => movePhoto(index, 1)} disabled={index === photos.length - 1} className="grid size-9 place-items-center rounded-full hover:bg-everly-soft-pink disabled:opacity-30" aria-label="Move photo later"><ArrowRight size={16} /></button>
                <button type="button" onClick={() => removePhoto(photo.id)} className="grid size-9 place-items-center rounded-full text-red-700 hover:bg-red-50" aria-label="Remove photo"><Trash2 size={16} /></button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

function LetterSection({ register, errors, watch }) {
  const letter = watch('letter') || ''
  return (
    <div>
      <SectionHeading number="03" title="Your personal letter" copy="The words they can return to whenever they need." />
      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_0.75fr]">
        <div>
          <label htmlFor="letter" className="mb-3 block text-sm font-semibold text-[#4e4039]">Letter <span className="font-normal text-[#817269]">(optional)</span></label>
          <textarea
            id="letter"
            rows={16}
            maxLength={10000}
            placeholder={"Dear you,\n\nThere are some things I wanted you to know..."}
            className="w-full resize-y rounded-[22px] border border-[#DDD1C8] bg-everly-ivory/40 px-5 py-4 font-serif text-lg leading-8 text-[#4e4039] outline-none focus:border-everly-coral"
            {...register('letter')}
          />
          {errors.letter && <p className="mt-2 text-sm text-red-700">{errors.letter.message}</p>}
          <p className="mt-2 text-right text-xs text-[#817269]">{letter.length}/10,000 characters</p>
        </div>
        <div className="rounded-[24px] border border-[#E9DCD3] bg-everly-soft-pink/40 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A27565]">Letter preview</p>
          <p className="mt-5 whitespace-pre-wrap font-serif text-lg leading-8 text-[#5D4A41]">{letter || 'Your letter will appear here.'}</p>
        </div>
      </div>
    </div>
  )
}

function MusicSection({ audioFile, audioPreview, audioRef, audioPlaying, handleAudio, removeAudio, toggleAudio, setAudioPlaying }) {
  return (
    <div>
      <SectionHeading number="04" title="Background music" copy="Choose a song that makes this memory feel even more special." />
      <div className="mt-7">
        {audioFile ? (
          <div className="rounded-[24px] border border-[#E9DCD3] bg-everly-sage/20 p-5">
            <div className="flex items-center gap-4">
              <button type="button" onClick={toggleAudio} className="grid size-14 shrink-0 place-items-center rounded-full bg-everly-peach text-[#4e4039]" aria-label={audioPlaying ? 'Pause music' : 'Play music'}>
                {audioPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#4e4039]">{audioFile.name}</p>
                <p className="mt-1 text-xs text-[#817269]">{(audioFile.size / 1024 / 1024).toFixed(2)} MB · MP3</p>
              </div>
              <button type="button" onClick={removeAudio} className="grid size-10 place-items-center rounded-full text-[#817269] hover:bg-white" aria-label="Remove music"><Trash2 size={17} /></button>
            </div>
            <audio ref={audioRef} src={audioPreview} onEnded={() => setAudioPlaying(false)} preload="metadata" />
            <label className="mt-4 inline-flex cursor-pointer text-sm font-semibold text-[#7C6257]">
              <input type="file" accept=".mp3,audio/mpeg" onChange={handleAudio} className="sr-only" />
              Replace music
            </label>
          </div>
        ) : (
          <label className="grid min-h-64 cursor-pointer place-items-center rounded-[26px] border-2 border-dashed border-everly-sky-sage bg-everly-sage/20 text-center">
            <input type="file" accept=".mp3,audio/mpeg" onChange={handleAudio} className="sr-only" />
            <span>
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-white text-[#78877A]"><Music2 size={22} /></span>
              <span className="mt-4 block font-semibold text-[#4e4039]">Choose background music</span>
              <span className="mt-1 block text-xs text-[#817269]">MP3 only · up to 8 MB · optional</span>
            </span>
          </label>
        )}
      </div>
    </div>
  )
}

function SurpriseSection({ register, watch, setValue, errors }) {
  const enabled = watch('surpriseEnabled')
  const noEnabled = watch('noButtonEnabled')
  return (
    <div>
      <SectionHeading number="05" title="A little surprise" copy="Add an optional Yes/No moment for the recipient." />
      <div className="mt-7 rounded-[24px] border border-[#E9DCD3] bg-everly-soft-pink/35 p-5">
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block font-semibold text-[#4e4039]">Include a surprise question</span>
            <span className="mt-1 block text-sm text-[#817269]">You can leave this off.</span>
          </span>
          <input type="checkbox" {...register('surpriseEnabled')} className="size-5 accent-[#E8B6A9]" />
        </label>
      </div>
      {enabled && (
        <div className="mt-5 space-y-5">
          <FormField label="Question" id="surpriseQuestion" placeholder="Would you make this memory with me again?" error={errors.surpriseQuestion?.message} {...register('surpriseQuestion')} />
          <label className="flex items-center justify-between rounded-2xl border border-[#E9DCD3] px-4 py-3">
            <span className="text-sm font-semibold text-[#4e4039]">Allow a “No” response</span>
            <input type="checkbox" checked={noEnabled} onChange={(event) => setValue('noButtonEnabled', event.target.checked)} className="size-5 accent-[#E8B6A9]" />
          </label>
          <div className="flex gap-3">
            <span className="rounded-full bg-everly-sage px-5 py-2 text-sm font-semibold">Yes</span>
            {noEnabled && <span className="rounded-full border border-everly-coral px-5 py-2 text-sm font-semibold">No</span>}
          </div>
        </div>
      )}
    </div>
  )
}

function SectionHeading({ number, title, copy }) {
  return (
    <div className="flex gap-4 border-b border-[#E9DCD3] pb-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-everly-sage text-sm font-bold text-[#4e4039]">{number}</span>
      <div>
        <h2 className="font-serif text-3xl text-[#4e4039]">{title}</h2>
        <p className="mt-1 text-sm text-[#817269]">{copy}</p>
      </div>
    </div>
  )
}

function GiftPreview({ values, heroUrl, photos, audioFile, compact = false }) {
  return (
    <div className={`sticky top-6 overflow-hidden rounded-[30px] border border-[#E9DCD3] bg-everly-soft-pink p-3 shadow-[0_20px_50px_rgba(116,89,75,0.12)] ${compact ? '' : ''}`}>
      <div className="overflow-hidden rounded-[23px] bg-everly-ivory">
        <div className={`relative ${compact ? 'h-72' : 'h-80'}`}>
          {heroUrl ? <img src={heroUrl} alt="Gift hero preview" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center bg-everly-sage/40"><ImagePlus size={30} className="text-[#91A096]" /></div>}
          <div className="absolute inset-0 bg-gradient-to-t from-[#4e4039]/75 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.16em]">{values.title || 'Your gift title'}</p>
            <p className="mt-1 font-serif text-3xl">For {values.recipientName || 'someone special'}</p>
            {values.wishStatement && <p className="mt-2 whitespace-pre-line text-sm leading-6 text-white/95">{values.wishStatement}</p>}
          </div>
        </div>
        <div className="p-4">
          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {photos.slice(0, 3).map((photo, index) => (
                <div key={photo.id}>
                  <img src={photo.previewUrl} alt="" className="h-20 w-full rounded-xl object-cover" />
                  {photo.caption && <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-[#817269]">{photo.caption}</p>}
                </div>
              ))}
            </div>
          )}
          {values.letter && <p className="mt-4 line-clamp-4 whitespace-pre-wrap font-serif text-sm leading-6 text-[#5D4A41]">{values.letter}</p>}
          {audioFile && <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#817269]"><Music2 size={14} /> Background music selected</p>}
          {values.surpriseEnabled && (
            <div className="mt-4 rounded-2xl bg-everly-soft-pink p-3 text-center">
              <p className="font-serif text-sm text-[#4e4039]">{values.surpriseQuestion || 'Your surprise question'}</p>
              <div className="mt-2 flex justify-center gap-2 text-xs font-semibold"><span>Yes</span>{values.noButtonEnabled && <span>No</span>}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function PreviewModal({ onClose, ...previewProps }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#4e4039]/35 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Gift preview">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto">
        <button type="button" onClick={onClose} className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white shadow" aria-label="Close preview"><X size={18} /></button>
        <GiftPreview {...previewProps} />
      </div>
    </div>
  )
}

function SuccessScreen({ success, copyText, onPreview }) {
  const gift = success.gift
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="overflow-hidden rounded-[32px] border border-[#E9DCD3] bg-white">
        <div className="bg-everly-sage/60 px-6 py-10 text-center sm:px-10">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-white text-[#718276]"><Check size={28} /></div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#718276]">Gift created</p>
          <h1 className="mt-2 font-serif text-4xl text-[#4e4039]">{gift.title}</h1>
          <p className="mt-2 text-[#817269]">For {gift.recipientName}</p>
        </div>
        <div className="space-y-5 p-6 sm:p-10">
          <ShareField label="Shareable gift link" value={gift.shareUrl} onCopy={() => copyText(gift.shareUrl)} />
          <ShareField label="Six-digit access code" value={success.accessCode} onCopy={() => copyText(success.accessCode)} />
          <p className="rounded-2xl bg-everly-soft-pink/60 px-4 py-3 text-sm leading-6 text-[#817269]">
            Share both the gift link and access code. The recipient will need both to open the gift.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" onClick={onPreview}><Eye size={17} /> Open preview</Button>
            <Button to="/dashboard" variant="secondary">Go to dashboard</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ShareField({ label, value, onCopy }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await onCopy()
    setCopied(true)
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-[#4e4039]">{label}</label>
      <div className="flex gap-2">
        <input readOnly value={value || ''} className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[#DDD1C8] bg-everly-ivory px-4 text-sm text-[#4e4039]" />
        <button type="button" onClick={handleCopy} className="grid size-12 shrink-0 place-items-center rounded-2xl bg-everly-peach text-[#4e4039]" aria-label={`Copy ${label}`}>{copied ? <Check size={18} /> : <Copy size={18} />}</button>
      </div>
    </div>
  )
}
