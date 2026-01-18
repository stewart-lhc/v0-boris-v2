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
 *
 * ★ Insight ─────────────────────────────────────
 * React Server Components handle script tags specially:
 * - Scripts with dangerouslySetInnerHTML render inline
 * - Scripts with src attribute get moved to HEAD automatically
 * - To keep both scripts in the container, we use inline HTML only
 * ──────────────────────────────────────────────────
 */
export function AdsterraAd({ slot, className = "" }: AdsterraAdProps) {
  const config = ADSTERRA_CONFIG[slot]

  // Combine both scripts in a single HTML block to ensure they render inline
  const adHtml = `
    <script type="text/javascript">
      window.atOptions = {
        'key': '${config.key}',
        'format': 'iframe',
        'height': ${config.size.height},
        'width': ${config.size.width},
        'params': {}
      };
    </script>
    <script type="text/javascript" src="//contemplatepushed.com/${config.key}/invoke.js"></script>
  `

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
      dangerouslySetInnerHTML={{ __html: adHtml }}
    />
  )
}
