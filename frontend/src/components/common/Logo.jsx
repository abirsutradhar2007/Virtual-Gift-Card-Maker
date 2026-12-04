
import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ to = '/', light = false }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-2.5"
      aria-label="Everly — crafted by Abir"
    >
      <span className="grid size-10 place-items-center rounded-full bg-everly-peach text-[#655046] transition-transform duration-300 group-hover:rotate-[-8deg]">
        <Heart size={18} strokeWidth={2} aria-hidden="true" />
      </span>

      <span className="flex flex-col gap-1">
        <span
          className={`font-serif text-[26px] leading-none tracking-tight ${
            light ? 'text-white' : 'text-[#4e4039]'
          }`}
        >
          Everly
        </span>

        <span
          className={`flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.18em] ${
            light ? 'text-white/70' : 'text-[#927d70]'
          }`}
        >
          <span className="h-px w-3 bg-current opacity-60" />
          Crafted by Abir
        </span>
      </span>
    </Link>
  )
}
