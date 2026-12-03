import { Metadata } from 'next'
import Link from 'next/link'
import {
  RefreshCw,
  BookOpen,
  CreditCard,
  ArrowLeft,
  FileCheck,
  Phone,
} from 'lucide-react'
import { SiteShell } from '@/components/site'
import { schoolConfig } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Refund & Digital Access Policy | Hello Technology Training',
  description:
    'Official refund, duplicate-charge protection, and course exchange policy for online courses and digital books purchased via Chapa at Hello Technology Training (ሄሎ ቴክኖሎጂ ማሰልጠኛ).',
}

export default function RefundPolicyPage() {
  return (
    <SiteShell>
      <main className="container mx-auto max-w-5xl px-4 sm:px-6 py-12 md:py-16">
        {/* Breadcrumb */}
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
                <RefreshCw className="size-4" /> Digital Purchases &amp; Buyer Protection
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                የክፍያ ተመላሽና የኮርስ ቅያሬ ደንብ
              </h1>
              <p className="mt-1 text-base font-semibold text-muted-foreground">
                Refund &amp; Digital Access Policy
              </p>
              <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
                Because our online video courses and technical repair manuals unlock immediately upon payment, this policy explains when you can request a refund, duplicate-charge reversal, or a course exchange credit.
              </p>
            </div>
            <div className="shrink-0 text-xs text-muted-foreground bg-muted/40 p-4 rounded-2xl border border-border/60">
              <p className="font-semibold text-foreground">Payment Gateway:</p>
              <p className="font-mono mt-0.5 text-[#155DFC]">Chapa Checkout (ETB)</p>
              <p className="mt-2 font-semibold text-foreground">Course Swap Option:</p>
              <p className="text-emerald-600 dark:text-emerald-400 font-semibold">Available Before Completion</p>
            </div>
          </div>
        </div>

        {/* 3 Core Options Cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10 text-[#155DFC] mb-3">
              <BookOpen className="size-5" />
            </div>
            <h3 className="font-bold text-sm text-foreground">1. Instant Digital Access</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Paid online courses and digital manuals unlock immediately on your Student Dashboard once Chapa confirms payment.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 mb-3">
              <FileCheck className="size-5" />
            </div>
            <h3 className="font-bold text-sm text-foreground">2. Course Exchange Credit</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Purchased the wrong course or manual? Request a 100% credit swap to another title of equal value before substantial use.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
            <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 mb-3">
              <CreditCard className="size-5" />
            </div>
            <h3 className="font-bold text-sm text-foreground">3. Chapa Refund Window</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Eligible requests within 48 hours of purchase or verified duplicate charges are refunded within 3–5 business days.
            </p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="mt-10 space-y-8 text-foreground text-sm leading-relaxed">
          {/* Section 1: Free & Paid Digital Delivery */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                1
              </span>
              የዲጂታል ኮርሶችና መጻሕፍት አቅርቦት (Digital Delivery &amp; Free Resources)
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground list-disc list-inside">
              <li>
                <strong className="text-foreground">Free Resources (0 ETB):</strong> Free courses and reference manuals unlock immediately in your Student Portal with no charge and require no refund process.
              </li>
              <li>
                <strong className="text-foreground">Paid Online Courses &amp; Manuals:</strong> Upon successful payment through Chapa, access is provisioned directly to your authenticated student account (<code className="text-[#155DFC]">/student/dashboard</code>).
              </li>
              <li>
                <strong className="text-foreground">Failed or Incomplete Chapa Payments:</strong> If a Chapa transaction was interrupted or failed before verification and your account was debited, our team will verify your <code className="text-[#155DFC]">tx_ref</code> and either activate access or issue a full reversal.
              </li>
            </ul>
          </section>

          {/* Section 2: Refund Eligibility Schedule */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                2
              </span>
              የክፍያ ተመላሽ መስፈርቶች (Digital Refund &amp; Exchange Eligibility)
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mb-4">
              Refund and exchange requests for paid online courses and digital manuals are evaluated according to usage and timing:
            </p>

            <div className="overflow-x-auto rounded-2xl border border-border/80">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/40 border-b border-border/80 text-foreground font-bold">
                  <tr>
                    <th className="p-3.5">Scenario (ሁኔታ)</th>
                    <th className="p-3.5">Outcome</th>
                    <th className="p-3.5">Conditions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 text-muted-foreground">
                  <tr>
                    <td className="p-3.5 font-medium text-foreground">Duplicate Charge or Technical Billing Error</td>
                    <td className="p-3.5 font-bold text-emerald-600 dark:text-emerald-400">100% Refund</td>
                    <td className="p-3.5">Verified via Chapa transaction reference (<code className="text-[#155DFC]">tx_ref</code>).</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium text-foreground">Within 48 Hours of Purchase (&lt; 15% Progress)</td>
                    <td className="p-3.5 font-bold text-blue-600 dark:text-sky-400">100% Refund or Swap</td>
                    <td className="p-3.5">Available when minimal lessons have been viewed and no certificate has been issued.</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium text-foreground">Wrong Course / Manual Selected</td>
                    <td className="p-3.5 font-bold text-indigo-600 dark:text-indigo-400">100% Course Credit</td>
                    <td className="p-3.5">Exchange to another online course or manual of equal ETB value within 7 days (if &lt; 15% progress).</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium text-foreground">Substantial Progress (&ge; 15%) or Certificate Issued</td>
                    <td className="p-3.5 font-bold text-rose-600">Non-Refundable</td>
                    <td className="p-3.5">Digital video content or manual access has already been substantially consumed.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 3: Corporate Training Inquiries */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                3
              </span>
              የድርጅቶች ስልጠና (Corporate &amp; Institutional Training)
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
              Submitting a Corporate &amp; Institutional Training inquiry through our website is completely free and carries no obligation. Any refund, rescheduling, or cancellation terms for custom organizational workshops are governed by the signed training proposal agreed with your institution.
            </p>
          </section>

          {/* Section 4: How to Submit a Request */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                4
              </span>
              ማመልከቻ እንዴት ማቅረብ ይቻላል? (How to Submit a Request)
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed mb-3">
              To request a refund, billing verification, or course exchange:
            </p>
            <ol className="space-y-2 text-xs sm:text-sm text-muted-foreground list-decimal list-inside">
              <li>Email us at <code className="text-[#155DFC] font-semibold">{schoolConfig.email}</code> or call <strong className="text-foreground">{schoolConfig.phone}</strong> with your Student ID, registered phone/email, and Chapa transaction reference (<code className="text-[#155DFC]">tx_ref</code>).</li>
              <li>Our support team reviews the transaction and learning progress within <strong>1 to 2 business days</strong>.</li>
              <li>Approved refunds are returned via your original Chapa payment channel within <strong>3 to 5 business days</strong>.</li>
            </ol>
          </section>

          {/* Contact Strip */}
          <section className="rounded-3xl border border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-sm text-foreground">Need Help With a Payment or Course Access?</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Reach out to our support team with your transaction reference and we will resolve it promptly.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`tel:${schoolConfig.phone}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#155DFC] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition"
              >
                <Phone className="size-3.5" /> Call Support ({schoolConfig.phone})
              </a>
            </div>
          </section>
        </div>
      </main>
    </SiteShell>
  )
}
