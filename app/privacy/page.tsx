import { Metadata } from 'next'
import Link from 'next/link'
import {
  ShieldCheck,
  Lock,
  Server,
  HelpCircle,
  Phone,
  Mail,
  MapPin,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react'
import { SiteShell } from '@/components/site'
import { schoolConfig } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Privacy Policy & Data Protection | Hello Technology Training',
  description:
    'Learn how Hello Technology Training (ሄሎ ቴክኖሎጂ ማሰልጠኛ) protects student accounts, online course progress, Chapa payment references, and inquiry records.',
}

export default function PrivacyPolicyPage() {
  return (
    <SiteShell>
      <main className="container mx-auto max-w-5xl px-4 sm:px-6 py-12 md:py-16">
        {/* Breadcrumb & Navigation */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-[#155DFC] transition-colors"
          >
            <ArrowLeft className="size-3.5" /> Back to Home
          </Link>
        </div>

        {/* Hero Header Card */}
        <div className="rounded-3xl border border-blue-500/20 bg-gradient-to-br from-card via-card to-blue-500/5 p-8 md:p-12 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-bold text-[#155DFC] dark:text-sky-400 mb-4">
                <ShieldCheck className="size-4" /> Student Data Protection & Privacy
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                የግል መረጃ ጥበቃ ፖሊሲ (Privacy Policy)
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
                At <strong>{schoolConfig.name} ({schoolConfig.englishName})</strong>, we are committed to protecting the privacy, security, and integrity of all student accounts, learning records, payment references, and inquiries.
              </p>
            </div>
            <div className="shrink-0 text-xs text-muted-foreground bg-muted/40 p-4 rounded-2xl border border-border/60">
              <p className="font-semibold text-foreground">Last Updated:</p>
              <p className="font-mono mt-0.5 text-[#155DFC]">December 2026</p>
              <p className="mt-2 font-semibold text-foreground">Applies To:</p>
              <p>Learners, Corporate Inquiries & Visitors</p>
            </div>
          </div>
        </div>

        {/* Quick Highlights Summary Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10 text-[#155DFC] mb-3">
              <Lock className="size-5" />
            </div>
            <h3 className="font-bold text-sm text-foreground">Encrypted Credentials</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Student and staff passwords are protected with one-way bcrypt hashing. Plain-text passwords are never stored.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 mb-3">
              <CheckCircle2 className="size-5" />
            </div>
            <h3 className="font-bold text-sm text-foreground">Zero Third-Party Selling</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              We never sell, rent, or trade your phone numbers, email addresses, or personal details with third-party advertisers.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
            <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 mb-3">
              <Server className="size-5" />
            </div>
            <h3 className="font-bold text-sm text-foreground">Essential Storage Only</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              We use session cookies and local storage strictly for portal login, cart state, language (አማርኛ/EN), and theme preferences.
            </p>
          </div>
        </div>

        {/* Detailed Policy Sections */}
        <div className="mt-10 space-y-8 text-foreground text-sm leading-relaxed">
          {/* Section 1 */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                1
              </span>
              የምንሰበስባቸው መረጃዎች (Information We Collect)
            </h2>
            <p className="text-muted-foreground mb-4">
              Depending on how you interact with our online learning platform, we collect only the information needed to provide our active services:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground list-disc list-inside">
              <li>
                <strong className="text-foreground">Student Portal Account Data:</strong> Full name (ሙሉ ስም), phone number or email address, encrypted password hash, optional city and profile avatar, and your system-generated Student ID (e.g., <code className="text-[#155DFC]">STU-...</code>).
              </li>
              <li>
                <strong className="text-foreground">Learning &amp; Certificate Records:</strong> Purchased or unlocked online video courses and technical books/manuals, lesson completion progress, quiz activity, and issued certificate identifiers.
              </li>
              <li>
                <strong className="text-foreground">Chapa Payment References:</strong> Transaction reference codes (<code className="text-[#155DFC]">tx_ref</code>), payment status, and ETB amount returned by Chapa checkout verification. <em>We do not collect or store bank PINs, Telebirr PINs, or payment card numbers on our servers.</em>
              </li>
              <li>
                <strong className="text-foreground">Training &amp; Corporate Inquiries:</strong> Contact details, course interest, or organizational training needs submitted through our student inquiry form, contact page, or Corporate &amp; Institutional Training form.
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                2
              </span>
              መረጃውን ለምን እንጠቀምበታለን? (How We Use Your Information)
            </h2>
            <p className="text-muted-foreground mb-3">
              All collected information is used strictly to operate and support our educational platform and training services:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border/60">
                <p className="font-bold text-foreground">🎓 Student Portal &amp; Course Access</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Managing your student account, unlocking purchased video masterclasses and digital manuals, and syncing your lesson progress across sessions.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border/60">
                <p className="font-bold text-foreground">💳 Chapa Checkout Verification</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Verifying completed Chapa transactions so your digital courses or books are activated immediately on your dashboard.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border/60">
                <p className="font-bold text-foreground">📜 Certificate Issuance &amp; Verification</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Generating completion certificates for finished online video courses and allowing employers or institutions to verify authenticity via our public Certificate Verification tool.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border/60">
                <p className="font-bold text-foreground">💬 Admissions, Corporate &amp; AI Support</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Responding to individual course inquiries, preparing customized corporate training proposals, and assisting visitors through our AI educational advisor chat.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                3
              </span>
              ኩኪዎችና የዳታ ማከማቻ (Cookies &amp; Storage Policy)
            </h2>
            <p className="text-muted-foreground leading-relaxed text-xs sm:text-sm">
              Hello Technology Training believes in clean, non-intrusive web technology. <strong>We do not use invasive third-party advertising cookies or sell your browsing activity.</strong>
            </p>
            <p className="text-muted-foreground leading-relaxed text-xs sm:text-sm mt-2">
              Our site uses only <strong>Essential Functional Storage</strong>:
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground list-disc list-inside">
              <li><strong className="text-foreground">Session Cookies:</strong> Signed HTTP-only cookies that keep students and administrators securely signed in.</li>
              <li><strong className="text-foreground">Cart &amp; Portal Preferences:</strong> Local storage for your selected course/book in the checkout cart, notification read state, and consent banner status.</li>
              <li><strong className="text-foreground">Language &amp; Display Theme:</strong> Remembering your Amharic (አማርኛ) / English selection and Light or Dark Mode preference.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                4
              </span>
              የተማሪዎች መብት (Your Rights &amp; Account Controls)
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
              Every registered student or inquirer has the right to:
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground list-disc list-inside">
              <li>View and update their full name, personal email, phone number, city, and profile picture directly from their Student Dashboard account settings.</li>
              <li>Change their account password at any time from the Security settings tab in the Student Portal.</li>
              <li>Request correction or removal of submitted inquiry records by contacting our support team.</li>
            </ul>
          </section>

          {/* Section 5: Contact Card */}
          <section className="rounded-3xl border border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20 p-6 sm:p-8">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-2">
              <HelpCircle className="size-5 text-[#155DFC]" />
              ጥያቄ ወይም አስተያየት አለዎት? (Questions Regarding Privacy)
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              If you have any questions about our privacy policy or how your account and learning data are handled, please contact us:
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium">
              <a
                href={`tel:${schoolConfig.phone}`}
                className="inline-flex items-center gap-2 rounded-xl border bg-background px-3.5 py-2 text-foreground hover:border-[#155DFC] hover:text-[#155DFC] transition"
              >
                <Phone className="size-3.5 text-[#155DFC]" /> {schoolConfig.phone}
              </a>
              <a
                href={`mailto:${schoolConfig.email}`}
                className="inline-flex items-center gap-2 rounded-xl border bg-background px-3.5 py-2 text-foreground hover:border-[#155DFC] hover:text-[#155DFC] transition"
              >
                <Mail className="size-3.5 text-[#155DFC]" /> {schoolConfig.email}
              </a>
              <span className="inline-flex items-center gap-2 rounded-xl border bg-background px-3.5 py-2 text-muted-foreground">
                <MapPin className="size-3.5 text-[#155DFC]" /> {schoolConfig.address}
              </span>
            </div>
          </section>
        </div>
      </main>
    </SiteShell>
  )
}
