import { useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

export const DEFAULT_SETTINGS = {
  address: 'Gaandhi Nagar, Hanumangarh, Rajasthan 335512',
  phone: '+91 83859 39352',
  email: '',
  hours: 'Daily, 9:00 AM – 8:00 PM',
  instagram: '',
  facebook: '',
  whatsapp: '',
}

export function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)

  useEffect(() => {
    if (!db) return undefined

    const unsubscribe = onSnapshot(doc(db, 'settings', 'general'), (snap) => {
      if (snap.exists()) {
        const values = { ...DEFAULT_SETTINGS, ...snap.data() }
        for (const key of ['email', 'instagram', 'facebook']) {
          if (/looks|lux[-_. ]?sal/i.test(values[key])) values[key] = ''
        }
        setSettings(values)
      }
    })

    return unsubscribe
  }, [])

  return settings
}
