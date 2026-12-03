import { Outlet } from 'react-router-dom'
import Logo from '../components/common/Logo'
import Button from '../components/common/Button'
import { useAuth } from '../context/AuthContext'

export default function PublicLayout() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen overflow-hidden bg-everly-ivory">
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-2 sm:gap-4" aria-label="Primary navigation">
          {user ? (
            <Button to="/dashboard" variant="secondary" className="hidden sm:inline-flex">Dashboard</Button>
          ) : (
            <Button to="/login" variant="secondary" className="hidden sm:inline-flex">Log in</Button>
          )}
          <Button to={user ? '/dashboard' : '/signup'}>Create a gift</Button>
        </nav>
      </header>
      <Outlet />
      <footer className="border-t border-[#E9DCD3] bg-everly-ivory">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo />
          <p className="text-sm text-[#817269]">Private memories, made personal.</p>
        </div>
      </footer>
    </div>
  )
}
