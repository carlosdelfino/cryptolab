/**
 * Banner Google AdSense — mesmo client do site principal
 * (ca-pub-1710447158146560), slot horizontal 7597186332.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useEffect } from 'react'

export default function AdBanner() {
  useEffect(() => {
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      /* AdSense pode falhar em dev/bloqueadores — ignorar */
    }
  }, [])
  return (
    <aside className="ad-banner" aria-label="Publicidade">
      <ins
        className="adsbygoogle"
        style={{ display: 'inline-block', width: '100%', maxWidth: 728, height: 90 }}
        data-ad-client="ca-pub-1710447158146560"
        data-ad-slot="7597186332"
      />
    </aside>
  )
}
