import type { Metadata } from "next"
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { ContentAdBanner, ContentAdBannerAlt } from "@/components/ads"
import { EmailStrong } from "@/components/obfuscated-email"

type Props = {
  params: { locale: string }
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/privacy')
  const languages = buildHreflangMap('/privacy')

  return {
    title: "Privacy Policy - Volume Shader BM",
    description: "Privacy Policy for volumeshader.dev. Learn how we collect, use, and protect your information on our GPU benchmark website.",
    openGraph: {
      title: "Privacy Policy - Volume Shader BM",
      description: "Privacy Policy for volumeshader.dev. Learn how we collect, use, and protect your information on our GPU benchmark website.",
      url: canonical,
      type: "website",
      images: [
        {
          url: "/android-chrome-512x512.png",
          width: 512,
          height: 512,
          alt: "Volume Shader Privacy Policy",
          type: "image/png",
        }
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Privacy Policy - Volume Shader BM",
      description: "Privacy Policy for volumeshader.dev",
      images: ["/android-chrome-512x512.png"],
    },
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical,
      languages,
    }
  }
}

export default function PrivacyPage() {
  return (
    <>
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12">

          {/* Hero Section */}
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="gradient-text">Privacy Policy</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Last updated: September 29, 2025
            </p>
          </div>

          <div className="max-w-4xl mx-auto prose prose-invert prose-lg">
            <Card className="p-8">
              <div className="space-y-8">
                <div>
                  <p className="text-muted-foreground mb-6">
                    Welcome to volumeshader.dev ("we", "us", "our", or the "Site"). We respect your privacy and are committed to protecting it. This Policy explains what information we collect, how we use it, and the choices you have.
                  </p>
                  <p className="text-muted-foreground">
                    If you have questions, contact us at <EmailStrong user="support" domain="volumeshader.dev" />.
                  </p>
                </div>

                <section>
                  <h2 className="text-2xl font-bold mb-4">1. Information We Collect</h2>

                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-3">1.1 Information you provide</h3>
                    <p className="text-muted-foreground">
                      Contact details you submit via forms or email (e.g., name, email).
                    </p>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-3">1.2 Information collected automatically</h3>
                    <ul className="space-y-2 text-muted-foreground list-disc list-inside">
                      <li><strong>Usage data:</strong> pages viewed, links clicked, referrer, date/time, approximate location (city/country).</li>
                      <li><strong>Device & tech:</strong> browser type/version, OS, screen size, language, IP address (which may be used to derive approximate location).</li>
                      <li><strong>Performance/telemetry:</strong> errors, load times, WebGL/GPU capability checks used to provide the Site's features.</li>
                    </ul>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-3">1.3 Cookies and similar technologies</h3>
                    <p className="text-muted-foreground">
                      We and our partners use cookies, local storage, and similar technologies to operate the Site, improve performance, personalize content, and measure/serve advertising. See Cookies below for details and controls.
                    </p>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">2. How We Use Information</h2>
                  <p className="text-muted-foreground mb-3">We use information to:</p>
                  <ul className="space-y-2 text-muted-foreground list-disc list-inside">
                    <li>Provide and improve the Site (including WebGL features and device benchmarks).</li>
                    <li>Analyze traffic and performance.</li>
                    <li>Prevent abuse and secure the Site.</li>
                    <li>Show and measure personalized and non-personalized advertising where permitted by law and your consent.</li>
                    <li>Comply with legal obligations.</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">3. Advertising via Google AdSense</h2>
                  <p className="text-muted-foreground mb-4">
                    We use Google AdSense to display advertisements on this Site. Google AdSense may set cookies and collect data for ad personalization, frequency capping, fraud prevention, and measurement. Depending on your region, we (and Google and its partners) rely on your consent or legitimate interests for advertising.
                  </p>
                  <p className="text-muted-foreground">
                    You can learn more about how Google uses data at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google's Privacy & Terms</a>.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">4. Cookies</h2>
                  <p className="text-muted-foreground mb-3">
                    Cookies help the Site function (e.g., remembering settings), measure usage, and serve ads.
                  </p>
                  <p className="text-muted-foreground">You can:</p>
                  <ul className="space-y-2 text-muted-foreground list-disc list-inside mt-3">
                    <li>Use our Consent banner/preferences to opt in/out of categories (where available).</li>
                    <li>Configure your browser to block or delete cookies (some features may not work).</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">5. Consent & Preferences (GDPR/UK GDPR/EEA)</h2>
                  <p className="text-muted-foreground mb-4">
                    If you are in the EEA/UK, we use an IAB TCF-compliant Consent Management Platform (CMP). You can update your choices at any time via the "Privacy" or "Cookie Settings" link in the footer (or consent banner) of this Site.
                  </p>
                  <p className="text-muted-foreground">
                    <strong>Legal bases:</strong> consent (Art. 6(1)(a) GDPR), contract (Art. 6(1)(b)), legitimate interests (Art. 6(1)(f)) for security, analytics (where permitted), and service operation.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">6. California & Virginia Residents (CCPA/CPRA, VCDPA)</h2>
                  <p className="text-muted-foreground mb-4">
                    Under U.S. state privacy laws, you may have rights to:
                  </p>
                  <ul className="space-y-2 text-muted-foreground list-disc list-inside mb-4">
                    <li>Know/access, correct, and delete personal information.</li>
                    <li>Opt-out of "sale"/"sharing" or targeted advertising.</li>
                  </ul>
                  <p className="text-muted-foreground mb-4">
                    <strong>To exercise rights or opt-out:</strong> Use the "Do Not Sell or Share My Personal Information" link (footer), the CMP preferences, or email <EmailStrong user="privacy" domain="volumeshader.dev" />.
                  </p>
                  <p className="text-muted-foreground mb-4">
                    Authorized agents may submit requests with proof of authorization.
                  </p>
                  <p className="text-muted-foreground">
                    We do not knowingly collect or sell the personal information of minors under 16.
                  </p>
                </section>

                {/* 广告位 1 - Section 6 后 */}
                <ContentAdBannerAlt />

                <section>
                  <h2 className="text-2xl font-bold mb-4">7. Your Rights</h2>
                  <p className="text-muted-foreground">
                    Depending on your location, you may have rights to access, correct, delete, restrict, object to processing, withdraw consent, or request portability. To exercise these rights, contact <EmailStrong user="privacy" domain="volumeshader.dev" />. We may need to verify your identity.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">8. Data Retention</h2>
                  <p className="text-muted-foreground">
                    We retain data only as long as necessary for the purposes described above, to comply with legal obligations, and to resolve disputes. Retention periods vary by data type and purpose.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">9. Security</h2>
                  <p className="text-muted-foreground">
                    We implement reasonable technical and organizational measures to protect your information. No method of transmission or storage is 100% secure.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">10. International Transfers</h2>
                  <p className="text-muted-foreground">
                    We may process and store information on servers located outside your country. Where required, we use appropriate safeguards (e.g., Standard Contractual Clauses).
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">11. Third-Party Links</h2>
                  <p className="text-muted-foreground">
                    The Site may link to external sites we do not control. This Policy does not cover those sites.
                  </p>
                </section>

                {/* 广告位 2 - Section 11 后 */}
                <ContentAdBanner />

                <section>
                  <h2 className="text-2xl font-bold mb-4">12. Children's Privacy</h2>
                  <p className="text-muted-foreground">
                    The Site is not directed to children under 13 (or the age required by local law). We do not knowingly collect data from children.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-bold mb-4">13. Changes to This Policy</h2>
                  <p className="text-muted-foreground">
                    We may update this Policy from time to time. We will post the updated version with a new "Last updated" date. Significant changes may be communicated via the Site.
                  </p>
                </section>

                <section id="contact-us">
                  <h2 className="text-2xl font-bold mb-4">14. Contact Us</h2>
                  <div className="space-y-2 text-muted-foreground">
                    <p><strong>Website:</strong> volumeshader.dev</p>
                    <p><strong>Email:</strong> <EmailStrong user="privacy" domain="volumeshader.dev" /></p>
                  </div>
                </section>
              </div>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}
