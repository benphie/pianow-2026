// Checks "Sign in with Google" credentials

import { createRemoteJWKSet, errors, jwtVerify } from 'jose'

const googleKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))

export interface GoogleIdentity {
  googleId: string
  email: string
  name: string
  avatar?: string
  // Google runs this address, so it knows who owns it today. Only then may it open an existing account.
  ownsEmail: boolean
}

// Returns null when the credential isn't a valid one from Google for this site
export async function verifyGoogleCredential(credential: string, clientId: string): Promise<GoogleIdentity | null> {
  try {
    const { payload } = await jwtVerify(credential, googleKeys, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: clientId,
      algorithms: ['RS256'],
      requiredClaims: ['sub', 'exp'],
    })
    if (payload.email_verified !== true || typeof payload.email !== 'string') return null

    const email = payload.email.toLowerCase().trim()
    return {
      googleId: payload.sub!,
      email,
      name: typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim() : email.split('@')[0],
      avatar: typeof payload.picture === 'string' ? payload.picture : undefined,
      ownsEmail: email.endsWith('@gmail.com') || Boolean(payload.hd),
    }
  } catch (error) {
    // Failing to fetch Google's keys is our problem, not a bad credential
    const couldNotCheck =
      !(error instanceof errors.JOSEError) || error instanceof errors.JWKSTimeout || error.code === 'ERR_JOSE_GENERIC'
    if (couldNotCheck) throw error
    return null
  }
}
