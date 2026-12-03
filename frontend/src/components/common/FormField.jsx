import { forwardRef } from 'react'

const FormField = forwardRef(function FormField(
  { label, error, hint, id, type = 'text', rightAction, as, ...props },
  ref,
) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-[#4e4039]">{label}</label>
      <div className="relative">
        {as === 'textarea' ? (
          <textarea
            ref={ref}
            id={id}
            rows={4}
            maxLength={300}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
            className={`min-h-28 w-full resize-y rounded-2xl border bg-white px-4 py-3 text-[#4e4039] outline-none transition placeholder:text-[#A79A92] focus:border-everly-coral focus:ring-4 focus:ring-everly-blush/40 ${error ? 'border-red-400' : 'border-[#DDD1C8]'}`}
            {...props}
          />
        ) : (
          <input
            ref={ref}
            id={id}
            type={type}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
            className={`min-h-12 w-full rounded-2xl border bg-white px-4 text-[#4e4039] outline-none transition placeholder:text-[#A79A92] focus:border-everly-coral focus:ring-4 focus:ring-everly-blush/40 ${rightAction ? 'pr-12' : ''} ${error ? 'border-red-400' : 'border-[#DDD1C8]'}`}
            {...props}
          />
        )}
        {rightAction}
      </div>
      {error && <p id={`${id}-error`} className="mt-2 text-sm text-red-700">{error}</p>}
      {!error && hint && <p id={`${id}-hint`} className="mt-2 text-xs text-[#817269]">{hint}</p>}
    </div>
  )
})

export default FormField
