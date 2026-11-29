import { t } from '../i18n'

/*
 * Minimal typings for the slice of Google Identity Services we use:
 * https://developers.google.com/identity/gsi/web/reference/js-reference
 */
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
    // Let the next attempt retry instead of caching the failure forever.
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

/*
 * `initialize` must run once per page (later calls reset the config), so the
 * first `onCredential` wins — pass a stable function. The button itself can be
 * re-rendered freely, e.g. when the theme changes.
 */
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
