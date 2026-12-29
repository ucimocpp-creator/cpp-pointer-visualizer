export const dashboard = 'https://tamara-analytics.novelpilot256.chatgpt.site'
export const preferenceKey = 'cpp-pointer-visualizer:analytics-opt-in'
let initializedDocument: Document | undefined

const domains = {
  instagram: ['instagram.com'],
  linkedin: ['linkedin.com', 'lnkd.in'],
  facebook: ['facebook.com', 'fb.com', 'fb.me'],
  tiktok: ['tiktok.com'],
  google: [
    'google.com', 'google.rs', 'google.ba', 'google.hr', 'google.me', 'google.si', 'google.mk',
    'google.co.uk', 'google.ie', 'google.de', 'google.at', 'google.ch', 'google.fr', 'google.it',
    'google.es', 'google.pt', 'google.nl', 'google.be', 'google.gr', 'google.pl', 'google.ro',
    'google.cz', 'google.hu', 'google.bg', 'google.se', 'google.no', 'google.fi', 'google.dk',
    'google.ca', 'google.com.mx', 'google.com.br', 'google.com.ar', 'google.co.in', 'google.co.jp',
    'google.com.au', 'google.co.nz', 'google.co.za', 'google.com.tr', 'google.co.kr', 'google.com.sg',
  ],
  chatgpt: ['chatgpt.com', 'chat.openai.com'],
}

export function sourceOf(referrer: string) {
  if (!referrer) return 'direct'
  try {
    const { hostname, protocol } = new URL(referrer)
    if (protocol === 'https:' || protocol === 'http:') {
      for (const [source, hosts] of Object.entries(domains)) {
        if (hosts.some(host => hostname === host || hostname.endsWith('.' + host))) return source
      }
    }
  } catch {
    // An invalid referrer is still distinct from an absent one.
  }
  return 'other'
}

export function deviceOf(agent: string, touchPoints: number) {
  if (/iPad|Tablet|Kindle|Silk\//i.test(agent) ||
      (/Macintosh/i.test(agent) && touchPoints > 1) ||
      (/Android/i.test(agent) && !/Mobile/i.test(agent))) return 'tablet'
  if (/Mobi|iPhone|iPod|Windows Phone/i.test(agent)) return 'mobile'
  if (/Windows NT|Macintosh|X11|CrOS|Linux x86/i.test(agent)) return 'desktop'
  return 'unknown'
}

export function privacySignal() {
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string }
  const legacy = window as Window & { doNotTrack?: string }
  return browser.globalPrivacyControl === true ||
    [browser.doNotTrack, legacy.doNotTrack, browser.msDoNotTrack].some(value => value === '1' || value === 'yes')
}

export function readOptIn() {
  try {
    return localStorage.getItem(preferenceKey) === 'yes'
  } catch {
    return null
  }
}

export function saveOptIn(enabled: boolean) {
  localStorage.setItem(preferenceKey, enabled ? 'yes' : 'no')
}

// Called once by the page entry module, outside React's render/effect lifecycle.
export async function recordView(production: boolean) {
  try {
    if (!production || navigator.webdriver ||
        location.origin !== 'https://ucimocpp-creator.github.io' ||
        !['/cpp-pointer-visualizer/', '/cpp-pointer-visualizer/index.html'].includes(location.pathname) ||
        initializedDocument === document) return

    // Decide once at initialization, even if consent changes or the request fails.
    initializedDocument = document
    if (privacySignal() || readOptIn() !== true) return

    await fetch(dashboard + '/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      body: JSON.stringify({
        site: 'cpp',
        event: 'view',
        source: sourceOf(document.referrer),
        device: deviceOf(navigator.userAgent, navigator.maxTouchPoints),
      }),
    })
  } catch {
    // Best effort only. No retries, logs or UI interruption.
  }
}
