import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'

export default function BackgroundMusicPlayer({ url, startRequested = false }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.65)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!url || !startRequested || !audioRef.current) return
    setLoading(true)
    setError('')
    audioRef.current.play()
      .then(() => setPlaying(true))
      .catch(() => {
        setPlaying(false)
        setError('Press play to start the background music.')
      })
  }, [url, startRequested])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  if (!url) return null

  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio) return
    setError('')
    setLoading(true)
    if (playing) {
      audio.pause()
      setPlaying(false)
      setLoading(false)
      return
    }
    try {
      await audio.play()
      setPlaying(true)
    } catch {
      setError('Music playback could not start in this browser.')
    } finally {
      setLoading(false)
    }
  }

  const toggleMute = () => {
    const nextMuted = !muted
    setMuted(nextMuted)
    if (audioRef.current) audioRef.current.muted = nextMuted
  }

  return (
    <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-everly-taupe/50 bg-everly-ivory/95 px-3 py-2 shadow-[0_12px_35px_rgba(78,64,57,0.16)] backdrop-blur-md">
      <audio
        ref={audioRef}
        src={url}
        loop
        preload="metadata"
        onLoadStart={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onError={() => {
          setLoading(false)
          setError('The background music could not be loaded.')
        }}
      />
      <button type="button" onClick={togglePlayback} className="grid size-10 place-items-center rounded-full bg-everly-peach text-[#4e4039]" aria-label={playing ? 'Pause background music' : 'Play background music'}>
        {playing ? <Pause size={17} /> : <Play size={17} />}
      </button>
      {loading && <span className="sr-only" role="status">Loading background music</span>}
      <button type="button" onClick={toggleMute} className="grid size-9 place-items-center rounded-full text-[#817269]" aria-label={muted ? 'Unmute background music' : 'Mute background music'}>
        {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={volume}
        onChange={(event) => setVolume(Number(event.target.value))}
        className="hidden w-20 accent-[#E8B6A9] sm:block"
        aria-label="Music volume"
      />
      {error && <span className="max-w-44 text-xs text-red-700">{error}</span>}
    </div>
  )
}
