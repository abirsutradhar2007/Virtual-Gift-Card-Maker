import { useLocation, useNavigate } from 'react-router-dom'

export default function useRedirectAfterAuth() {
  const navigate = useNavigate()
  const location = useLocation()

  return () => {
    const requestedPath = location.state?.from?.pathname
    navigate(requestedPath && requestedPath !== '/login' && requestedPath !== '/signup'
      ? requestedPath
      : '/dashboard', { replace: true })
  }
}
