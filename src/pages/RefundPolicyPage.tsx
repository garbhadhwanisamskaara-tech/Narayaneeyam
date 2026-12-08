import { Helmet } from "react-helmet-async";
import { RotateCcw } from "lucide-react";
import BlogShell from "@/components/BlogShell";

const SITE_URL = "https://www.narayaneeyam.app";

export default function RefundPolicyPage() {
  return (
    <BlogShell subtitle="Refund & Cancellation Policy">
      <Helmet>
        <title>Refund and Cancellation Policy | Sriman Narayaneeyam</title>
        <meta name="description" content="Refund and Cancellation Policy for Sriman Narayaneeyam contributions and digital services." />
        <link rel="canonical" href={`${SITE_URL}/refund-policy`} />
        <meta property="og:title" content="Refund and Cancellation Policy | Sriman Narayaneeyam" />
        <meta property="og:description" content="Refund and Cancellation Policy for Sriman Narayaneeyam contributions and digital services." />
        <meta property="og:url" content={`${SITE_URL}/refund-policy`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Refund and Cancellation Policy | Sriman Narayaneeyam" />
        <meta name="twitter:description" content="Refund and Cancellation Policy for Sriman Narayaneeyam contributions and digital services." />
      </Helmet>

      <article className="max-w-3xl mx-auto px-5 py-10 sm:py-14">
        <header className="text-center mb-10">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-gradient-peacock text-primary-foreground mb-4">
            <RotateCcw className="h-6 w-6" />
          </div>
          <span className="text-xs font-sans uppercase tracking-[0.2em] text-secondary">Legal</span>
          <h1 className="font-display text-3xl sm:text-4xl text-primary mt-3 mb-3">Refund and Cancellation Policy</h1>
          <div className="mx-auto h-[2px] w-20 bg-gradient-gold rounded-full mb-3" />
          <p className="text-sm font-sans text-muted-foreground">Last updated: 7 December 2026</p>
        </header>

        <div className="font-sans text-foreground/80 leading-relaxed space-y-3 mb-8">
          <p>All contributions made to NAV Enterprises for Sriman Narayaneeyam are final. Once a contribution is made, no refunds will be given, except for the payment errors in section 4. Please read this policy before you contribute.</p>
        </div>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">1. No refunds</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>This policy applies to every contribution made through the secure payment page for group parayanams, sessions or other offerings of Sriman Narayaneeyam. We do not refund a contribution because of a change of mind, non-attendance, partial participation or a missed session.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">2. Cancellation</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>You may withdraw from a group parayanam or session at any time. Withdrawing, or deleting your account, does not entitle you to a refund of what you have already contributed. Your participation continues until the parayanam or session ends, unless you delete your account or it is closed for a breach of our Terms and Conditions.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">3. Before you contribute</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>The details of each parayanam or session, and the contribution requested, are shared with you before you contribute. Please use the free features of the app to decide whether the Service suits you.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">4. Duplicate or failed payments</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>If you were charged more than once for the same contribution, or your payment was debited but your place was not confirmed, write to us within 7 days of the transaction at <a href="mailto:namaste@narayaneeyam.app" className="text-secondary hover:underline">namaste@narayaneeyam.app</a>. Include your registered email, the date and amount, and the payment reference or screenshot. After verifying the payment, we will either confirm your place or refund the duplicate or unconfirmed amount. Approved refunds are credited to the original payment method within 5 to 7 working days, depending on your bank.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">5. Delivery of services</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>Narayaneeyam is a digital service. No physical goods are shipped. Your place is confirmed once your contribution is received, usually within a few minutes. If your place is not confirmed within 24 hours of a successful payment, please contact us.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">6. Contact</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>For any question, write to <a href="mailto:namaste@narayaneeyam.app" className="text-secondary hover:underline">namaste@narayaneeyam.app</a> or call <a href="tel:+919176610702" className="text-secondary hover:underline">+91 91766 10702</a>. Our contact details are at <a href={`${SITE_URL}/contact`} className="text-secondary hover:underline">https://www.narayaneeyam.app/contact</a>.</p>
          </div>
        </section>
      </article>
    </BlogShell>
  );
}