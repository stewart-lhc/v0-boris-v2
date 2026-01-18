import { type AdSlot, ADSTERRA_CONFIG } from "./types"

interface AdsterraAdProps {
  slot: AdSlot
  className?: string
}

/**
 * AdsterraAd Component - Server Component
 *
 * This is a Server Component that renders Adsterra scripts directly in the HTML.
 * The scripts must be server-rendered because Adsterra uses document.write()
 * which only works during initial page load (not with client-side hydration).
 *
 * IMPORTANT: This component must remain a Server Component (no "use client" directive)
 */
export function AdsterraAd({ slot, className = "" }: AdsterraAdProps) {
  const config = ADSTERRA_CONFIG[slot]

  return (
    <div
      className={`adsterra-container ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: config.size.width,
        minHeight: config.size.height,
      }}
      data-ad-slot={slot}
    >
      {/* Adsterra script tags - rendered directly in HTML for proper document.write() support */}
      <script
        type="text/javascript"
        dangerouslySetInnerHTML={{
          __html: `
            atOptions = {
              'key': '${config.key}',
              'format': 'iframe',
              'height': ${config.size.height},
              'width': ${config.size.width},
              'params': {}
            };
          `
        }}
      />
      <script
        type="text/javascript"
        src={`//contemplatepushed.com/${config.key}/invoke.js`}
        async
      />
    </div>
  )
}
