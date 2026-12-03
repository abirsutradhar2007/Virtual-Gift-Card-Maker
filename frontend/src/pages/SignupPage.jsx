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
  displayName: z.string().trim().min(2, 'Enter at least 2 characters.').max(80, 'Keep the name under 80 characters.'),
  email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  confirmPassword: z.string().min(1, 'Please confirm your password.'),
}).refine((values) => values.password === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.',
})

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState('')
  const { signup, isFirebaseConfigured } = useAuth()
  const redirectAfterAuth = useRedirectAfterAuth()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (values) => {
    setServerError('')
    try {
      await signup(values.email, values.password, values.displayName)
      redirectAfterAuth()
    } catch (error) {
      setServerError(getFirebaseAuthError(error))
    }
  }

  const passwordAction = (
    <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-[#817269] hover:bg-everly-soft-pink" aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}>
      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  )

  return (
    <div className="mx-auto w-full max-w-md py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A27565]">Begin a keepsake</p>
      <h1 className="mt-3 font-serif text-4xl text-[#4e4039] sm:text-5xl">Create your account</h1>
      <p className="mt-3 text-sm text-[#817269]">No account is needed by the person receiving the gift.</p>

      {!isFirebaseConfigured && (
        <div role="alert" className="mt-6 rounded-2xl border border-everly-coral bg-everly-soft-pink p-4 text-sm text-[#72584E]">
          Firebase is not configured. Add the web environment values and restart the app.
        </div>
      )}
      {serverError && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{serverError}</div>}

      <form className="mt-7 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Your name" id="displayName" autoComplete="name" placeholder="How should we greet you?" error={errors.displayName?.message} {...register('displayName')} />
        <FormField label="Email" id="email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
        <FormField label="Password" id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 6 characters" error={errors.password?.message} rightAction={passwordAction} {...register('password')} />
        <FormField label="Confirm password" id="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter your password" error={errors.confirmPassword?.message} rightAction={passwordAction} {...register('confirmPassword')} />
        <Button type="submit" className="w-full" disabled={isSubmitting || !isFirebaseConfigured}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-[#817269]">
        Already have an account? <Link to="/login" className="font-semibold text-[#4e4039] underline decoration-everly-coral underline-offset-4">Log in</Link>
      </p>
    </div>
  )
}
