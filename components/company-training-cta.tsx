'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Building2,
  ArrowRight,
  CheckCircle2,
  X,
  Loader2,
  Send,
  PhoneCall,
  MessageCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { schoolConfig } from '@/lib/data'
import { useLanguage } from '@/components/language-provider'

export function CompanyTrainingCTA() {
  const { language } = useLanguage()
  const isAm = language === 'am'

  const [modalOpen, setModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  // Form states
  const [form, setForm] = useState({
    companyName: '',
    institutionType: 'Hospitals & Healthcare',
    contactPerson: '',
    jobTitle: '',
    email: '',
    phone: '',
    employeeCount: '6 - 15 staff',
    trainingFocus: 'Biomedical & Medical Equipment Electronics',
    location: 'At HelloSchool Advanced Labs (Bahir Dar)',
    message: '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/company-inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit inquiry')
      }

      setSubmitted(true)
    } catch (err: any) {
      setError(
        err.message ||
          (isAm
            ? 'ስህተት ተከስቷል። እባክዎ እንደገና ይሞክሩ።'
            : 'Something went wrong. Please try again.')
      )
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setSubmitted(false)
    setError('')
    setForm({
      companyName: '',
      institutionType: 'Hospitals & Healthcare',
      contactPerson: '',
      jobTitle: '',
      email: '',
      phone: '',
      employeeCount: '6 - 15 staff',
      trainingFocus: 'Biomedical & Medical Equipment Electronics',
      location: 'At HelloSchool Advanced Labs (Bahir Dar)',
      message: '',
    })
    setModalOpen(false)
  }

  return (
    <>
      {/* ── UNIFIED MASTER CTA: INDIVIDUAL & INSTITUTIONAL WORKFORCE ── */}
      <section className="px-5 py-20 lg:px-8">
        <div className="container relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-blue-400/30 bg-gradient-to-br from-[#0c2f86] via-[#1048ca] to-[#155DFC] px-8 py-12 text-white shadow-2xl md:px-14 md:py-16">
          {/* Subtle ambient lighting */}
          <div className="absolute -right-20 -top-20 size-72 rounded-full bg-white/15 blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 size-72 rounded-full bg-sky-300/20 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            {/* Left Content */}
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-sky-200 backdrop-blur-md mb-3">
                <Building2 className="size-3.5" />
                <span>
                  {isAm
                    ? 'የግልና የተቋማት የቴክኒክ ስልጠና'
                    : 'Institutional & Workforce Training'}
                </span>
              </span>

              <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl leading-tight">
                {isAm
                  ? 'ተግባራዊ የቴክኒክ ክህሎት ለመገንባት ዝግጁ ነዎት?'
                  : 'Ready to Build Practical Technical & Repair Skills?'}
              </h2>

              <p className="mt-3.5 text-base sm:text-lg leading-relaxed text-blue-100 max-w-xl">
                {isAm
                  ? 'ለግል ሰልጣኞች በገበያው ተፈላጊ የሆኑ የጥገና ስልጠናዎች፤ እንዲሁም ለሆስፒታሎች፣ ፋብሪካዎችና ተቋማት የተዘጋጀ ብጁ የስራ ኃይል ማብቂያ።'
                  : 'High-impact technical repair training for individuals, plus customized on-site or in-lab workforce development for enterprises and institutions.'}
              </p>

              {/* Quick direct contact pills */}
              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-blue-100 font-medium">
                <a
                  href={`tel:${schoolConfig.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-black/25 px-3 py-1.5 border border-white/20 hover:bg-black/40 transition"
                >
                  <PhoneCall className="size-3.5 text-sky-300" />
                  <span>{schoolConfig.phone}</span>
                </a>
                <a
                  href={`https://wa.me/${schoolConfig.whatsappPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-black/25 px-3 py-1.5 border border-white/20 hover:bg-black/40 transition"
                >
                  <MessageCircle className="size-3.5 text-emerald-300" />
                  <span>WhatsApp</span>
                </a>
                <span className="hidden sm:inline-block text-blue-200/60">•</span>
                <span className="text-sky-200">
                  {isAm ? 'ባሕር ዳር፣ ሲግናል ሞል 4ኛ ፎቅ' : 'Signal Mall 4th Fl, Bahir Dar'}
                </span>
              </div>
            </div>

            {/* Right Action Buttons */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3.5 w-full lg:w-auto shrink-0">
              {/* Primary: Register Online (Individuals) */}
              <Link href="/register">
                <Button
                  size="lg"
                  className="w-full sm:w-auto rounded-xl bg-white px-7 py-6 font-bold text-[#0c2f86] hover:bg-blue-50 shadow-xl hover:scale-[1.02] transition-all text-base"
                >
                  {isAm ? 'አሁኑኑ ይመዝገቡ' : 'Register for Training'}
                  <ArrowRight className="size-4 ml-2" />
                </Button>
              </Link>

              {/* Secondary: Request Institutional Training Modal */}
              <Button
                size="lg"
                variant="outline"
                onClick={() => setModalOpen(true)}
                className="w-full sm:w-auto rounded-xl border-white/60 bg-white/10 px-6 py-6 text-white hover:border-white hover:bg-white/20 transition-all font-semibold text-base"
              >
                <Building2 className="size-4 mr-2" />
                {isAm ? 'የተቋም ስልጠና ይጠይቁ' : 'Institutional Training'}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── MODAL: COMPANY INQUIRY (DEDICATED, NOT MERGED WITH NORMAL CONTACT US) ── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-6 backdrop-blur-md animate-fade-in"
          onClick={() => !loading && setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl my-8 rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-card dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#1048ca] via-[#155DFC] to-[#0c3694] px-6 py-5 text-white">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-white/15 text-white border border-white/20">
                  <Building2 className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {isAm ? 'የተቋማትና የድርጅቶች ስልጠና ጥያቄ ቅጽ' : 'Customized Company Training Inquiry'}
                  </h3>
                  <p className="text-xs text-blue-100">
                    {isAm
                      ? 'የተቋማት ቀጥታ ምዝገባ · የሄሎ ቴክኖሎጂ ኮርፖሬት ፕሮግራሞች'
                      : 'Dedicated institutional intake · Hello Technology Corporate Programs'}
                  </p>
                </div>
              </div>
              <button
                disabled={loading}
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-white/80 transition hover:bg-white/20 hover:text-white"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto">
              {submitted ? (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center animate-scale-in">
                  <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                    <CheckCircle2 className="size-8" />
                  </span>
                  <h4 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
                    {isAm ? 'የተቋም ስልጠና ጥያቄዎ ደርሶናል!' : 'Institutional Inquiry Received!'}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                    {isAm ? (
                      <>
                        እናመሰግናለን <strong>{form.contactPerson}</strong>! ለ<strong>{form.companyName}</strong> ያቀረቡት የተቋም ስልጠና ጥያቄ በኮርፖሬት አስተዳደር ዴስካችን ተመዝግቧል። የተቋማት ስልጠና ዳይሬክተራችን በ24 ሰዓታት ውስጥ ያነጋግርዎታል።
                      </>
                    ) : (
                      <>
                        Thank you, <strong>{form.contactPerson}</strong>. Your customized training request for <strong>{form.companyName}</strong> has been logged in our corporate admin desk. Our institutional training director will reach out to you within 24 hours.
                      </>
                    )}
                  </p>
                  <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Button
                      onClick={handleReset}
                      className="bg-[#155DFC] text-white font-bold hover:bg-[#0D4ECC] shadow-md shadow-blue-500/25"
                    >
                      {isAm ? 'ተጠናቋል' : 'Done'}
                    </Button>
                    <a
                      href={`tel:+251${schoolConfig.phone.replace(/^0/, '').replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#155DFC]"
                    >
                      <PhoneCall className="size-3.5" />
                      {isAm ? 'አስቸኳይ ጥያቄ ካለዎት ይደውሉ፡' : 'Urgent inquiry? Call'} {schoolConfig.phone}
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {error && (
                    <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-600 dark:text-red-300">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {isAm ? 'የተቋሙ / የድርጅቱ ስም *' : 'Organization / Institution Name *'}
                      <input
                        required
                        name="companyName"
                        value={form.companyName}
                        onChange={handleChange}
                        placeholder={isAm ? 'ለምሳሌ፡ ፈለገ ሕይወት ሆስፒታል፣ ባሕር ዳር ዩኒቨርሲቲ' : 'e.g. Felege Hiwot Hospital, BDU, Dangote'}
                        disabled={loading}
                        className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-normal text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {isAm ? 'የተቋሙ የስራ ዘርፍ *' : 'Institution Sector *'}
                      <select
                        required
                        name="institutionType"
                        value={form.institutionType}
                        onChange={handleChange}
                        disabled={loading}
                        className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-normal text-slate-900 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 cursor-pointer dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        <option value="Hospitals & Healthcare">{isAm ? 'ሆስፒታሎችና የጤና ተቋማት' : 'Hospitals & Healthcare'}</option>
                        <option value="Industrial & Manufacturing">{isAm ? 'ኢንዱስትሪና ማምረቻ' : 'Industrial & Manufacturing'}</option>
                        <option value="Universities & Higher Ed">{isAm ? 'ዩኒቨርሲቲዎችና ከፍተኛ ትምህርት' : 'Universities & Higher Ed'}</option>
                        <option value="Telecom & Enterprise IT">{isAm ? 'ቴሌኮም እና የአይቲ ድርጅቶች' : 'Telecom & Enterprise IT'}</option>
                        <option value="Banking & Financial Systems">{isAm ? 'ባንኮችና የፋይናንስ ተቋማት' : 'Banking & Financial Systems'}</option>
                        <option value="Government & Public Agency">{isAm ? 'የመንግስት ተቋማት' : 'Government & Public Agency'}</option>
                        <option value="Other Commercial Institution">{isAm ? 'ሌላ የንግድ ተቋም' : 'Other Commercial Institution'}</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {isAm ? 'የተጠሪው / የስራ ኃላፊው ሙሉ ስም *' : 'Contact Person Full Name *'}
                      <input
                        required
                        name="contactPerson"
                        value={form.contactPerson}
                        onChange={handleChange}
                        placeholder={isAm ? 'ለምሳሌ፡ ዶ/ር አበበ / ኢንጂነር ማርታ' : 'e.g. Dr. Abebe / Eng. Martha'}
                        disabled={loading}
                        className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-normal text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {isAm ? 'የስራ መደብ / ክፍል' : 'Job Title / Department'}
                      <input
                        name="jobTitle"
                        value={form.jobTitle}
                        onChange={handleChange}
                        placeholder={isAm ? 'ለምሳሌ፡ የጥገና ክፍል ኃላፊ / የሰው ኃይል ዳይሬክተር' : 'e.g. Maintenance Head / HR Director'}
                        disabled={loading}
                        className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-normal text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {isAm ? 'ኦፊሴላዊ የድርጅት ኢሜይል *' : 'Official Work Email *'}
                      <input
                        required
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="contact@institution.gov.et"
                        disabled={loading}
                        className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-normal text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {isAm ? 'ስልክ ቁጥር *' : 'Phone Number *'}
                      <input
                        required
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+251 9..."
                        disabled={loading}
                        className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-normal text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {isAm ? 'የሰልጣኞች / የሰራተኞች ብዛት' : 'Trainees / Employees Count'}
                      <select
                        name="employeeCount"
                        value={form.employeeCount}
                        onChange={handleChange}
                        disabled={loading}
                        className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-normal text-slate-900 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 cursor-pointer dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        <option value="1 - 5 staff">{isAm ? '1 - 5 ሰራተኞች' : '1 - 5 staff (Focused Team)'}</option>
                        <option value="6 - 15 staff">{isAm ? '6 - 15 ሰራተኞች' : '6 - 15 staff (Full Department Cohort)'}</option>
                        <option value="16 - 30 staff">{isAm ? '16 - 30 ሰራተኞች' : '16 - 30 staff (Multi-Shift Program)'}</option>
                        <option value="30+ staff">{isAm ? '30+ ሰራተኞች' : '30+ staff (Institutional Scale)'}</option>
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {isAm ? 'የስልጠናው አሰጣጥ ቦታ' : 'Training Delivery Location'}
                      <select
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        disabled={loading}
                        className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-normal text-slate-900 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 cursor-pointer dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        <option value="At HelloSchool Advanced Labs (Bahir Dar)">
                          {isAm ? 'በባህር ዳር ሄሎ ቴክኖሎጂ ላብራቶሪ' : 'At HelloSchool Advanced Labs (Bahir Dar)'}
                        </option>
                        <option value="On-site at our Institution Facility">
                          {isAm ? 'በተቋማችን ቅጥር ግቢ ውስጥ' : 'On-site at our Institution Facility'}
                        </option>
                        <option value="Hybrid (Hands-on Labs + On-site Deployment)">
                          {isAm ? 'የተቀላቀለ (ላብራቶሪ + በተቋሙ)' : 'Hybrid (Hands-on Labs + On-site Deployment)'}
                        </option>
                      </select>
                    </label>
                  </div>

                  <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {isAm ? 'ልዩ የሃርድዌር / የመሳሪያዎች ትኩረት' : 'Specific Hardware / Equipment Focus'}
                    <input
                      name="trainingFocus"
                      value={form.trainingFocus}
                      onChange={handleChange}
                      placeholder={isAm ? 'ለምሳሌ፡ የታካሚ ሞኒተሮች፣ ሲመንስ PLC ቦርዶች፣ የሰርቨር ማዘርቦርዶች...' : 'e.g. Patient monitors, Siemens PLC boards, Dell enterprise servers...'}
                      disabled={loading}
                      className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-normal text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {isAm ? 'ተጨማሪ ፍላጎቶች ወይም የጥገና ተግዳሮቶች' : 'Additional Requirements or Maintenance Challenges'}
                    <textarea
                      name="message"
                      rows={3}
                      value={form.message}
                      onChange={handleChange}
                      placeholder={isAm ? 'ሰራተኞችዎ የሚጠግኗቸውን እቃዎች፣ የሚያጋጥሟችሁን የቴክኒክ ችግሮች ወይም የጊዜ ምርጫዎን ይግለጹ...' : 'Describe the devices your staff maintains, the technical obstacles you face, or timeline preferences...'}
                      disabled={loading}
                      className="rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm font-normal text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>

                  <div className="pt-2 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
                    <p className="text-[11px] text-slate-500">
                      {isAm
                        ? '* ይህ ቅጽ በቀጥታ ወደ ተቋማት ስልጠና አስተባባሪ ይላካል።'
                        : '* This inquiry routes directly to the corporate training coordinator.'}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setModalOpen(false)}
                        disabled={loading}
                        className="border-slate-300 bg-transparent text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        {isAm ? 'ይቅር' : 'Cancel'}
                      </Button>
                      <Button
                        type="submit"
                        disabled={loading}
                        className="bg-[#155DFC] text-white font-bold hover:bg-[#0D4ECC] shadow-lg shadow-blue-500/25"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="mr-2 size-4 animate-spin" />
                            {isAm ? 'በመላክ ላይ...' : 'Submitting...'}
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 size-4" />
                            {isAm ? 'ጥያቄውን ላክ' : 'Submit Inquiry'}
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
