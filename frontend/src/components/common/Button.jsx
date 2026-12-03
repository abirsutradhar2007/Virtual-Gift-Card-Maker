import { Link } from 'react-router-dom'

const variants = {
  primary: 'bg-everly-peach text-[#4e4039] hover:bg-[#F0AD9A] border-everly-peach',
  sage: 'bg-everly-sage text-[#4e4039] hover:bg-everly-sky-sage border-everly-sage',
  secondary: 'bg-everly-ivory text-[#4e4039] hover:bg-everly-soft-pink border-everly-taupe',
  dark: 'bg-[#4e4039] text-white hover:bg-[#654f45] border-[#4e4039]',
}

export default function Button({ to, href, variant = 'primary', className = '', children, ...props }) {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F7062] disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`

  if (to) return <Link to={to} className={classes}>{children}</Link>
  if (href) return <a href={href} className={classes}>{children}</a>
  return <button className={classes} {...props}>{children}</button>
}
