
import { useState } from 'react'
import PhotoOrbit3D, { EVERLY_PALETTE } from '../components/gift/PhotoOrbit3D'

const photos = [
  {
    url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=900",
    caption: "Beautiful memories",
  },
  {
    url: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?w=900",
    caption: "The good old days",
  },
  {
    url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900",
    caption: "A special moment",
  },
  {
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900",
    caption: "Together",
  },
  {
    url: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900",
    caption: "Forever memories",
  },
];

export default function AlbumTest() {
  const [photoCount, setPhotoCount] = useState(10)
  const testPhotos = Array.from({ length: photoCount }, (_, index) => {
    const photo = photos[index % photos.length]
    return {
      ...photo,
      caption: index < photos.length ? photo.caption : `${photo.caption} · ${index + 1}`,
    }
  })

  return (
    <main
      className="min-h-screen bg-gradient-to-br from-[var(--everly-ivory)] via-[var(--everly-soft-pink)] to-[var(--everly-sage)] px-4 py-8 sm:px-8 sm:py-12"
      style={{
        color: EVERLY_PALETTE.readableInk,
        '--everly-ivory': EVERLY_PALETTE.ivory,
        '--everly-soft-pink': EVERLY_PALETTE.softPink,
        '--everly-sage': EVERLY_PALETTE.sage,
        '--everly-coral': EVERLY_PALETTE.coral,
        '--everly-peach': EVERLY_PALETTE.peach,
        '--everly-blush': EVERLY_PALETTE.blush,
        '--everly-taupe': EVERLY_PALETTE.taupe,
        '--everly-ink': EVERLY_PALETTE.readableInk,
      }}
    >
      <header className="mx-auto mb-7 max-w-5xl text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
          Everly · interactive album preview
        </p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">
          Our little universe
        </h1>
        <p className="mt-2 text-sm opacity-80">
          Every picture holds a memory. Drag to wander and tap a photo to bring it forward.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Choose test album size">
          {[1, 3, 6, 10].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setPhotoCount(count)}
              aria-pressed={photoCount === count}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition motion-reduce:transition-none ${
                photoCount === count
                  ? 'border-[var(--everly-coral)] bg-[var(--everly-peach)] text-[var(--everly-ink)]'
                  : 'border-[var(--everly-taupe)] bg-[var(--everly-ivory)]/75 text-[var(--everly-ink)] hover:bg-[var(--everly-blush)]'
              }`}
            >
              {count} {count === 1 ? 'photo' : 'photos'}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-6xl">
        <PhotoOrbit3D photos={testPhotos} />
      </div>
    </main>
  )
}
