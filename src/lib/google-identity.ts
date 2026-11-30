import { t } from '../i18n'

interface CredentialResponse {
  credential?: string
}

interface GoogleButtonOptions {
  type: 'standard'
  theme: 'outline' | 'filled_blue' | 'filled_black'
  size: 'large'
  text: 'continue_with'
  shape: 'rectangular'
  width: number
  locale: string
}

interface GoogleIdApi {
  initialize(config: { client_id: string; callback: (response: CredentialResponse) => void }): void
  renderButton(parent: HTMLElement, options: GoogleButtonOptions): void
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleIdApi } }
  }
}

const SCRIPT_URL = 'https://accounts.google.com/gsi/client'

export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''

let loading: Promise<GoogleIdApi> | undefined

function loadGoogleIdentity(): Promise<GoogleIdApi> {
  loading ??= new Promise<GoogleIdApi>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => {
      const api = window.google?.accounts?.id
      if (api) resolve(api)
      else reject(new Error(t('auth.scriptFailed')))
    }
    script.onerror = () => reject(new Error(t('auth.scriptFailed')))
    document.head.append(script)
  }).catch((err: unknown) => {
    loading = undefined
    throw err
  })
  return loading
}

let initialized = false

interface MountOptions {
  dark: boolean
  width: number
  onCredential: (idToken: string) => void
}

export async function mountGoogleButton(
  parent: HTMLElement,
  { dark, width, onCredential }: MountOptions,
): Promise<void> {
  const google = await loadGoogleIdentity()

  if (!initialized) {
    google.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: ({ credential }) => {
        if (credential) onCredential(credential)
      },
    })
    initialized = true
  }

  google.renderButton(parent, {
    type: 'standard',
    theme: dark ? 'filled_black' : 'outline',
    size: 'large',
    text: 'continue_with',
    shape: 'rectangular',
    width,
    locale: 'en',
  })
}

export const AUTH_CALLBACK_PATH = '/auth/callback'

const STATE_KEY = 'sieve.oauth.state'

function randomToken(): string {
  return crypto.randomUUID()
}

export function startGoogleRedirect(): void {
  const state = randomToken()
  sessionStorage.setItem(STATE_KEY, state)

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: `${window.location.origin}${AUTH_CALLBACK_PATH}`,
    response_type: 'id_token',
    scope: 'openid email profile',
    nonce: randomToken(),
    state,
    prompt: 'select_account',
  })
  window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params}`)
}

export function readGoogleRedirectResult(hash: string): string {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const expectedState = sessionStorage.getItem(STATE_KEY)
  sessionStorage.removeItem(STATE_KEY)

  if (params.get('error')) throw new Error(t('auth.callback.denied'))
  const idToken = params.get('id_token')
  if (!idToken || !expectedState || params.get('state') !== expectedState) {
    throw new Error(t('auth.callback.invalid'))
  }
  return idToken
}
