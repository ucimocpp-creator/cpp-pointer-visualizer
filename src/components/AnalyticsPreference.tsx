import { useEffect, useState } from 'react'
import { dashboard, preferenceKey, privacySignal, readOptIn, saveOptIn } from '../analytics/views'

export function AnalyticsPreference() {
  const [enabled, setEnabled] = useState(readOptIn)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== preferenceKey && event.key !== null) return
      setEnabled(readOptIn())
      setFailed(false)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function change(value: boolean) {
    try {
      saveOptIn(value)
      setEnabled(value)
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }

  return (
    <details>
      <summary>Analytics and privacy</summary>
      <p>
        Analytics is optional and off by default. If enabled, Tamara Analytics counts future page loads by referral category and device type.
        We send no visitor ID or referring URL. Network requests can expose your IP address to the service.{' '}
        <a href={dashboard + '/privacy'} rel="noreferrer">Analytics privacy notice</a>
      </p>
      <label>
        <input type="checkbox" checked={enabled === true} disabled={enabled === null}
          onChange={event => change(event.target.checked)} />
        Allow analytics on future loads in this browser
      </label>
      {privacySignal() && <p>Analytics is off because your browser requests privacy.</p>}
      {enabled === null && <p>Analytics is off because local storage is unavailable.</p>}
      {failed && <p role="alert">Could not save your choice. Your previous setting still applies.</p>}
    </details>
  )
}
