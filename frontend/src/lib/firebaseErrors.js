export function getFirebaseAuthError(error) {
  const code = error?.code ?? ''

  const messages = {
    'auth/invalid-credential': 'The email or password is incorrect.',
    'auth/user-not-found': 'No account exists with this email.',
    'auth/wrong-password': 'The password is incorrect.',
    'auth/email-already-in-use': 'An account already exists with this email.',
    'auth/weak-password': 'Choose a stronger password with at least 6 characters.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/network-request-failed': 'You appear to be offline. Check your connection and try again.',
  }

  return messages[code] ?? 'We could not complete that request. Please try again.'
}
