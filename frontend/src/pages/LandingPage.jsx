import { ArrowRight, Camera, CirclePlay, Heart, LetterText, LockKeyhole, Music2, Sparkles, Images } from 'lucide-react'
import Button from '../components/common/Button'

const steps = [
  ['01', 'Create your gift', 'Choose a cover that sets the feeling before the first memory appears.'],
  ['02', 'Make it personal', 'Add photographs, captions, a letter, music and a surprise question.'],
  ['03', 'Share privately', 'Send a unique gift link with a six-digit access code.'],
]

const features = [
  [Images, 'Personal hero cover', 'Begin with an image that belongs to your story.'],
  [Camera, 'Captioned photo memories', 'Give every photograph the words it deserves.'],
  [Sparkles, 'Interactive 3D album', 'Let memories unfold in a playful, tactile keepsake.'],
  [LetterText, 'Personal letter', 'Write something long, honest and entirely yours.'],
  [Music2, 'Background music', 'Set the mood with a song that means something.'],
  [Heart, 'Surprise question', 'Add an optional Yes/No moment for a little delight.'],
  [LockKeyhole, 'Private sharing', 'Share through a unique link and access code.'],
]

export default function LandingPage() {
  return (
    <>
      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:min-h-[680px] lg:grid-cols-[0.92fr_1.08fr] lg:pb-24 lg:pt-8">
        <div className="relative z-10 max-w-xl">
          <p className="mb-5 inline-flex items-center rounded-full border border-everly-coral/60 bg-white/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#756158]">
            A gift that keeps a feeling
          </p>
          <h1 className="font-serif text-5xl leading-[1.02] text-[#4e4039] sm:text-6xl lg:text-[78px]">
            Turn your memories into a <span className="italic text-[#C78270]">little world</span> of love.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#817269] sm:text-lg">
            Create a private digital gift with your photographs, heartfelt words and a moment of surprise.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/signup" className="px-6">Create a gift <ArrowRight size={17} /></Button>
            <Button href="#how-it-works" variant="secondary" className="px-6"><CirclePlay size={17} /> See how it works</Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[620px] lg:mx-0 lg:ml-auto">
          <div className="absolute -left-10 top-16 size-32 rounded-full bg-everly-sage/75 blur-[1px]" />
          <div className="absolute -right-8 bottom-10 size-44 rounded-full border border-everly-coral/60" />
          <div className="relative rotate-[-2deg] rounded-[36px] border border-white/80 bg-everly-soft-pink p-4 shadow-[0_30px_80px_rgba(116,89,75,0.16)] sm:p-6">
            <div className="overflow-hidden rounded-[26px] bg-everly-ivory">
              <div className="relative h-64 sm:h-80">
                <img src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1200&q=85" alt="A couple sharing a quiet moment" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#4e4039]/35 to-transparent" />
                <p className="absolute bottom-5 left-6 font-serif text-3xl text-white">For Maya</p>
              </div>
              <div className="grid grid-cols-[1fr_0.9fr] gap-3 p-4 sm:p-5">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    'https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=500&q=80',
                    'https://images.unsplash.com/photo-1523438097201-512ae7d59c44?auto=format&fit=crop&w=500&q=80',
                  ].map((src, index) => (
                    <img key={src} src={src} alt={index === 0 ? 'Shared happy memory' : 'A favorite moment'} className="h-32 w-full rounded-2xl object-cover sm:h-40" />
                  ))}
                </div>
                <div className="flex flex-col justify-between rounded-2xl border border-everly-blush bg-everly-ivory p-4 sm:p-5">
                  <p className="font-serif text-lg leading-6 text-[#5D4A41] sm:text-xl">“Every ordinary day became a favorite memory with you.”</p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A8175]">With all my love</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-[#E9DCD3] bg-white/60 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-12 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A27565]">How Everly works</p>
            <h2 className="mt-3 font-serif text-4xl text-[#4e4039] sm:text-5xl">From your heart, in three simple steps.</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {steps.map(([number, title, copy]) => (
              <article key={number} className="rounded-[28px] border border-[#E9DCD3] bg-everly-ivory p-7">
                <span className="grid size-11 place-items-center rounded-full bg-everly-sage text-sm font-bold text-[#4e4039]">{number}</span>
                <h3 className="mt-8 font-serif text-2xl text-[#4e4039]">{title}</h3>
                <p className="mt-3 leading-7 text-[#817269]">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-12 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A27565]">Made personal</p>
            <h2 className="mx-auto mt-3 max-w-2xl font-serif text-4xl text-[#4e4039] sm:text-5xl">Everything that makes it feel like them.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([Icon, title, copy], index) => (
              <article key={title} className={`rounded-[26px] border border-[#E9DCD3] p-6 ${index === features.length - 1 ? 'sm:col-span-2 lg:col-span-1' : ''} ${index % 3 === 1 ? 'bg-everly-sage/55' : 'bg-white/70'}`}>
                <div className="grid size-11 place-items-center rounded-full bg-everly-soft-pink text-[#806457]"><Icon size={20} /></div>
                <h3 className="mt-5 font-serif text-xl text-[#4e4039]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#817269]">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[36px] bg-everly-peach px-6 py-12 sm:px-12 lg:grid-cols-[1fr_auto] lg:items-center lg:px-16">
          <div>
            <h2 className="font-serif text-4xl text-[#4e4039] sm:text-5xl">Make someone feel unforgettable.</h2>
            <p className="mt-4 max-w-xl text-[#6E5B52]">Start a private gift filled with the moments and words that matter.</p>
          </div>
          <Button to="/signup" variant="dark" className="mt-8 w-full lg:mt-0 lg:w-auto lg:min-w-44">Create a gift</Button>
        </div>
      </section>
    </>
  )
}
