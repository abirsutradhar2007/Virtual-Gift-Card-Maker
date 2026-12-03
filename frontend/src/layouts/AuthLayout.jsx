import { Navigate, Outlet } from 'react-router-dom'
import Logo from '../components/common/Logo'
import { useAuth } from '../context/AuthContext'

export default function AuthLayout() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="min-h-screen bg-everly-ivory" aria-label="Loading" />
  }
  if (user) return <Navigate to="/dashboard" replace />

  return (
    <main className="grid min-h-screen bg-everly-ivory lg:grid-cols-[1fr_0.92fr]">
      <section className="relative hidden overflow-hidden bg-everly-soft-pink lg:block">
        <div className="absolute -left-24 -top-24 size-80 rounded-full border border-everly-coral/50" />
        <div className="absolute bottom-12 right-10 size-56 rounded-full bg-everly-sage/70" />
        <div className="relative flex h-full flex-col justify-between px-12 py-10">
          <Logo />
          <blockquote className="max-w-md pb-16">
            <p className="font-serif text-5xl leading-[1.12] text-[#4e4039]">
              Make a memory feel like it was made just for them.
            </p>
            <p className="mt-5 text-sm text-[#817269]">A private place for photos, words and little surprises.</p>
          </blockquote>
        </div>
      </section>
      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:justify-center">
        <div className="mb-10 lg:hidden"><Logo /></div>
        <Outlet />
      </section>
    </main>
  )
}
