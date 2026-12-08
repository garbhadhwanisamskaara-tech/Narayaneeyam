import { Helmet } from "react-helmet-async";
import { FileText } from "lucide-react";
import { Link } from "react-router-dom";
import BlogShell from "@/components/BlogShell";

const SITE_URL = "https://www.narayaneeyam.app";

export default function TermsPage() {
  return (
    <BlogShell subtitle="Terms & Conditions">
      <Helmet>
        <title>Terms and Conditions | Sriman Narayaneeyam</title>
        <meta name="description" content="Terms and Conditions for using the Sriman Narayaneeyam website and app." />
        <link rel="canonical" href={`${SITE_URL}/terms`} />
        <meta property="og:title" content="Terms and Conditions | Sriman Narayaneeyam" />
        <meta property="og:description" content="Terms and Conditions for using the Sriman Narayaneeyam website and app." />
        <meta property="og:url" content={`${SITE_URL}/terms`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Terms and Conditions | Sriman Narayaneeyam" />
        <meta name="twitter:description" content="Terms and Conditions for using the Sriman Narayaneeyam website and app." />
      </Helmet>

      <article className="max-w-3xl mx-auto px-5 py-10 sm:py-14">
        <header className="text-center mb-10">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-gradient-peacock text-primary-foreground mb-4">
            <FileText className="h-6 w-6" />
          </div>
          <span className="text-xs font-sans uppercase tracking-[0.2em] text-secondary">Legal</span>
          <h1 className="font-display text-3xl sm:text-4xl text-primary mt-3 mb-3">Terms and Conditions</h1>
          <div className="mx-auto h-[2px] w-20 bg-gradient-gold rounded-full mb-3" />
          <p className="text-sm font-sans text-muted-foreground">Last updated: 7 December 2026</p>
        </header>

        <div className="font-sans text-foreground/80 leading-relaxed space-y-3 mb-8">
          <p>These Terms and Conditions govern your use of the Sriman Narayaneeyam website at narayaneeyam.app and the Narayaneeyam app (together, the "Service"). The Service is operated by NAV Enterprises ("we", "us", "our"). By creating an account or using the Service, you agree to these Terms. If you do not agree, please do not use the Service.</p>
        </div>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">1. Eligibility and your account</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>You must be at least 18 years old, or use the Service under the supervision of a parent or guardian, to create an account. You are responsible for keeping your login details confidential and for all activity under your account. Please give us accurate information and tell us promptly if you suspect unauthorised use of your account.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">2. What we provide</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>The Service offers devotional content and practice tools for Sriman Narayaneeyam. These include chanting with synchronised audio, text in multiple scripts, verse meanings, listening, bookmarks, practice tracking and group parayanam. Features and content may change from time to time.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">3. Devotional content</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>The content is offered for devotional, educational and personal practice purposes. Benefits associated with particular dashakams reflect traditional belief and are not guaranteed. Nothing in the Service is medical, legal or financial advice, or a substitute for advice from a qualified professional.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">4. Group parayanams and sessions</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>Some group parayanams and sessions are organised by us or by group owners. The details, and how to join, are shared with you before you take part. Your place is confirmed by the organiser.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">5. Withdrawing from a group parayanam</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>You may withdraw from a group parayanam or session at any time. Your participation continues until the parayanam or session ends, unless you delete your account or it is closed for a breach of these Terms.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">6. Group parayanam</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>If you create or join a group, please treat other members with respect and use their details only for the group's practice. Group owners are responsible for managing their groups. We may remove members or groups that misuse the Service.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">7. Acceptable use</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>You agree not to copy, record, download (except through features we provide), redistribute, resell or publicly perform content from the Service; share your account or login with others; attempt to bypass access controls; interfere with the security or operation of the Service; or use the Service for any unlawful purpose.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">8. Intellectual property</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>The audio recordings, translations, meanings, images, logos, software and other material we created or licensed belong to us or our licensors and are protected by applicable intellectual property laws. We claim no ownership over the original Sanskrit text of Sriman Narayaneeyam. We grant you a limited, personal, non-exclusive, non-transferable licence to use the Service for your own non-commercial purposes while your account is active.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">9. Suspension, termination and account deletion</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>We may suspend or end your access if you breach these Terms. You may delete your account at any time from within the app (My Preferences, then Delete My Account). Deletion is permanent. If you own a group, you must first transfer its ownership. Your data is handled as described in our Privacy Policy at <a href={`${SITE_URL}/privacy`} className="text-secondary hover:underline">https://www.narayaneeyam.app/privacy</a>.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">10. Availability and changes</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>We work to keep the Service available but do not guarantee it will be uninterrupted or error-free. We may modify, suspend or discontinue any feature, and we may update these Terms from time to time. The updated version will be posted on this page with a new "Last updated" date, and continued use of the Service means you accept the changes.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">11. Limitation of liability</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>To the fullest extent permitted by law, the Service is provided "as is" and "as available". We are not liable for any indirect, incidental or consequential loss arising from your use of the Service. Our liability to you for any claim relating to the Service is limited to the extent permitted by law. Nothing in these Terms limits any right you have under applicable consumer protection law that cannot be excluded.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">12. Governing law and disputes</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>These Terms are governed by the laws of India. Subject to applicable law, the courts at Chennai, Tamil Nadu, India have exclusive jurisdiction over any dispute arising from these Terms or the Service.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">13. Contact us</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>For questions about these Terms, write to <a href="mailto:namaste@narayaneeyam.app" className="text-secondary hover:underline">namaste@narayaneeyam.app</a> or call <a href="tel:+919176610702" className="text-secondary hover:underline">+91 91766 10702</a>. Our contact details are at <a href={`${SITE_URL}/contact`} className="text-secondary hover:underline">https://www.narayaneeyam.app/contact</a>.</p>
          </div>
        </section>
      </article>
    </BlogShell>
  );
}