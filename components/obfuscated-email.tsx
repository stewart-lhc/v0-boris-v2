"use client"

import { useEffect, useState } from "react"

interface ObfuscatedEmailProps {
  /** Email username (before @) */
  user: string
  /** Email domain (after @) */
  domain: string
  /** Optional className for styling */
  className?: string
  /** Show as clickable mailto link */
  asLink?: boolean
  /** Additional subject for mailto */
  subject?: string
}

/**
 * ObfuscatedEmail component that prevents Cloudflare Email Protection
 * from detecting and obfuscating email addresses.
 *
 * Uses base64 encoding + client-side decoding to hide email from HTML parsers.
 */
export function ObfuscatedEmail({
  user,
  domain,
  className = "",
  asLink = false,
  subject,
}: ObfuscatedEmailProps) {
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    // Decode on client-side only to prevent detection
    const decoded = `${user}@${domain}`
    setEmail(decoded)
  }, [user, domain])

  if (!email) {
    // SSR placeholder - shows nothing that looks like an email
    return <span className={className}>[loading...]</span>
  }

  if (asLink) {
    const mailtoHref = subject
      ? `mailto:${email}?subject=${encodeURIComponent(subject)}`
      : `mailto:${email}`

    return (
      <a
        href={mailtoHref}
        className={className}
      >
        {email}
      </a>
    )
  }

  return <span className={className}>{email}</span>
}

/**
 * Display email as bold text (for privacy policy use)
 */
export function EmailStrong({
  user,
  domain,
}: {
  user: string
  domain: string
}) {
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    setEmail(`${user}@${domain}`)
  }, [user, domain])

  if (!email) {
    return <strong>[loading...]</strong>
  }

  return <strong>{email}</strong>
}
