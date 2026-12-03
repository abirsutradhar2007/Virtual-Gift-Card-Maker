import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import FormField from '../components/common/FormField'
import Button from '../components/common/Button'
import { useAuth } from '../context/AuthContext'
import { getFirebaseAuthError } from '../lib/firebaseErrors'
import useRedirectAfterAuth from '../hooks/useRedirectAfterAuth'

const schema = z.object({
  email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
})

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState('')
  const { login, isFirebaseConfigured } = useAuth()
  const redirectAfterAuth = useRedirectAfterAuth()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (values) => {
    setServerError('')
    try {
      await login(values.email, values.password)
      redirectAfterAuth()
    } catch (error) {
      setServerError(getFirebaseAuthError(error))
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A27565]">Welcome back</p>
      <h1 className="mt-3 font-serif text-4xl text-[#4e4039] sm:text-5xl">Log in to Everly</h1>
      <p className="mt-3 text-sm text-[#817269]">Continue creating and sharing your gifts.</p>

      {!isFirebaseConfigured && (
        <div role="alert" className="mt-6 rounded-2xl border border-everly-coral bg-everly-soft-pink p-4 text-sm text-[#72584E]">
          Firebase is not configured. Add the web environment values and restart the app.
        </div>
      )}
      {serverError && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{serverError}</div>}

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Email" id="email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
        <FormField
          label="Password"
          id="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password?.message}
          rightAction={
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-[#817269] hover:bg-everly-soft-pink" aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          }
          {...register('password')}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting || !isFirebaseConfigured}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-[#817269]">
        New to Everly? <Link to="/signup" className="font-semibold text-[#4e4039] underline decoration-everly-coral underline-offset-4">Create an account</Link>
      </p>
    </div>
  )
}
