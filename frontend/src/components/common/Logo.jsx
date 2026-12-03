import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2" aria-label="Everly home">
      <span className="grid size-9 place-items-center rounded-full bg-everly-peach text-[#655046]">
        <Heart size={17} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className={`font-serif text-[26px] leading-none ${light ? 'text-white' : 'text-[#4e4039]'}`}>
        Everly
      </span>
    </Link>
  )
}
