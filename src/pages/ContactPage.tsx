import { Helmet } from "react-helmet-async";
import { Mail } from "lucide-react";
import { Link } from "react-router-dom";
import BlogShell from "@/components/BlogShell";

const SITE_URL = "https://www.narayaneeyam.app";

export default function ContactPage() {
  return (
    <BlogShell subtitle="Contact Us">
      <Helmet>
        <title>Contact Us | Sriman Narayaneeyam</title>
        <meta name="description" content="Contact NAV Enterprises for help with Sriman Narayaneeyam accounts, groups, or the app." />
        <link rel="canonical" href={`${SITE_URL}/contact`} />
        <meta property="og:title" content="Contact Us | Sriman Narayaneeyam" />
        <meta property="og:description" content="Contact NAV Enterprises for help with Sriman Narayaneeyam accounts, groups, or the app." />
        <meta property="og:url" content={`${SITE_URL}/contact`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contact Us | Sriman Narayaneeyam" />
        <meta name="twitter:description" content="Contact NAV Enterprises for help with Sriman Narayaneeyam accounts, groups, or the app." />
      </Helmet>

      <article className="max-w-3xl mx-auto px-5 py-10 sm:py-14">
        <header className="text-center mb-10">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-gradient-peacock text-primary-foreground mb-4">
            <Mail className="h-6 w-6" />
          </div>
          <span className="text-xs font-sans uppercase tracking-[0.2em] text-secondary">Contact</span>
          <h1 className="font-display text-3xl sm:text-4xl text-primary mt-3 mb-3">Contact Us</h1>
          <div className="mx-auto h-[2px] w-20 bg-gradient-gold rounded-full mb-3" />
          <p className="text-sm font-sans text-muted-foreground">Last updated: 7 December 2026</p>
        </header>

        <div className="font-sans text-foreground/80 leading-relaxed space-y-3 mb-8">
          <p>We are happy to help with questions about your account, groups or the app. Reach us using any of the details below and we will respond as soon as we can.</p>
        </div>

        <section className="mb-8">
          <div className="font-sans text-foreground/80 leading-relaxed space-y-2">
            <p>Business name: NAV Enterprises (operating Sriman Narayaneeyam)</p>
            <p>Phone / WhatsApp: <a href="tel:+919176610702" className="text-secondary hover:underline">+91 91766 10702</a></p>
            <p>Email: <a href="mailto:namaste@narayaneeyam.app" className="text-secondary hover:underline">namaste@narayaneeyam.app</a></p>
            <p>Website: <a href={SITE_URL} className="text-secondary hover:underline">https://www.narayaneeyam.app</a></p>
            <p>Location: Chennai, Tamil Nadu, India</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">Support inside the app</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>If you are signed in, open <Link to="/support" className="text-secondary hover:underline">Help &amp; Support</Link> and choose <strong>Raise Ticket</strong> to send your request to our team.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">When you write to us</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-3">
            <p>Please include your registered email and a short description of your question, so that we can look into it quickly.</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-xl text-primary mb-3">Related policies</h2>
          <div className="font-sans text-foreground/80 leading-relaxed space-y-2">
            <p>Privacy Policy: <a href={`${SITE_URL}/privacy`} className="text-secondary hover:underline">https://www.narayaneeyam.app/privacy</a></p>
            <p>Terms and Conditions: <a href={`${SITE_URL}/terms`} className="text-secondary hover:underline">https://www.narayaneeyam.app/terms</a></p>
          </div>
        </section>
      </article>
    </BlogShell>
  );
}