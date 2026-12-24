import { useEffect, useState } from 'react'
import { isTauri } from '@tauri-apps/api/core'
import { relaunch } from '@tauri-apps/plugin-process'
import { check, type Update } from '@tauri-apps/plugin-updater'

const CHECK_EVERY = 3 * 60 * 60 * 1000   // 3 hours, for people who leave the app open

// A small bar that appears when a newer version of the desktop app has been published.
// In a browser it does nothing: reloading the page already gets the newest version.
export default function UpdateBar() {
  const [update, setUpdate] = useState<Update | null>(null)
  const [hidden, setHidden] = useState(false)
  const [status, setStatus] = useState<'idle' | 'installing' | 'failed'>('idle')

  useEffect(() => {
    if (!isTauri() || import.meta.env.DEV) return

    // A failed check (no internet, for example) isn't worth bothering anyone about: try again later.
    const look = () => {
      check()
        .then((found) => { if (found) setUpdate(found) })
        .catch((err) => console.warn('Update check failed:', err))
    }
    look()
    const timer = setInterval(look, CHECK_EVERY)
    return () => clearInterval(timer)
  }, [])

  if (!update || hidden) return null

  async function install() {
    if (!update) return
    setStatus('installing')
    try {
      await update.downloadAndInstall()   // checks the signature before installing
      await relaunch()
    } catch (err) {
      console.error('Update failed:', err)
      setStatus('failed')
    }
  }

  return (
    <div className="update-bar" role="status">
      {status === 'installing' ? (
        <span>updating… the app will restart by itself</span>
      ) : (
        <>
          <span>
            {status === 'failed'
              ? "the update didn't work. check your internet and try again."
              : `version ${update.version} is ready`}
          </span>
          <button className="text-button" onClick={install}>
            {status === 'failed' ? 'try again' : 'update and restart'}
          </button>
          <button className="text-button" onClick={() => setHidden(true)}>later</button>
        </>
      )}
    </div>
  )
}
