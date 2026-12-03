import { useState } from 'react'
import { Menu, X, LayoutDashboard, Gift, LogOut } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import Logo from '../components/common/Logo'
import { useAuth } from '../context/AuthContext'

export default function DashboardLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/gifts/new', label: 'Create gift', icon: Gift },
  ]

  return (
    <div className="min-h-screen bg-everly-ivory">
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-[#E9DCD3] bg-white px-5 py-6 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between">
          <Logo to="/dashboard" />
          <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full text-[#817269] lg:hidden" aria-label="Close navigation">
            <X size={20} />
          </button>
        </div>
        <nav className="mt-10 space-y-2" aria-label="Dashboard navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-everly-soft-pink text-[#4e4039]' : 'text-[#817269] hover:bg-[#FAF3ED]'}`}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-6 left-5 right-5 border-t border-[#E9DCD3] pt-5">
          <div className="mb-4 px-2">
            <p className="truncate text-sm font-semibold text-[#4e4039]">{user?.displayName || 'Everly maker'}</p>
            <p className="truncate text-xs text-[#817269]">{user?.email}</p>
          </div>
          <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-[#817269] hover:bg-[#FAF3ED]">
            <LogOut size={18} /> Log out
          </button>
        </div>
      </aside>
      {open && <button type="button" className="fixed inset-0 z-30 bg-[#4e4039]/20 lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation overlay" />}
      <div className="lg:pl-72">
        <header className="flex h-20 items-center justify-between border-b border-[#E9DCD3] bg-everly-ivory/95 px-5 backdrop-blur sm:px-8">
          <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full border border-[#DDD1C8] lg:hidden" aria-label="Open navigation">
            <Menu size={20} />
          </button>
          <div className="ml-auto hidden items-center gap-2 text-sm text-[#817269] sm:flex">
            <Gift size={16} /> Maker workspace
          </div>
        </header>
        <main><Outlet /></main>
      </div>
    </div>
  )
}
