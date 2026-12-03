import Logo from '../components/common/Logo'
import Button from '../components/common/Button'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-everly-ivory px-5 text-center">
      <div>
        <Logo />
        <p className="mt-16 text-xs font-semibold uppercase tracking-[0.2em] text-[#A27565]">404</p>
        <h1 className="mt-3 font-serif text-5xl text-[#4e4039]">This page wandered away.</h1>
        <p className="mt-4 text-[#817269]">The page you were looking for is no longer here.</p>
        <Button to="/" className="mt-7">Return home</Button>
      </div>
    </main>
  )
}
