'use client'

import { useState } from 'react'
import {
  Printer,
  X,
  Award,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { schoolConfig } from '@/lib/data'
import { useLanguage } from '@/components/language-provider'

export type CertificateData = {
  certificateNumber: string
  studentName: string
  studentId: string
  courseTitle: string
  courseLevel?: string
  batchNumber?: string
  completionDate?: string
  issueDate?: string
  grade?: string
  verificationUrl?: string
}

interface StudentCertificateProps {
  isOpen: boolean
  onClose: () => void
  data: CertificateData
}

export function StudentCertificate({ isOpen, onClose, data }: StudentCertificateProps) {
  const { language } = useLanguage()
  const isAm = language === 'am'
  const [certLang, setCertLang] = useState<'bilingual' | 'am' | 'en'>('bilingual')

  if (!isOpen) return null

  const handlePrint = () => {
    window.print()
  }

  const issueDateFormatted = data.issueDate
    ? new Date(data.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const verificationUrl =
    data.verificationUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/verify/certificate?id=${encodeURIComponent(data.certificateNumber || data.studentId)}`
      : `https://hellotechnology.edu.et/verify/certificate?id=${encodeURIComponent(data.certificateNumber || data.studentId)}`)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-4 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
      {/* Print Stylesheet Injection */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @media print {
            @page {
              size: landscape;
              margin: 6mm;
            }
            body {
              background: white !important;
            }
            body * {
              visibility: hidden;
            }
            #printable-certificate, #printable-certificate * {
              visibility: visible;
            }
            #printable-certificate {
              position: fixed !important;
              left: 0 !important;
              top: 0 !important;
              width: 100vw !important;
              max-width: none !important;
              margin: 0 !important;
              padding: 12px !important;
              border: none !important;
              box-shadow: none !important;
              background: white !important;
              color: black !important;
            }
          }
        `,
      }} />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-5xl my-auto max-h-[95vh] flex flex-col rounded-2xl sm:rounded-3xl border border-amber-500/30 bg-card shadow-2xl overflow-hidden print:border-none print:shadow-none print:rounded-none print:w-full print:max-w-none print:max-h-none print:block">
        
        {/* Top Control Bar (Screen only, hidden when printing) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between px-3 sm:px-6 py-3 border-b bg-muted/70 print:hidden gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <span className="flex size-8 sm:size-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
              <Award className="size-4 sm:size-5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-foreground truncate">
                {isAm ? 'የሙያ ብቃት ማረጋገጫ ምስክር ወረቀት' : 'Certificate of Technical Competence'}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-muted-foreground font-mono truncate">
                Serial: {data.certificateNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Language filter switch for certificate */}
            <div className="flex items-center rounded-xl border border-border/80 bg-background p-0.5 text-[11px] sm:text-xs">
              <button
                onClick={() => setCertLang('bilingual')}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-bold transition ${
                  certLang === 'bilingual' ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Dual
              </button>
              <button
                onClick={() => setCertLang('en')}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-bold transition ${
                  certLang === 'en' ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setCertLang('am')}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-bold transition ${
                  certLang === 'am' ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                አማ
              </button>
            </div>

            <Button
              onClick={handlePrint}
              size="sm"
              className="rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] sm:text-xs gap-1 sm:gap-1.5 shadow-md shadow-blue-500/20 px-2.5 sm:px-3 h-8 sm:h-9"
            >
              <Printer className="size-3.5" />
              <span className="hidden xs:inline">{isAm ? 'አትም / አውርድ' : 'Print / Download'}</span>
              <span className="xs:hidden">Print</span>
            </Button>

            <button
              onClick={onClose}
              className="p-1 sm:p-1.5 rounded-xl hover:bg-muted text-muted-foreground transition"
              aria-label="Close"
            >
              <X className="size-4 sm:size-5" />
            </button>
          </div>
        </div>

        {/* ─── SCROLLABLE / RESPONSIVE CERTIFICATE CANVAS ─── */}
        <div className="overflow-auto flex-1 p-2 sm:p-6 md:p-8 bg-slate-900/10 dark:bg-black/40 print:p-0 print:bg-white print:overflow-visible">
          <div
            id="printable-certificate"
            className="w-full max-w-4xl mx-auto relative p-3 sm:p-8 md:p-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-50/50 via-white to-blue-50/30 dark:from-slate-950 dark:via-card dark:to-blue-950/20 text-slate-900 dark:text-slate-100 print:text-black print:bg-white print:p-6 print:rounded-none shadow-sm"
          >
            {/* Ornate Outer Border */}
            <div className="relative border-2 sm:border-4 border-double border-amber-600/60 dark:border-amber-500/50 p-3 sm:p-8 rounded-lg sm:rounded-xl print:border-amber-700 print:p-6">
              
              {/* Decorative Corner Ornaments */}
              <div className="absolute -top-2 -left-2 sm:-top-3 sm:-left-3 size-4 sm:size-6 border-t-2 sm:border-t-4 border-l-2 sm:border-l-4 border-blue-600" />
              <div className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3 size-4 sm:size-6 border-t-2 sm:border-t-4 border-r-2 sm:border-r-4 border-blue-600" />
              <div className="absolute -bottom-2 -left-2 sm:-bottom-3 sm:-left-3 size-4 sm:size-6 border-b-2 sm:border-b-4 border-l-2 sm:border-l-4 border-blue-600" />
              <div className="absolute -bottom-2 -right-2 sm:-bottom-3 sm:-right-3 size-4 sm:size-6 border-b-2 sm:border-b-4 border-r-2 sm:border-r-4 border-blue-600" />

              {/* Subtle Watermark in Center */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.03] dark:opacity-[0.05] print:opacity-[0.04]">
                <div className="text-center font-black tracking-widest text-4xl sm:text-7xl md:text-8xl uppercase font-serif select-none">
                  HELLO TECH
                </div>
              </div>

              {/* Top Institutional Header */}
              <div className="text-center space-y-1 sm:space-y-1.5 pb-4 sm:pb-6 border-b border-amber-500/20 print:border-neutral-300">
                <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                  <span className="h-0.5 w-6 sm:w-16 bg-amber-500/60" />
                  <span className="text-[9px] sm:text-[11px] md:text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 print:text-amber-800 text-center">
                    {certLang !== 'en' && 'በኢትዮጵያ ፌዴራላዊ ዴሞክራሲያዊ ሪፐብሊክ የቴክኒክና ሙያ ስልጠና ማዕቀፍ'}
                    {certLang === 'bilingual' && ' · '}
                    {certLang !== 'am' && 'FEDERAL DEMOCRATIC REPUBLIC OF ETHIOPIA TVET FRAMEWORK'}
                  </span>
                  <span className="h-0.5 w-6 sm:w-16 bg-amber-500/60" />
                </div>

                {/* Main Institution Brand */}
                <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground print:text-black font-serif pt-1">
                  {certLang !== 'en' && schoolConfig.name}
                  {certLang === 'bilingual' && (
                    <span className="block text-base sm:text-xl md:text-2xl text-blue-700 dark:text-sky-400 print:text-blue-900 font-sans font-black tracking-normal mt-0.5">
                      {schoolConfig.englishName}
                    </span>
                  )}
                  {certLang === 'en' && schoolConfig.englishName}
                </h1>

                <p className="text-[10px] sm:text-xs text-muted-foreground print:text-neutral-600">
                  Bahir Dar, Ethiopia · Accredited Vocational Training Institute
                </p>

                {/* Certificate Title Badge */}
                <div className="pt-2 sm:pt-3">
                  <span className="inline-block px-3 sm:px-5 py-1 sm:py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-blue-500/10 to-amber-500/20 border border-amber-500/30 text-[10px] sm:text-xs md:text-sm font-extrabold uppercase tracking-wide text-blue-900 dark:text-sky-300 print:text-black">
                    {certLang === 'am' && 'የቴክኒክና ሙያ ብቃት ማረጋገጫ ምስክር ወረቀት'}
                    {certLang === 'en' && 'Certificate of Technical Occupational Competence'}
                    {certLang === 'bilingual' && 'የቴክኒክና ሙያ ብቃት ማረጋገጫ ምስክር ወረቀት · Certificate of Technical Competence'}
                  </span>
                </div>
              </div>

              {/* Recipient Presentation */}
              <div className="text-center my-5 sm:my-8 space-y-3 sm:space-y-4">
                <p className="text-[11px] sm:text-sm font-serif italic text-muted-foreground print:text-neutral-600">
                  {certLang !== 'en' && 'ይህ ምስክር ወረቀት የተሰጠው ለ፦'}
                  {certLang === 'bilingual' && ' / '}
                  {certLang !== 'am' && 'This is to officially certify that:'}
                </p>

                <div className="my-1 sm:my-2">
                  <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-foreground print:text-black tracking-tight font-serif underline decoration-amber-500/40 underline-offset-4 sm:underline-offset-8 break-words px-2">
                    {data.studentName}
                  </h2>
                  <p className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs font-mono font-bold text-blue-600 dark:text-sky-400 print:text-blue-800">
                    Trainee Portal ID: {data.studentId}
                  </p>
                </div>

                <p className="text-[11px] sm:text-xs md:text-sm text-muted-foreground print:text-neutral-700 max-w-2xl mx-auto leading-relaxed px-2">
                  {certLang !== 'en' && (
                    <span>
                      በሄሎ ቴክኖሎጂ ማሰልጠኛ የተዘጋጀውን የተግባር ላብራቶሪ ስልጠና፣ የመሳሪያዎች ዲያግኖስቲክስ እና የCOC ደረጃ ብቃት መስፈርቶችን በተሳካ ሁኔታ በማጠናቀቁ/ቋ ይህ የሙያ ብቃት ማረጋገጫ ተሰጥቷል።
                    </span>
                  )}
                  {certLang === 'bilingual' && <br />}
                  {certLang !== 'am' && (
                    <span>
                      has demonstrated verified practical competence, diagnostic mastery, and hands-on occupational excellence in accordance with accredited TVET benchmarks in:
                    </span>
                  )}
                </p>

                {/* Awarded Course Box */}
                <div className="inline-block p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-600/10 via-amber-500/10 to-blue-600/10 border-2 border-blue-600/30 print:border-neutral-400 print:bg-neutral-50 max-w-xl mx-auto">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 print:text-blue-900 block">
                    {data.courseLevel || 'Accredited Practical Specialty Track'}
                  </span>
                  <h3 className="text-base sm:text-xl md:text-2xl font-black text-foreground print:text-black mt-0.5">
                    {data.courseTitle}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground print:text-neutral-600 mt-1">
                    Learning Mode: 100% Self-Paced Technical Mastery · Grade: {data.grade || 'Excellence (Distinction)'}
                  </p>
                </div>
              </div>

              {/* Bottom Row: Official Gold Seal, QR Code, Signatures */}
              <div className="pt-4 sm:pt-6 border-t border-amber-500/20 print:border-neutral-300 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 items-center text-center">
                
                {/* Left: Gold Seal Graphic */}
                <div className="flex flex-col items-center justify-center order-2 sm:order-1">
                  <div className="relative flex size-18 sm:size-22 items-center justify-center rounded-full bg-gradient-to-tr from-amber-600 via-yellow-400 to-amber-500 text-blue-950 font-black shadow-md sm:shadow-lg shadow-amber-500/30 border-2 sm:border-4 border-amber-200">
                    <div className="absolute inset-1 rounded-full border border-dashed border-amber-900/40" />
                    <div className="text-center">
                      <Sparkles className="size-3.5 sm:size-4 mx-auto text-amber-950 mb-0.5" />
                      <span className="text-[7px] sm:text-[8px] font-black uppercase tracking-tighter block leading-tight">
                        OFFICIAL SEAL
                      </span>
                      <span className="text-[6px] sm:text-[7px] font-bold block opacity-80">
                        HELLO TECH
                      </span>
                    </div>
                  </div>
                  <span className="mt-1.5 sm:mt-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400 print:text-neutral-700">
                    Accredited TVET Seal
                  </span>
                </div>

                {/* Center: Digital Verification QR & Serial */}
                <div className="flex flex-col items-center justify-center space-y-1 order-1 sm:order-2">
                  <a
                    href={verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 sm:p-2 rounded-xl bg-white border border-neutral-300 shadow-sm inline-block group hover:ring-2 hover:ring-blue-500 transition cursor-pointer"
                    title="Click or scan to verify credential"
                  >
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(verificationUrl)}`}
                      alt="Scan to verify certificate"
                      className="size-14 sm:size-18 object-contain mx-auto"
                      loading="eager"
                    />
                  </a>

                  <p className="font-mono text-[9px] sm:text-[10px] font-bold text-foreground print:text-black">
                    {data.certificateNumber}
                  </p>
                  <p className="text-[8px] sm:text-[9px] text-muted-foreground print:text-neutral-500">
                    Scan to verify online authenticity
                  </p>
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground print:text-neutral-600">
                    Issued: <strong>{issueDateFormatted}</strong>
                  </p>
                </div>

                {/* Right: Authorizing Signatures (Updated with Director: Haileyesus Muluken) */}
                <div className="flex flex-col justify-center space-y-3 sm:space-y-4 text-xs order-3">
                  <div>
                    <div className="w-36 sm:w-44 border-b-2 border-slate-400 dark:border-slate-600 print:border-black mx-auto mb-1">
                      <span className="font-serif italic text-xs sm:text-sm text-blue-700 dark:text-sky-300 print:text-black font-semibold">
                        Haileyesus Muluken
                      </span>
                    </div>
                    <p className="font-bold text-foreground print:text-black text-[10px] sm:text-[11px]">
                      {certLang === 'am' ? 'ኃይለየሱስ ሙሉቀን · ማኔጂንግ ዳይሬክተር እና ዲን' : 'Haileyesus Muluken · Managing Director & Dean'}
                    </p>
                    <p className="text-[8px] sm:text-[9px] text-muted-foreground print:text-neutral-500">
                      {schoolConfig.name}
                    </p>
                  </div>

                  <div>
                    <div className="w-36 sm:w-44 border-b-2 border-slate-400 dark:border-slate-600 print:border-black mx-auto mb-1">
                      <span className="font-serif italic text-xs sm:text-sm text-blue-700 dark:text-sky-300 print:text-black font-semibold">
                        Worku Alemayehu
                      </span>
                    </div>
                    <p className="font-bold text-foreground print:text-black text-[10px] sm:text-[11px]">
                      Head of Technical Training &amp; COC
                    </p>
                    <p className="text-[8px] sm:text-[9px] text-muted-foreground print:text-neutral-500">
                      Lead Practical Workshop Instructor
                    </p>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
