'use client'

import { useEffect, useState, useMemo, useRef } from 'react'
import {
  ShieldCheck,
  LogOut,
  Trash2,
  Loader2,
  Plus,
  X,
  BookOpen,
  Folder,
  Users,
  User as UserIcon,
  UserCog,
  ExternalLink,
  Check,
  KeyRound,
  Camera,
  Sparkles,
  Shield,
  AlertCircle,
  Eye,
  GraduationCap,
  ChevronUp,
  ChevronDown,
  Upload,
  Video,
  Play,
  DollarSign,
  LayoutDashboard,
  HelpCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useConfirm } from '@/components/ui/dialog-modal'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  InstructorsView,
  InstructorModal,
  AdminInstructor,
} from '@/components/admin-extra-views'
import { AdminLibraryView } from '@/components/admin-library-view'
import {
  AdminInquiriesNotification,
  AdminInquiryReaderModal,
  AdminCompanyInquiry,
  UnifiedInquiry,
} from '@/components/admin-inquiries-notification'
import { AdminDashboardView } from '@/components/admin-dashboard-view'

/* ──────────────────────────────────────────────────────────────
   Shared types
   ────────────────────────────────────────────────────────────── */
type Inquiry = {
  id: string
  studentName: string
  email: string | null
  phone: string
  course: string | null
  preferredContact: string | null
  experience: string | null
  message: string | null
  status: string
  createdAt: string
  updatedAt?: string
}
type LibraryItem = {
  id: string
  title: string
  subtitle?: string | null
  category: string
  description: string | null
  format: string | null
  level: string | null
  status: string
  price: string | null
  priceETB?: number | null
  pages: string | null
  fileUrl: string | null
  thumbnailUrl?: string | null
  instructor?: string | null
  instructorRole?: string | null
  rating?: number | null
  reviewCount?: number | null
  badgeText?: string | null
  skillsLearned?: string | null
  lessons?: any
  chapters?: any
  published: boolean
  sortOrder: number
}
type User = {
  id: string
  email: string
  role: string
  name: string | null
  avatarUrl?: string | null
}

const LIBRARY_STATUS = ['Coming Soon', 'Available', 'Draft']

/* ──────────────────────────────────────────────────────────────
   Modal component (shared)
   ────────────────────────────────────────────────────────────── */
function Modal({
  open,
  onClose,
  title,
  children,
  width = 'max-w-3xl',
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  width?: string
}) {
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${width} my-8 rounded-3xl border bg-card shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  )
}

function Field({
  label,
  children,
  className = '',
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <label className={`flex flex-col gap-1.5 text-sm font-medium ${className}`}>
      <span>{label}</span>
      {children}
    </label>
  )
}

const inputCls =
  'h-11 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary'
const textareaCls =
  'rounded-lg border bg-background px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-primary'

/* ──────────────────────────────────────────────────────────────
   Main page
   ────────────────────────────────────────────────────────────── */
export default function AdminPage() {
  const { confirm, alert } = useConfirm()
  const [user, setUser] = useState<User | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [tab, setTab] = useState<
    | 'dashboard'
    | 'library'
    | 'instructors'
    | 'profile'
  >('dashboard')
  const [loading, setLoading] = useState(false)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  // Profile dropdown menu states
  const [sidebarProfileOpen, setSidebarProfileOpen] = useState(false)
  const [headerProfileOpen, setHeaderProfileOpen] = useState(false)
  const sidebarProfileRef = useRef<HTMLDivElement>(null)
  const headerProfileRef = useRef<HTMLDivElement>(null)

  // Selected Inquiry for Detailed Reader Modal
  const [readerInquiry, setReaderInquiry] = useState<UnifiedInquiry | null>(null)

  // Company Inquiries state
  const [companyInquiries, setCompanyInquiries] = useState<AdminCompanyInquiry[]>([])

  // Instructors state
  const [instructors, setInstructors] = useState<AdminInstructor[]>([])
  const [instructorOpen, setInstructorOpen] = useState(false)
  const [editingInstructor, setEditingInstructor] = useState<AdminInstructor | null>(null)

  // Inquiries state
  const [inquiries, setInquiries] = useState<Inquiry[]>([])

  // Library state
  const [library, setLibrary] = useState<LibraryItem[]>([])
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [editingLibrary, setEditingLibrary] = useState<LibraryItem | null>(null)


  /* ─── Session check ─── */
  useEffect(() => {
    fetch('/api/admin/me')
      .then((r) => r.json())
      .then((d) => d.user && setUser(d.user))
      .catch(() => {})
  }, [])

  /* ─── Close profile dropdowns on click outside ─── */
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      if (sidebarProfileRef.current && !sidebarProfileRef.current.contains(target)) {
        setSidebarProfileOpen(false)
      }
      if (headerProfileRef.current && !headerProfileRef.current.contains(target)) {
        setHeaderProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  /* ─── Load data on tab change ─── */
  useEffect(() => {
    if (!user) return
    loadInquiries()
    loadCompanyInquiries()
    if (tab === 'library') loadLibrary()
    if (tab === 'instructors') loadInstructors()
  }, [user, tab])

  /* ─── Loaders ─── */
  async function loadInquiries() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/inquiries')
      const d = await res.json()
      if (res.ok) {
        setInquiries(d.items || [])
      }
    } finally {
      setLoading(false)
    }
  }
  async function loadLibrary() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/library')
      const d = await res.json()
      if (res.ok) setLibrary(d.items || [])
    } finally {
      setLoading(false)
    }
  }
  async function loadInstructors() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/instructors')
      const d = await res.json()
      if (res.ok) setInstructors(d.items || [])
    } finally {
      setLoading(false)
    }
  }

  /* ─── Auth ─── */
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoginError('')
    setLoggingIn(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Login failed')
      setUser(d.user)
    } catch (err: any) {
      setLoginError(err.message)
    } finally {
      setLoggingIn(false)
    }
  }
  async function handleLogout() {
    fetch('/api/admin/logout', { method: 'POST' }).then(() => {
      setUser(null)
      setEmail('')
      setPassword('')
    })
  }

  /* ─── Inquiry operations ─── */
  async function updateInquiryStatus(id: string, status: string) {
    setSavingId(id)
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (!res.ok) throw new Error('Status update failed')
      setInquiries((p) => p.map((i) => (i.id === id ? { ...i, status } : i)))
      loadInquiries()
    } catch (e: any) {
      await alert({
        title: 'Status Update Failed',
        message: e.message || 'Failed to update inquiry status',
        variant: 'danger',
      })
    } finally {
      setSavingId(null)
    }
  }

  async function bulkUpdateInquiryStatus(ids: string[], status: string) {
    if (ids.length === 0) return
    setLoading(true)
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status }),
      })
      if (!res.ok) throw new Error('Bulk update failed')
      setInquiries((p) =>
        p.map((i) => (ids.includes(i.id) ? { ...i, status } : i))
      )
      loadInquiries()
    } catch (e: any) {
      await alert({
        title: 'Bulk Update Failed',
        message: e.message || 'Failed to update inquiries',
        variant: 'danger',
      })
    } finally {
      setLoading(false)
    }
  }

  async function deleteInquiry(id: string) {
    const ok = await confirm({
      title: 'Delete Inquiry',
      message: 'Are you sure you want to delete this student inquiry?',
      confirmText: 'Delete',
      variant: 'danger',
    })
    if (!ok) return
    setSavingId(id)
    try {
      const res = await fetch(`/api/admin/inquiries?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      setInquiries((p) => p.filter((i) => i.id !== id))
      loadInquiries()
    } catch (e: any) {
      await alert({
        title: 'Delete Failed',
        message: e.message || 'Failed to delete inquiry',
        variant: 'danger',
      })
    } finally {
      setSavingId(null)
    }
  }

  /* ─── Library operations ─── */
  function openNewLibrary() {
    setEditingLibrary({
      id: '',
      title: '',
      subtitle: '',
      category: 'Online Course',
      description: '',
      format: 'Video Masterclass',
      level: 'All Skill Levels',
      status: 'Available',
      price: '850 ETB',
      priceETB: 850,
      pages: '6:00 Hours · 18 Lessons',
      fileUrl: '',
      thumbnailUrl: '/images/course-preview-hero.jpg',
      instructor: 'Hello Technology Academy',
      instructorRole: 'Lead Hardware Diagnostic Instructor',
      rating: 4.9,
      reviewCount: 95,
      badgeText: 'Popular',
      skillsLearned: 'Schematic tracing, Multimeter diagnosis, Board repair, BGA reballing',
      lessons: [],
      chapters: [],
      published: true,
      sortOrder: library.length,
    })
    setLibraryOpen(true)
  }
  function openEditLibrary(l: LibraryItem) {
    const pETB = typeof l.priceETB === 'number'
      ? l.priceETB
      : parseInt(String(l.price || '').replace(/[^0-9]/g, ''), 10) || 0
    let parsedLessons = []
    try {
      parsedLessons = typeof l.lessons === 'string' ? JSON.parse(l.lessons) : (l.lessons || [])
    } catch {}
    let parsedChapters = []
    try {
      parsedChapters = typeof l.chapters === 'string' ? JSON.parse(l.chapters) : (l.chapters || [])
    } catch {}

    setEditingLibrary({
      ...l,
      priceETB: pETB,
      price: l.price || (pETB === 0 ? 'Free' : `${pETB} ETB`),
      subtitle: l.subtitle || '',
      category: l.category || 'Online Course',
      thumbnailUrl: l.thumbnailUrl || '/images/course-preview-hero.jpg',
      fileUrl: l.fileUrl || '',
      instructor: l.instructor || 'Hello Technology Academy',
      instructorRole: l.instructorRole || 'Lead Hardware Diagnostic Instructor',
      rating: l.rating ?? 4.9,
      reviewCount: l.reviewCount ?? 100,
      badgeText: l.badgeText || (pETB === 0 ? 'Free' : 'Popular'),
      skillsLearned: l.skillsLearned || '',
      lessons: parsedLessons,
      chapters: parsedChapters,
    })
    setLibraryOpen(true)
  }
  async function saveLibrary(formData: LibraryItem) {
    setSavingId('library')
    try {
      const isNew = !editingLibrary?.id
      const body = isNew ? { ...formData } : { ...formData, id: editingLibrary!.id }
      const res = await fetch('/api/admin/library', {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const d = await res.json()
        await alert({
          title: 'Save Failed',
          message: d.error || 'Failed to save library resource',
          variant: 'danger',
        })
        return
      }
      setLibraryOpen(false)
      setEditingLibrary(null)
      loadLibrary()
    } finally {
      setSavingId(null)
    }
  }
  async function deleteLibrary(id: string) {
    const ok = await confirm({
      title: 'Delete Library Resource',
      message: 'Are you sure you want to delete this library resource?',
      confirmText: 'Delete',
      variant: 'danger',
    })
    if (!ok) return
    setSavingId(id)
    try {
      await fetch(`/api/admin/library?id=${id}`, { method: 'DELETE' })
      loadLibrary()
    } finally {
      setSavingId(null)
    }
  }


  /* ─── Extra Operations ─── */
  async function saveInstructor(data: Partial<AdminInstructor>) {
    const isEdit = Boolean(data.id)
    const method = isEdit ? 'PUT' : 'POST'
    const res = await fetch('/api/admin/instructors', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const d = await res.json()
    if (!res.ok) throw new Error(d.error || 'Failed to save instructor')
    loadInstructors()
  }
  async function deleteInstructor(id: string) {
    const ok = await confirm({
      title: 'Delete Instructor',
      message: 'Are you sure you want to delete this instructor?',
      confirmText: 'Delete',
      variant: 'danger',
    })
    if (!ok) return
    setSavingId(id)
    try {
      const res = await fetch(`/api/admin/instructors?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      loadInstructors()
    } finally {
      setSavingId(null)
    }
  }

  /* ─── Company Inquiries operations ─── */
  async function loadCompanyInquiries() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/company-inquiries')
      const d = await res.json()
      if (res.ok) {
        setCompanyInquiries(d.items || [])
      }
    } finally {
      setLoading(false)
    }
  }

  async function updateCompanyInquiryStatus(id: string, status: string) {
    setSavingId(id)
    try {
      const res = await fetch('/api/admin/company-inquiries', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (res.ok) {
        setCompanyInquiries((p) => p.map((i) => (i.id === id ? { ...i, status } : i)))
        loadCompanyInquiries()
      }
    } finally {
      setSavingId(null)
    }
  }

  async function updateCompanyInquiryNotes(id: string, adminNotes: string) {
    setSavingId(id)
    try {
      const res = await fetch('/api/admin/company-inquiries', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, adminNotes }),
      })
      if (res.ok) {
        setCompanyInquiries((p) => p.map((i) => (i.id === id ? { ...i, adminNotes } : i)))
      }
    } finally {
      setSavingId(null)
    }
  }

  async function deleteCompanyInquiry(id: string) {
    const ok = await confirm({
      title: 'Delete Company Inquiry',
      message: 'Are you sure you want to delete this company inquiry?',
      confirmText: 'Delete',
      variant: 'danger',
    })
    if (!ok) return
    setSavingId(id)
    try {
      const res = await fetch(`/api/admin/company-inquiries?id=${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setCompanyInquiries((p) => p.filter((i) => i.id !== id))
        loadCompanyInquiries()
      }
    } finally {
      setSavingId(null)
    }
  }

  /* ─── Unified Inquiries helpers for Notification Bell & Reader Modal ─── */
  const allUnifiedInquiries: UnifiedInquiry[] = useMemo(() => {
    const list: UnifiedInquiry[] = []
    for (const item of inquiries) {
      list.push({
        kind: 'student',
        id: item.id,
        title: item.studentName,
        subtitle: item.course || 'General Technical Training',
        contactPhone: item.phone,
        contactEmail: item.email,
        message: item.message,
        status: item.status,
        createdAt: item.createdAt,
        data: item,
      })
    }
    for (const item of companyInquiries) {
      list.push({
        kind: 'company',
        id: item.id,
        title: item.companyName,
        subtitle: `${item.contactPerson}${item.jobTitle ? ` (${item.jobTitle})` : ''} · ${item.trainingFocus || item.institutionType}`,
        contactPhone: item.phone,
        contactEmail: item.email,
        message: item.message,
        status: item.status,
        createdAt: item.createdAt,
        data: item,
      })
    }
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [inquiries, companyInquiries])

  async function handleReaderUpdateStatus(id: string, kind: 'student' | 'company', status: string) {
    if (kind === 'student') {
      await updateInquiryStatus(id, status)
      setReaderInquiry((prev) =>
        prev && prev.kind === 'student' && prev.id === id
          ? { ...prev, status, data: { ...prev.data, status } }
          : prev
      )
    } else {
      await updateCompanyInquiryStatus(id, status)
      setReaderInquiry((prev) =>
        prev && prev.kind === 'company' && prev.id === id
          ? { ...prev, status, data: { ...prev.data, status } }
          : prev
      )
    }
  }

  async function handleReaderDelete(id: string, kind: 'student' | 'company') {
    if (kind === 'student') {
      await deleteInquiry(id)
    } else {
      await deleteCompanyInquiry(id)
    }
  }

  async function markAllInquiriesAsRead() {
    const unreadStudentIds = inquiries.filter((i) => i.status === 'New').map((i) => i.id)
    const unreadCompanyIds = companyInquiries.filter((i) => i.status === 'New').map((i) => i.id)
    if (unreadStudentIds.length > 0) {
      await bulkUpdateInquiryStatus(unreadStudentIds, 'Contacted')
    }
    if (unreadCompanyIds.length > 0) {
      await fetch('/api/admin/company-inquiries', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: unreadCompanyIds, status: 'Contacted' }),
      })
      loadCompanyInquiries()
    }
  }

  /* ──────────────────────────────────────────────────────────
     LOGIN SCREEN
     ────────────────────────────────────────────────────────── */
  if (!user) {
    return (
      <div className="relative min-h-screen bg-gradient-to-br from-[#1048ca] via-[#155DFC] to-[#0c3694] flex flex-col items-center justify-center px-5">
        <div className="absolute top-4 right-4 z-10">
          <ThemeToggle size="sm" className="border-white/20 bg-white/10 text-white hover:bg-white/20" />
        </div>
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <img
            src="/images/helloschool.jpg?v=2"
            alt="Hello Technology Training"
            className="size-16 rounded-full object-cover shadow-xl"
          />
          <p className="text-xs font-bold uppercase tracking-widest text-blue-100">Hello Technology · Admin Portal</p>
        </div>

        <div className="w-full max-w-sm rounded-3xl border border-white/30 bg-white p-8 shadow-2xl text-slate-900">
          <div className="flex flex-col items-center text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-[#155DFC] shadow-xs">
              <ShieldCheck className="size-7" />
            </span>
            <h1 className="mt-4 text-xl font-extrabold text-slate-900">Staff Login</h1>
            <p className="mt-1 text-sm text-slate-500">
              Sign in to manage self-paced learners, enrollments, and curriculum.
            </p>
          </div>
          <form onSubmit={handleLogin} className="mt-7 flex flex-col gap-4">
            <Field label="Email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                placeholder="admin@example.com"
                required
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#155DFC] focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                placeholder="••••••••"
                required
              />
            </Field>
            {loginError && (
              <p className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 font-medium">{loginError}</p>
            )}
            <Button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-[#155DFC] text-white hover:bg-blue-700 font-bold shadow-md shadow-blue-500/25 transition-all duration-200"
            >
              {loggingIn ? (
                <><Loader2 className="mr-2 size-4 animate-spin" />Signing in...</>
              ) : (
                'Sign in'
              )}
            </Button>
          </form>
        </div>
      </div>
    )
  }

  /* ──────────────────────────────────────────────────────────
     DASHBOARD (Grouped Navigation)
     ────────────────────────────────────────────────────────── */
  type AdminTabId =
    | 'dashboard'
    | 'library'
    | 'instructors'
    | 'profile'

  interface AdminNavItem {
    id: AdminTabId
    label: string
    shortLabel: string
    icon: React.ComponentType<{ className?: string }>
    count: number
    badge: string | number | null
  }

  interface AdminNavGroup {
    id: string
    title: string
    icon: React.ComponentType<{ className?: string }>
    items: AdminNavItem[]
  }

  const adminNavGroups: AdminNavGroup[] = [
    {
      id: 'analytics',
      title: 'Executive Intelligence',
      icon: LayoutDashboard,
      items: [
        {
          id: 'dashboard',
          label: 'Executive Dashboard',
          shortLabel: 'Dashboard',
          icon: LayoutDashboard,
          count: 0,
          badge: 'Live',
        },
      ],
    },
    {
      id: 'content',
      title: 'Content Management',
      icon: BookOpen,
      items: [
        { id: 'library', label: 'Online Courses & Resources', shortLabel: 'Online Courses', icon: Folder, count: library.length, badge: null },
      ],
    },
    {
      id: 'campus',
      title: 'Faculty & Mentors',
      icon: GraduationCap,
      items: [
        { id: 'instructors', label: 'Instructors', shortLabel: 'Instructors', icon: GraduationCap, count: instructors.length, badge: null },
      ],
    },
  ]

  const profileItem = {
    id: 'profile' as const,
    label: 'My Admin Profile',
    shortLabel: 'Profile',
    icon: UserCog,
    count: 0,
    badge: null,
  }
  const profileGroup = {
    id: 'settings',
    title: 'Account & Settings',
    icon: UserCog,
    items: [profileItem],
  }

  const allNavItems = adminNavGroups.flatMap((g) => g.items)
  const currentItem =
    tab === 'profile'
      ? profileItem
      : allNavItems.find((n) => n.id === tab) || allNavItems[0]
  const currentGroup =
    tab === 'profile'
      ? profileGroup
      : adminNavGroups.find((g) => g.items.some((i) => i.id === tab)) || adminNavGroups[0]

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100/90 dark:bg-card/90 backdrop-blur-xs">

      {/* ── SIDEBAR ── */}
      <aside className="flex w-64 xl:w-72 shrink-0 flex-col overflow-y-auto border-r border-blue-950/40 bg-[#0b1d47] text-white">

        {/* Logo area */}
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-blue-900/40 px-5">
          <img
            src="/images/helloschool.jpg?v=2"
            alt="Hello Technology"
            className="size-10 rounded-full object-cover"
          />
          <div className="flex flex-col leading-none">
            <span className="text-sm font-bold text-white">Hello Technology</span>
            <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-sky-400">Admin Control</span>
          </div>
        </div>

        {/* Nav section grouped */}
        <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
          {adminNavGroups.map((group) => {
            const isGroupActive = group.items.some((i) => i.id === tab)
            return (
              <div key={group.id} className="space-y-1">
                <div className="flex items-center gap-1.5 px-2.5 py-1">
                  <group.icon className={`size-3.5 ${isGroupActive ? 'text-sky-400' : 'text-blue-300/50'}`} />
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${isGroupActive ? 'text-sky-300' : 'text-blue-300/60'}`}>
                    {group.title}
                  </p>
                </div>
                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const active = tab === item.id
                    return (
                      <li key={item.id}>
                        <button
                          onClick={() => setTab(item.id)}
                          className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#155DFC] text-white font-bold shadow-md shadow-blue-500/25'
                              : 'text-blue-100/75 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <item.icon className={`size-4 shrink-0 ${active ? 'text-white' : 'text-blue-200/70 group-hover:text-white'}`} />
                          <span className="flex-1 text-left truncate">{item.label}</span>
                          {item.badge != null ? (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#155DFC] px-1.5 shadow-xs">
                              {item.badge}
                            </span>
                          ) : item.count > 0 ? (
                            <span className={`text-[11px] font-mono font-medium ${active ? 'text-white/90' : 'text-blue-200/70'}`}>
                              {item.count}
                            </span>
                          ) : null}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </nav>

        {/* Bottom user strip with profile popover */}
        <div className="relative shrink-0 border-t border-blue-900/40 p-3 bg-[#081533]" ref={sidebarProfileRef}>
          <button
            type="button"
            onClick={() => setSidebarProfileOpen((prev) => !prev)}
            className="w-full flex items-center gap-3 rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2.5 text-left transition cursor-pointer group border border-white/5 hover:border-white/20 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
            aria-expanded={sidebarProfileOpen}
            aria-label="Admin Profile Menu"
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt=""
                className="size-8 shrink-0 rounded-full object-cover border border-white/20 group-hover:border-white/40 transition"
              />
            ) : (
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-[#155DFC]">
                {(user.name || user.email).charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white group-hover:text-sky-200 transition">{user.name || 'Admin'}</p>
              <p className="truncate text-[10px] text-blue-200/80">{user.email}</p>
            </div>
            <ChevronUp className={`size-3.5 text-blue-300 transition-transform duration-200 shrink-0 ${sidebarProfileOpen ? 'rotate-180 text-white' : ''}`} />
          </button>

          {/* Floating upward popover menu */}
          {sidebarProfileOpen && (
            <div className="absolute bottom-full left-3 right-3 mb-2 rounded-2xl bg-[#081533] border border-blue-800/80 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2.5 border-b border-blue-900/60">
                <div className="flex items-center gap-2.5">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="size-8 rounded-full object-cover border border-sky-400/40" />
                  ) : (
                    <span className="flex size-8 items-center justify-center rounded-full bg-sky-500/20 text-sky-400 text-xs font-bold">
                      {(user.name || user.email).charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white truncate">{user.name || 'Admin'}</p>
                    <p className="text-[10px] text-blue-200 truncate">{user.email}</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="rounded-full bg-sky-500/20 border border-sky-500/30 px-2 py-0.5 text-[9px] font-semibold text-sky-300 uppercase tracking-wider">
                    {user.role || 'Administrator'}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Active
                  </span>
                </div>
              </div>

              <div className="p-1 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setTab('profile')
                    setSidebarProfileOpen(false)
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-blue-100 hover:text-white hover:bg-white/10 transition cursor-pointer text-left"
                >
                  <UserCog className="size-4 text-sky-400 shrink-0" />
                  <span>Profile & Picture</span>
                </button>

                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-blue-100 hover:text-white hover:bg-white/10 transition cursor-pointer text-left"
                  onClick={() => setSidebarProfileOpen(false)}
                >
                  <ExternalLink className="size-4 text-blue-300 shrink-0" />
                  <span>View Public Site</span>
                </a>
              </div>

              <div className="p-1 border-t border-blue-900/60">
                <button
                  type="button"
                  onClick={() => {
                    setSidebarProfileOpen(false)
                    handleLogout()
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-rose-300 hover:text-rose-200 hover:bg-rose-500/15 transition cursor-pointer text-left"
                >
                  <LogOut className="size-4 text-rose-400 shrink-0" />
                  <span className="font-semibold">Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <div className="flex flex-1 flex-col overflow-hidden">

        {/* Top bar with Group Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-6 dark:border-slate-800/80 dark:bg-slate-900/95 z-10">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-[#155DFC] dark:bg-blue-950/50 dark:text-sky-400">
              <currentGroup.icon className="size-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  {currentGroup.title}
                </span>
                <span className="text-muted-foreground/50">•</span>
                <span className="text-[11px] font-semibold text-blue-600 dark:text-sky-400">
                  {currentItem.label}
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                {currentItem.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AdminInquiriesNotification
              inquiries={inquiries}
              companyInquiries={companyInquiries}
              onOpenReader={(item) => setReaderInquiry(item)}
              onMarkAllAsRead={markAllInquiriesAsRead}
              onUpdateStudentStatus={updateInquiryStatus}
              onUpdateCompanyStatus={updateCompanyInquiryStatus}
            />
            <ThemeToggle size="sm" />

            {/* Header profile dropdown trigger */}
            <div className="relative ml-1" ref={headerProfileRef}>
              <button
                type="button"
                onClick={() => setHeaderProfileOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 p-1 pr-2.5 transition cursor-pointer"
                aria-expanded={headerProfileOpen}
                aria-label="Admin Profile"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt=""
                    className="size-7 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                  />
                ) : (
                  <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-[11px] font-bold text-white shadow-xs">
                    {(user.name || user.email).charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 hidden sm:inline truncate max-w-[110px]">
                  {user.name || 'Admin'}
                </span>
                <ChevronDown className={`size-3.5 text-slate-400 transition-transform duration-200 ${headerProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {headerProfileOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{user.name || 'Admin'}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                    <span className="mt-1 inline-block rounded-md bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 text-[9px] font-semibold text-blue-600 dark:text-sky-400 uppercase">
                      {user.role}
                    </span>
                  </div>
                  <div className="p-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTab('profile')
                        setHeaderProfileOpen(false)
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-left"
                    >
                      <UserCog className="size-4 text-blue-600 dark:text-sky-400 shrink-0" />
                      <span>Profile & Picture</span>
                    </button>
                    <a
                      href="/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-left"
                      onClick={() => setHeaderProfileOpen(false)}
                    >
                      <ExternalLink className="size-4 text-slate-400 shrink-0" />
                      <span>View Public Site</span>
                    </a>
                  </div>
                  <div className="p-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setHeaderProfileOpen(false)
                        handleLogout()
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer text-left"
                    >
                      <LogOut className="size-4 shrink-0" />
                      <span className="font-semibold">Log out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto px-6 py-7">

          {/* ─── TAB: EXECUTIVE DASHBOARD & REPORTS ─── */}
          {tab === 'dashboard' && (
            <AdminDashboardView />
          )}



          {/* ─── TAB: LIBRARY ─── */}
          {tab === 'library' && (
            <AdminLibraryView
              items={library as any}
              onRefresh={loadLibrary}
              onEdit={(item) => openEditLibrary(item as any)}
              onCreate={openNewLibrary}
              onDelete={(id) => deleteLibrary(id)}
            />
          )}


          {/* ─── TAB: INSTRUCTORS ─── */}
          {tab === 'instructors' && (
            <InstructorsView
              items={instructors}
              loading={loading}
              search={search}
              setSearch={setSearch}
              onAdd={() => {
                setEditingInstructor(null)
                setInstructorOpen(true)
              }}
              onEdit={(inst) => {
                setEditingInstructor(inst)
                setInstructorOpen(true)
              }}
              onDelete={deleteInstructor}
              savingId={savingId}
            />
          )}

          {/* ─── TAB: PROFILE ─── */}
          {tab === 'profile' && (
            <ProfileView user={user} onUserUpdate={(updated) => setUser(updated)} />
          )}
        </main>
      </div>

      {/* ─── Modals ─── */}
      {editingLibrary && (
        <LibraryEditor
          open={libraryOpen}
          onClose={() => {
            setLibraryOpen(false)
            setEditingLibrary(null)
          }}
          initial={editingLibrary}
          onSave={saveLibrary}
          saving={savingId === 'library'}
        />
      )}
      {instructorOpen && (
        <InstructorModal
          open={instructorOpen}
          onClose={() => {
            setInstructorOpen(false)
            setEditingInstructor(null)
          }}
          instructor={editingInstructor}
          onSave={saveInstructor}
        />
      )}
      {/* ── Unified Inquiry Reader Modal ── */}
      <AdminInquiryReaderModal
        inquiry={readerInquiry}
        open={!!readerInquiry}
        onClose={() => setReaderInquiry(null)}
        onUpdateStatus={handleReaderUpdateStatus}
        onSaveCompanyNotes={updateCompanyInquiryNotes}
        onDelete={handleReaderDelete}
        allInquiries={allUnifiedInquiries}
        onSelectInquiry={(item) => setReaderInquiry(item)}
      />
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────
   Profile View
   ────────────────────────────────────────────────────────────── */
const PRESET_AVATARS = [
  { label: 'Technician 1', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80' },
  { label: 'Technician 2', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80' },
  { label: 'Technician 3', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80' },
  { label: 'Technician 4', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80' },
  { label: 'Technician 5', url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&q=80' },
  { label: 'Default Icon', url: '/placeholder-user.jpg' },
]

function ProfileView({
  user,
  onUserUpdate,
}: {
  user: User
  onUserUpdate: (u: User) => void
}) {
  // Avatar state
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '')
  const [avatarSaving, setAvatarSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [avatarMsg, setAvatarMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setAvatarUrl(user.avatarUrl || '')
  }, [user.avatarUrl])

  // Name form
  const [name, setName] = useState(user.name || '')
  const [nameSaving, setNameSaving] = useState(false)
  const [nameMsg, setNameMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  // Password form
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  async function saveAvatar(urlToSave: string | null) {
    setAvatarMsg(null)
    setAvatarSaving(true)
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatarUrl: urlToSave }),
      })
      const d = await res.json()
      if (!res.ok) {
        setAvatarMsg({ type: 'err', text: d.error || 'Failed to update avatar' })
      } else {
        onUserUpdate(d.user)
        setAvatarUrl(d.user.avatarUrl || '')
        setAvatarMsg({ type: 'ok', text: urlToSave ? 'Profile photo updated!' : 'Avatar reset to initials!' })
      }
    } catch {
      setAvatarMsg({ type: 'err', text: 'Network error updating avatar' })
    } finally {
      setAvatarSaving(false)
    }
  }

  function compressImage(file: File, maxDim = 400, quality = 0.85): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          let { width, height } = img
          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width)
              width = maxDim
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height)
              height = maxDim
            }
          }

          const canvas = document.createElement('canvas')
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            resolve(e.target?.result as string)
            return
          }

          ctx.drawImage(img, 0, 0, width, height)
          const dataUrl = canvas.toDataURL('image/jpeg', quality)
          resolve(dataUrl)
        }
        img.onerror = () => resolve(e.target?.result as string)
        img.src = e.target?.result as string
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  async function handleFileUpload(file: File) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setAvatarMsg({ type: 'err', text: 'Please select a valid image file (JPG, PNG, WebP, GIF)' })
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setAvatarMsg({ type: 'err', text: 'File size must be under 10MB' })
      return
    }

    setAvatarMsg(null)
    setUploading(true)

    try {
      // 1. Compress image to clean lightweight avatar in browser
      const optimizedDataUrl = await compressImage(file, 400, 0.85)
      setAvatarUrl(optimizedDataUrl)

      // 2. Save directly to database profile (persisted in TiDB Cloud)
      await saveAvatar(optimizedDataUrl)
      setAvatarMsg({ type: 'ok', text: 'Photo uploaded and profile updated successfully!' })
    } catch (err: any) {
      setAvatarMsg({ type: 'err', text: err.message || 'Error uploading file' })
    } finally {
      setUploading(false)
    }
  }

  async function saveName(e: React.FormEvent) {
    e.preventDefault()
    setNameMsg(null)
    setNameSaving(true)
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      const d = await res.json()
      if (!res.ok) {
        setNameMsg({ type: 'err', text: d.error || 'Failed to update name' })
      } else {
        onUserUpdate(d.user)
        setNameMsg({ type: 'ok', text: 'Display name updated!' })
      }
    } catch {
      setNameMsg({ type: 'err', text: 'Network error updating name' })
    } finally {
      setNameSaving(false)
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault()
    setPwMsg(null)
    if (newPw !== confirmPw) {
      setPwMsg({ type: 'err', text: 'New passwords do not match' })
      return
    }
    if (newPw.length < 8) {
      setPwMsg({ type: 'err', text: 'Password must be at least 8 characters' })
      return
    }
    setPwSaving(true)
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      })
      const d = await res.json()
      if (!res.ok) {
        setPwMsg({ type: 'err', text: d.error || 'Failed to change password' })
      } else {
        setPwMsg({ type: 'ok', text: 'Password changed successfully!' })
        setCurrentPw('')
        setNewPw('')
        setConfirmPw('')
      }
    } catch {
      setPwMsg({ type: 'err', text: 'Network error changing password' })
    } finally {
      setPwSaving(false)
    }
  }

  const cardCls = 'rounded-2xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900'
  const fieldCls = 'flex flex-col gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300'
  const inputCls =
    'h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white'

  return (
    <div className="max-w-3xl space-y-6">
      {/* ── Header Account Overview Card ── */}
      <div className={cardCls}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || user.email}
                  className="size-16 rounded-2xl object-cover border-2 border-blue-500 shadow-md"
                />
              ) : (
                <span className="flex size-16 items-center justify-center rounded-2xl bg-blue-500/15 text-2xl font-bold text-blue-600 border border-blue-400/30">
                  {(user.name || user.email).charAt(0).toUpperCase()}
                </span>
              )}
              <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-slate-900">
                <Check className="size-3" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                  {user.name || 'Site Administrator'}
                </h2>
                <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 border border-blue-400/20">
                  {user.role}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-400">{user.email}</p>
              <p className="mt-1 text-[11px] text-slate-500">Account ID: {user.id}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-card sm:text-right">
            <p className="font-semibold text-slate-700 dark:text-slate-300">Session Status</p>
            <p className="mt-0.5 text-emerald-600 dark:text-emerald-400 font-medium">● Active & Protected</p>
            <p className="mt-1 text-[10px] text-slate-400">Sliding 8-hr TTL token</p>
          </div>
        </div>
      </div>

      {/* ── Avatar & Profile Picture Card (Matching Student Portal) ── */}
      <div className={cardCls}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="size-4 text-blue-600 dark:text-sky-400" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Profile Photo & Avatar
            </h3>
          </div>
          {user.avatarUrl && (
            <button
              type="button"
              onClick={() => saveAvatar(null)}
              disabled={avatarSaving || uploading}
              className="text-xs font-semibold text-rose-500 hover:underline disabled:opacity-50 cursor-pointer"
            >
              Reset to initials
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Upload your profile photo, pick a preset avatar, or enter an image link.
        </p>

        {avatarMsg && (
          <div
            className={`mt-4 rounded-xl p-3 text-xs font-medium flex items-center justify-between ${
              avatarMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
            }`}
          >
            <span>{avatarMsg.text}</span>
            <button
              type="button"
              onClick={() => setAvatarMsg(null)}
              className="text-slate-400 hover:text-slate-600 ml-2 cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}

        {/* Circular Upload Area matching Student Portal */}
        <div className="mt-6 flex flex-col items-center">
          <span className="self-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
            Avatar
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFileUpload(file)
              e.target.value = ''
            }}
          />

          {/* Circular Upload Box matching Student Portal */}
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              const file = e.dataTransfer.files?.[0]
              if (file) handleFileUpload(file)
            }}
            className={`size-44 md:size-52 rounded-full border transition cursor-pointer flex flex-col items-center justify-center p-4 text-center overflow-hidden relative group shadow-xs ${
              dragOver
                ? 'border-sky-500 bg-sky-500/10 ring-4 ring-sky-500/20'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            {uploading ? (
              <div className="flex flex-col items-center justify-center gap-2">
                <Loader2 className="size-10 text-sky-500 animate-spin" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Uploading...
                </p>
              </div>
            ) : avatarUrl ? (
              <>
                <img
                  src={avatarUrl}
                  alt="Avatar Preview"
                  className="size-full object-cover rounded-full"
                />
                {/* Hover overlay for changing picture */}
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white p-3">
                  <Camera className="size-7 mb-1 text-sky-300" />
                  <span className="text-xs font-semibold">Change Picture</span>
                  <span className="text-[10px] text-slate-300 mt-0.5">Click or drop file</span>
                </div>
              </>
            ) : (
              <>
                <UserIcon className="size-16 text-sky-400 stroke-1 mb-2" />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[120px] leading-tight">
                  Click here or drag image to add
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    fileInputRef.current?.click()
                  }}
                  className="mt-3 rounded-lg border border-sky-400 text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 px-3.5 py-1 text-xs font-semibold transition cursor-pointer"
                >
                  Select File
                </button>
              </>
            )}
          </div>

          <p className="mt-3 text-[11px] text-slate-400">
            Supports PNG, JPG, WebP or GIF up to 5MB
          </p>

          {avatarUrl && (
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || avatarSaving}
                className="rounded-lg border border-sky-400 text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
              >
                <Camera className="size-3.5" /> Select File
              </button>
              <button
                type="button"
                onClick={() => saveAvatar(null)}
                disabled={uploading || avatarSaving}
                className="rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="size-3.5" /> Remove
              </button>
            </div>
          )}
        </div>

        {/* Preset Avatars Grid */}
        <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Or Choose from Presets:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-3">
            {PRESET_AVATARS.map((preset) => {
              const isSelected = avatarUrl === preset.url
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setAvatarUrl(preset.url)
                    saveAvatar(preset.url)
                  }}
                  disabled={avatarSaving || uploading}
                  className={`group relative size-12 overflow-hidden rounded-xl border-2 transition hover:scale-105 ${
                    isSelected
                      ? 'border-blue-500 ring-2 ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-700 opacity-80 hover:opacity-100'
                  }`}
                  title={preset.label}
                >
                  <img src={preset.url} alt={preset.label} className="size-full object-cover" />
                  {isSelected && (
                    <span className="absolute inset-0 flex items-center justify-center bg-blue-900/40 text-white">
                      <Check className="size-4" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Custom URL Input Form */}
        <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
          <label className={fieldCls}>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Or Custom Image URL
            </span>
            <div className="flex gap-2">
              <input
                className={inputCls}
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://.../photo.jpg or /placeholder-user.jpg"
              />
              <Button
                type="button"
                onClick={() => saveAvatar(avatarUrl.trim() || null)}
                disabled={avatarSaving || uploading}
                className="shrink-0 rounded-lg px-4"
              >
                {avatarSaving ? <Loader2 className="size-4 animate-spin" /> : 'Save URL'}
              </Button>
            </div>
          </label>
        </div>

        {avatarMsg && (
          <p
            className={`mt-4 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              avatarMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                : 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400'
            }`}
          >
            {avatarMsg.type === 'ok' ? <Check className="size-4" /> : <AlertCircle className="size-4" />}
            {avatarMsg.text}
          </p>
        )}
      </div>

      {/* ── Display Name Card ── */}
      <div className={cardCls}>
        <form onSubmit={saveName} className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Display Name</h3>
          <label className={fieldCls}>
            Full name
            <input
              className={inputCls}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Site Administrator"
              minLength={2}
              required
            />
          </label>
          {nameMsg && (
            <p
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                nameMsg.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                  : 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400'
              }`}
            >
              {nameMsg.type === 'ok' ? <Check className="size-4" /> : null}
              {nameMsg.text}
            </p>
          )}
          <div>
            <Button type="submit" disabled={nameSaving} className="rounded-lg">
              {nameSaving && <Loader2 className="mr-2 size-4 animate-spin" />}
              {nameSaving ? 'Saving...' : 'Save Name'}
            </Button>
          </div>
        </form>
      </div>

      {/* ── Change Password Card ── */}
      <div className={cardCls}>
        <form onSubmit={savePassword} className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-slate-400" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Change Password</h3>
          </div>
          <label className={fieldCls}>
            Current password
            <input
              type="password"
              className={inputCls}
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              placeholder="Your current password"
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={fieldCls}>
              New password
              <input
                type="password"
                className={inputCls}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="Min. 8 characters"
                minLength={8}
                required
              />
            </label>
            <label className={fieldCls}>
              Confirm new password
              <input
                type="password"
                className={inputCls}
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Repeat new password"
                required
              />
            </label>
          </div>
          {pwMsg && (
            <p
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                pwMsg.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                  : 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400'
              }`}
            >
              {pwMsg.type === 'ok' ? <Check className="size-4" /> : null}
              {pwMsg.text}
            </p>
          )}
          <div>
            <Button type="submit" disabled={pwSaving} className="rounded-lg">
              {pwSaving && <Loader2 className="mr-2 size-4 animate-spin" />}
              {pwSaving ? 'Changing...' : 'Change Password'}
            </Button>
          </div>
        </form>
      </div>

      {/* ── Security & Role Permissions Summary ── */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex items-center gap-2">
          <Shield className="size-4 text-blue-600 dark:text-sky-400" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">Security & Permissions</h3>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="rounded-xl border bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <p className="font-semibold text-slate-800 dark:text-slate-200">Session Security</p>
            <p className="mt-1 leading-5">Protected with SHA-256 HMAC cookie tokens and sliding renewal window.</p>
          </div>
          <div className="rounded-xl border bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <p className="font-semibold text-slate-800 dark:text-slate-200">Brute Force Protection</p>
            <p className="mt-1 leading-5">Rate-limiting enforced per email key and source IP address.</p>
          </div>
        </div>
      </div>
    </div>
  )
}


/* ──────────────────────────────────────────────────────────────
   Library editor modal
   ────────────────────────────────────────────────────────────── */
type CourseCurriculumActivity = {
  id: string
  title: string
  type: 'video' | 'quiz' | 'activity'
  duration: string
  videoUrl?: string
  labExercise?: string
  quizNotes?: string
}

type CourseCurriculumModule = {
  id: string
  title: string
  lessons: CourseCurriculumActivity[]
}

const STANDARD_WORKSHOP_MODULES: CourseCurriculumModule[] = [
  {
    id: 'mod-1',
    title: 'Module 1: Professional Bench Safety & Diagnostic Setup',
    lessons: [
      {
        id: 'act-1',
        title: 'Activity 1: Stereo Microscope Focal Alignment & Optical Calibration',
        type: 'video',
        duration: '25 min',
        videoUrl: '',
        labExercise: 'Set 45x optical zoom on 0402 SMD pads and verify focal plane sharpness.',
      },
      {
        id: 'act-2',
        title: 'Activity 2: Multimeter Diode Mode Voltage Drop Fundamentals',
        type: 'video',
        duration: '30 min',
        videoUrl: '',
        labExercise: 'Red probe to chassis ground, black probe to signal line to measure forward voltage drop.',
      },
      {
        id: 'act-3',
        title: 'Activity 3: DC Bench Power Supply Current Profiling & Short Isolation',
        type: 'video',
        duration: '40 min',
        videoUrl: '',
        labExercise: 'Inject 1.0V with 2A current limit on VDD_MAIN and observe heat signature under rosin.',
      },
      {
        id: 'act-4',
        title: 'Activity 4: ESD Static Protection & Fume Extraction Protocols',
        type: 'quiz',
        duration: '15 min · 10 Questions',
        quizNotes: 'Workbench ESD grounding mats, wrist strap resistance check & active carbon fume evacuation safety questions.',
      },
    ],
  },
  {
    id: 'mod-2',
    title: 'Module 2: Boardview Navigation & Power Rail Schematics',
    lessons: [
      {
        id: 'act-5',
        title: 'Activity 5: Primary Power Rail Tracing (VDD_MAIN / VPH_PWR)',
        type: 'video',
        duration: '35 min',
        videoUrl: '',
        labExercise: 'Locate primary DC-DC converter inductor and trace rail across bypass capacitors.',
      },
      {
        id: 'act-6',
        title: 'Activity 6: Secondary Buck Converters & LDO Voltage Drops',
        type: 'video',
        duration: '30 min',
        videoUrl: '',
        labExercise: 'Measure 0.8V core, 1.2V DRAM, and 1.8V IO rails in diode mode and live boot.',
      },
      {
        id: 'act-7',
        title: 'Activity 7: High-Z Line Testing & Open Circuit Detection',
        type: 'video',
        duration: '25 min',
        videoUrl: '',
        labExercise: 'Identify broken vias and trace line impedance to uncover cracked solder balls.',
      },
      {
        id: 'act-8',
        title: 'Activity 8: I2C & SPI Protocol Bus Resistance Diagnostics',
        type: 'quiz',
        duration: '20 min · 8 Questions',
        quizNotes: '4.7kΩ pull-up resistor verification, SDA/SCL clock line testing and master-slave handshake verification.',
      },
    ],
  },
  {
    id: 'mod-3',
    title: 'Module 3: Fast Charging Architecture & Handshake Protocols',
    lessons: [
      {
        id: 'act-9',
        title: 'Activity 9: VBUS 5V Ingestion & OVP MOSFET Bypass Analysis',
        type: 'video',
        duration: '30 min',
        videoUrl: '',
        labExercise: 'Check Over-Voltage Protection (OVP) IC input/output voltage and gate trigger signals.',
      },
      {
        id: 'act-10',
        title: 'Activity 10: Type-C CC Orientation & PMIC Handshake Testing',
        type: 'video',
        duration: '25 min',
        videoUrl: '',
        labExercise: 'Verify CC1 and CC2 pull-down 5.1kΩ resistors for cable orientation recognition.',
      },
      {
        id: 'act-11',
        title: 'Activity 11: Battery NTC Thermistor & Fake-Charging Resolution',
        type: 'quiz',
        duration: '15 min · 10 Questions',
        quizNotes: 'Negative Temperature Coefficient sensor circuit testing, voltage divider calculation, and battery error message diagnosis.',
      },
    ],
  },
  {
    id: 'mod-4',
    title: 'Module 4: Precision Micro-Soldering & 0.01mm Jumper Routing',
    lessons: [
      {
        id: 'act-12',
        title: 'Activity 12: Micro-Jumper Bridging across Torn Motherboard Vias',
        type: 'video',
        duration: '45 min',
        videoUrl: '',
        labExercise: 'Run 0.01mm enameled copper wire beneath ripped BGA pads under 45x magnification.',
      },
      {
        id: 'act-13',
        title: 'Activity 13: UV Solder Mask Curing & SMT Pad Reconstruction',
        type: 'video',
        duration: '30 min',
        videoUrl: '',
        labExercise: 'Apply green UV solder mask curable resin and harden for 10 seconds with 365nm lamp.',
      },
      {
        id: 'act-14',
        title: 'Activity 14: BGA Stencil Reballing & Low-Temp Alloy Melting',
        type: 'quiz',
        duration: '20 min · Practical Evaluation',
        quizNotes: '138°C vs 183°C vs 217°C solder paste melting curve assessment and stencil flatness alignment protocols.',
      },
    ],
  },
  {
    id: 'mod-5',
    title: 'Module 5: Display Backlight Boost Circuit Reconstruction',
    lessons: [
      {
        id: 'act-15',
        title: 'Activity 15: High-Voltage Boost Diode & Inductor Testing',
        type: 'video',
        duration: '35 min',
        videoUrl: '',
        labExercise: 'Diagnose 15V-40V boost converter step-up loop and replace shorted Schottky diode.',
      },
      {
        id: 'act-16',
        title: 'Activity 16: OLED Display Power Rail Diagnostics & FPC Rework',
        type: 'video',
        duration: '40 min',
        videoUrl: '',
        labExercise: 'Check +4.6V (ELVDD) and -4.4V (ELVSS) negative charge pump outputs on OLED FPC connector.',
      },
      {
        id: 'act-17',
        title: 'Activity 17: Backlight IC Enable & PWM Dimming Diagnostic',
        type: 'quiz',
        duration: '15 min · 8 Questions',
        quizNotes: 'PWM duty-cycle modulation, backlight driver IC enable signal flow, and LED anode string continuity checks.',
      },
    ],
  },
  {
    id: 'mod-6',
    title: 'Module 6: Bench QA Verification & National COC Readiness',
    lessons: [
      {
        id: 'act-18',
        title: 'Activity 18: Multi-Point Diagnostic QA Checklist',
        type: 'video',
        duration: '30 min',
        videoUrl: '',
        labExercise: 'Perform 24-point pre-delivery benchmark testing: sensors, audio IC, baseband, charging current.',
      },
      {
        id: 'act-19',
        title: 'Activity 19: Thermal Camera Secondary Diagnostics & Current Leak Detection',
        type: 'video',
        duration: '35 min',
        videoUrl: '',
        labExercise: 'Detect milliamp parasitic sleep-state battery drains and isolate warm ceramic capacitors.',
      },
      {
        id: 'act-20',
        title: 'Activity 20: National TVET Practical COC Simulation Drills',
        type: 'quiz',
        duration: '45 min · National COC Simulation',
        quizNotes: 'Ethiopian TVET Occupational Qualification Level IV Hardware Assessment comprehensive evaluation test.',
      },
    ],
  },
]

function parseCourseModules(rawInput: any): CourseCurriculumModule[] {
  if (!rawInput) return []
  let data = rawInput
  if (typeof rawInput === 'string') {
    try {
      data = JSON.parse(rawInput)
    } catch {
      return []
    }
  }
  if (!Array.isArray(data) || data.length === 0) return []

  const isModuleArray = data.some(
    (item: any) =>
      item &&
      (Array.isArray(item.lessons) ||
        Array.isArray(item.activities) ||
        (typeof item.title === 'string' &&
          (item.title.toLowerCase().includes('module') ||
            item.title.toLowerCase().includes('chapter') ||
            item.title.toLowerCase().includes('ምዕራፍ'))))
  )

  if (isModuleArray) {
    return data.map((mod: any, mIdx: number) => {
      const items = Array.isArray(mod.lessons) ? mod.lessons : Array.isArray(mod.activities) ? mod.activities : []
      return {
        id: mod.id || `mod-${mIdx + 1}`,
        title: mod.title || `Module ${mIdx + 1}: Diagnostic Setup & Workbench Skills`,
        lessons: items.map((act: any, aIdx: number) => {
          if (typeof act === 'string') {
            const isQ =
              act.toLowerCase().includes('quiz') ||
              act.toLowerCase().includes('test') ||
              act.toLowerCase().includes('exam')
            return {
              id: `act-${mIdx}-${aIdx}-${Date.now()}`,
              title: act,
              type: isQ ? 'quiz' : 'video',
              duration: isQ ? '15 min' : '30 min',
              videoUrl: '',
              labExercise: '',
              quizNotes: '',
            }
          }
          return {
            id: act.id || `act-${mIdx}-${aIdx}-${Date.now()}`,
            title: act.title || `Activity ${aIdx + 1}`,
            type: act.type === 'quiz' ? 'quiz' : 'video',
            duration: act.duration || (act.type === 'quiz' ? '15 min' : '30 min'),
            videoUrl: act.videoUrl || '',
            labExercise: act.labExercise || '',
            quizNotes: act.quizNotes || '',
          }
        }),
      }
    })
  }

  // Flat list of lessons: wrap into Module 1
  return [
    {
      id: 'mod-1',
      title: 'Module 1: Professional Bench Safety & Diagnostic Setup',
      lessons: data.map((item: any, idx: number) => {
        if (typeof item === 'string') {
          return {
            id: `les-${idx}-${Date.now()}`,
            title: item,
            type: 'video',
            duration: '30 min',
            videoUrl: '',
          }
        }
        return {
          id: item.id || `les-${idx}-${Date.now()}`,
          title: item.title || `Lesson ${idx + 1}`,
          type: item.type === 'quiz' ? 'quiz' : 'video',
          duration: item.duration || '30 min',
          videoUrl: item.videoUrl || '',
          labExercise: item.labExercise || '',
          quizNotes: item.quizNotes || '',
        }
      }),
    },
  ]
}

function LibraryEditor({
  open,
  onClose,
  initial,
  onSave,
  saving,
}: {
  open: boolean
  onClose: () => void
  initial: LibraryItem
  onSave: (data: LibraryItem) => void
  saving: boolean
}) {
  const [form, setForm] = useState<LibraryItem>({
    ...initial,
    category: initial.category || 'Online Course',
  })
  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [uploadingActivityMedia, setUploadingActivityMedia] = useState<{ mIdx: number; aIdx: number } | null>(null)
  const [showVideoPreview, setShowVideoPreview] = useState(false)
  const isEdit = !!initial.id

  // Multi-Module & Activity/Quiz Curriculum State
  const [modules, setModules] = useState<CourseCurriculumModule[]>([])
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    'mod-1': true,
  })

  useEffect(() => {
    let parsedChapters = []
    try {
      parsedChapters = typeof initial.chapters === 'string' ? JSON.parse(initial.chapters) : (initial.chapters || [])
    } catch {}

    const parsedMods = parseCourseModules(initial.lessons)
    if (parsedMods.length > 0) {
      setModules(parsedMods)
      const openMap: Record<string, boolean> = {}
      parsedMods.forEach((m, idx) => {
        openMap[m.id] = idx === 0 || idx === 1
      })
      setExpandedModules(openMap)
    } else {
      setModules([])
      setExpandedModules({})
    }

    const pETB = typeof initial.priceETB === 'number'
      ? initial.priceETB
      : parseInt(String(initial.price || '').replace(/[^0-9]/g, ''), 10) || 0

    setForm({
      ...initial,
      category: initial.category || 'Online Course',
      priceETB: pETB,
      price: initial.price || (pETB === 0 ? 'Free' : `${pETB} ETB`),
      subtitle: initial.subtitle || '',
      thumbnailUrl: initial.thumbnailUrl || '/images/course-preview-hero.jpg',
      fileUrl: initial.fileUrl || '',
      format: initial.format || 'Video Masterclass',
      level: initial.level || 'All Skill Levels',
      pages: initial.pages || '7:15:00 · 20 Activities',
      instructor: initial.instructor || 'Hello Technology Academy',
      instructorRole: initial.instructorRole || 'Lead Hardware Diagnostic Instructor',
      rating: initial.rating ?? 4.9,
      reviewCount: initial.reviewCount ?? 100,
      badgeText: initial.badgeText || (pETB === 0 ? 'Free Gift' : 'Popular'),
      skillsLearned: initial.skillsLearned || '',
      lessons: parsedMods,
      chapters: parsedChapters,
    })
    setShowVideoPreview(false)
  }, [initial, open])

  function update<K extends keyof LibraryItem>(k: K, v: LibraryItem[K]) {
    setForm((p) => {
      const next = { ...p, [k]: v }
      if (k === 'priceETB') {
        const val = Number(v) || 0
        next.price = val === 0 ? 'Free' : `${val} ETB`
      }
      return next
    })
  }

  // Multi-Module manipulation helpers
  function addModule() {
    const nextIdx = modules.length + 1
    const newMod: CourseCurriculumModule = {
      id: `mod-${Date.now()}`,
      title: `Module ${nextIdx}: Professional Procedures & Circuit Analysis`,
      lessons: [
        {
          id: `act-${Date.now()}-1`,
          title: `Activity 1: Bench Equipment Calibration & Voltage Verification`,
          type: 'video',
          duration: '30 min',
          videoUrl: form.fileUrl || '',
          labExercise: 'Measure voltage drop and inspect solder joints under microscope.',
        },
        {
          id: `act-${Date.now()}-2`,
          title: `Activity 2: Safety & Short Circuit Diagnostics Assessment`,
          type: 'quiz',
          duration: '15 min · 10 Questions',
          quizNotes: 'Review ESD safety, diode mode readings, and power rail isolation rules.',
        },
      ],
    }
    const updated = [...modules, newMod]
    setModules(updated)
    setExpandedModules((prev) => ({ ...prev, [newMod.id]: true }))
    syncPagesMeta(updated)
  }

  function removeModule(mIdx: number) {
    const updated = [...modules]
    updated.splice(mIdx, 1)
    setModules(updated)
    syncPagesMeta(updated)
  }

  function moveModule(mIdx: number, direction: 'up' | 'down') {
    if (direction === 'up' && mIdx === 0) return
    if (direction === 'down' && mIdx === modules.length - 1) return
    const updated = [...modules]
    const targetIdx = direction === 'up' ? mIdx - 1 : mIdx + 1
    const [moved] = updated.splice(mIdx, 1)
    updated.splice(targetIdx, 0, moved)
    setModules(updated)
  }

  function updateModuleTitle(mIdx: number, title: string) {
    const updated = [...modules]
    if (!updated[mIdx]) return
    updated[mIdx] = { ...updated[mIdx], title }
    setModules(updated)
  }

  function toggleModuleExpanded(modId: string) {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }))
  }

  function setAllModulesExpanded(expand: boolean) {
    const map: Record<string, boolean> = {}
    modules.forEach((m) => {
      map[m.id] = expand
    })
    setExpandedModules(map)
  }

  // Activity (Video Lesson or Quiz) helpers
  function addActivity(mIdx: number, type: 'video' | 'quiz') {
    const updated = [...modules]
    if (!updated[mIdx]) return
    const currentLessons = updated[mIdx].lessons || []
    const totalActs = updated.reduce((sum, m) => sum + (m.lessons?.length || 0), 0) + 1
    const isQ = type === 'quiz'
    const newAct: CourseCurriculumActivity = {
      id: `act-${Date.now()}`,
      title: isQ
        ? `Activity ${totalActs}: Practical Safety & Diagnostic Assessment`
        : `Activity ${totalActs}: Hands-On Bench Testing & Circuit Analysis`,
      type,
      duration: isQ ? '15 min · 10 Questions' : '30 min',
      videoUrl: isQ ? '' : form.fileUrl || '',
      labExercise: isQ ? '' : 'Measure diode mode voltage drop on test pads.',
      quizNotes: isQ ? 'Technical multiple-choice questions on safety and circuit verification.' : '',
    }
    updated[mIdx] = {
      ...updated[mIdx],
      lessons: [...currentLessons, newAct],
    }
    setModules(updated)
    setExpandedModules((prev) => ({ ...prev, [updated[mIdx].id]: true }))
    syncPagesMeta(updated)
  }

  function updateActivity(mIdx: number, aIdx: number, field: keyof CourseCurriculumActivity, val: any) {
    const updated = [...modules]
    if (!updated[mIdx] || !updated[mIdx].lessons[aIdx]) return
    const lessons = [...updated[mIdx].lessons]
    lessons[aIdx] = { ...lessons[aIdx], [field]: val }
    updated[mIdx] = { ...updated[mIdx], lessons }
    setModules(updated)
  }

  function removeActivity(mIdx: number, aIdx: number) {
    const updated = [...modules]
    if (!updated[mIdx]) return
    const lessons = [...updated[mIdx].lessons]
    lessons.splice(aIdx, 1)
    updated[mIdx] = { ...updated[mIdx], lessons }
    setModules(updated)
    syncPagesMeta(updated)
  }

  function moveActivity(mIdx: number, aIdx: number, direction: 'up' | 'down') {
    const updated = [...modules]
    if (!updated[mIdx]) return
    const lessons = [...updated[mIdx].lessons]
    if (direction === 'up' && aIdx === 0) return
    if (direction === 'down' && aIdx === lessons.length - 1) return
    const targetIdx = direction === 'up' ? aIdx - 1 : aIdx + 1
    const [moved] = lessons.splice(aIdx, 1)
    lessons.splice(targetIdx, 0, moved)
    updated[mIdx] = { ...updated[mIdx], lessons }
    setModules(updated)
  }

  function loadStandardCurriculum() {
    setModules(STANDARD_WORKSHOP_MODULES)
    const map: Record<string, boolean> = {}
    STANDARD_WORKSHOP_MODULES.forEach((m, idx) => {
      map[m.id] = idx === 0 || idx === 1
    })
    setExpandedModules(map)
    update('pages', '7:15:00 · 20 Activities')
  }

  function syncPagesMeta(curModules = modules) {
    const totalActs = curModules.reduce((sum, m) => sum + (m.lessons?.length || 0), 0)
    let curDuration = '7:15:00'
    if (form.pages && form.pages.includes('·')) {
      curDuration = form.pages.split('·')[0].trim()
    } else if (form.pages) {
      curDuration = form.pages.trim()
    }
    update('pages', `${curDuration} · ${totalActs} Activities`)
  }

  // Chapter helpers for Manuals & Guides
  function addChapter() {
    const currentChapters = Array.isArray(form.chapters) ? [...form.chapters] : []
    const newChapter = {
      id: `ch-${Date.now()}`,
      title: `Chapter ${currentChapters.length + 1}: Power Sequencing & Troubleshooting`,
      pageRange: `pp. ${currentChapters.length * 20 + 1}-${currentChapters.length * 20 + 20}`,
      summary: 'Schematic tracing, test point locations, and typical short-circuit symptoms.',
    }
    update('chapters', [...currentChapters, newChapter])
  }

  function updateChapter(index: number, field: string, val: any) {
    const currentChapters = Array.isArray(form.chapters) ? [...form.chapters] : []
    if (!currentChapters[index]) return
    currentChapters[index] = { ...currentChapters[index], [field]: val }
    update('chapters', currentChapters)
  }

  function removeChapter(index: number) {
    const currentChapters = Array.isArray(form.chapters) ? [...form.chapters] : []
    currentChapters.splice(index, 1)
    update('chapters', currentChapters)
  }

  function submit() {
    if (!form.title.trim()) return
    const pETB = typeof form.priceETB === 'number' ? form.priceETB : 0
    onSave({
      ...form,
      category: form.category || 'Online Course',
      priceETB: pETB,
      price: form.price?.trim() || (pETB === 0 ? 'Free' : `${pETB} ETB`),
      lessons: modules, // Full multi-module curriculum with video lessons & quizzes!
    })
  }

  const isVideoFormat =
    (form.format && form.format.toLowerCase().includes('video')) ||
    (form.category && form.category.toLowerCase().includes('video')) ||
    (form.pages && (form.pages.toLowerCase().includes('hour') || form.pages.toLowerCase().includes('lesson')))

  const chaptersList: any[] = Array.isArray(form.chapters) ? form.chapters : []

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Online Course / Resource' : 'Add Online Course / Resource'}
      width="max-w-4xl"
    >
      <div className="space-y-6">
        {/* ── LIVE PREVIEW BANNER (MATCHING STUDENT ONLINE COURSE CARD STYLE) ── */}
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-slate-950 p-4 sm:p-5 text-white shadow-xl relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Thumbnail Preview with Play Icon */}
            <div className="relative aspect-video w-full sm:w-44 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-md">
              <img
                src={form.thumbnailUrl || (isVideoFormat ? '/images/course-preview-hero.jpg' : '/images/manual-book-cover.jpg')}
                alt={form.title || 'Course Preview'}
                className="size-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="flex size-9 items-center justify-center rounded-full bg-blue-600/90 text-white shadow-lg backdrop-blur-sm">
                  {isVideoFormat ? <Play className="size-4 fill-white ml-0.5" /> : <BookOpen className="size-4" />}
                </div>
              </div>
              <div className="absolute top-1.5 left-1.5">
                <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider backdrop-blur-sm">
                  {form.format || 'Course'}
                </span>
              </div>
            </div>

            {/* Course Summary on Banner */}
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-bold text-sky-400 border border-blue-500/30">
                  {form.badgeText || (form.priceETB === 0 ? 'Free Gift' : 'Online Course')}
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                  {form.status || 'Available'}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white truncate">
                {form.title || 'Untitled Online Course'}
              </h3>
              {form.subtitle && (
                <p className="text-xs text-slate-300 line-clamp-1">
                  {form.subtitle}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-400">
                <span>By: <strong className="text-slate-200">{form.instructor || 'Hello Technology Academy'}</strong></span>
                <span>•</span>
                <span>{form.level || 'All Skill Levels'}</span>
                <span>•</span>
                <span className="font-bold text-emerald-400">
                  {form.priceETB === 0 ? 'Free' : `${form.priceETB ?? 850} ETB`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── 1. COURSE IDENTITY & STUDENT PRESENTATION ── */}
        <div className="rounded-2xl border bg-muted/20 p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 flex items-center gap-1.5">
            <Sparkles className="size-3.5" /> 1. Course Identity &amp; Title
          </h4>
          <Field label="Course Title *">
            <input
              className={inputCls}
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="e.g. Complete Mobile Phone Hardware Diagnostic & Repair Masterclass"
            />
          </Field>

          <Field label="Subtitle / Tagline (Displayed beneath title on Student Side)">
            <input
              className={inputCls}
              value={form.subtitle || ''}
              onChange={(e) => update('subtitle', e.target.value || null)}
              placeholder="e.g. Practical multimeter diagnostics, schematic reading, power rail sequencing & BGA soldering"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Format Style">
              <select
                className={inputCls}
                value={form.format || 'Video Masterclass'}
                onChange={(e) => update('format', e.target.value || null)}
              >
                <option>Video Masterclass</option>
                <option>Technical Repair Manual</option>
                <option>Quick Reference Guide</option>
                <option>Schematic &amp; Circuit Handbook</option>
                <option>Book</option>
                <option>PDF Guide</option>
              </select>
            </Field>

            <Field label="Target Skill Level">
              <select
                className={inputCls}
                value={form.level || 'All Skill Levels'}
                onChange={(e) => update('level', e.target.value || null)}
              >
                <option>All Skill Levels</option>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Intermediate to Advanced</option>
                <option>Advanced</option>
                <option>Everyone</option>
              </select>
            </Field>

            <Field label="Course Completion Duration">
              <input
                className={inputCls}
                value={form.pages || ''}
                onChange={(e) => update('pages', e.target.value || null)}
                placeholder="e.g. 6:00 Hours · 18 Lessons or 250 Pages"
              />
            </Field>
          </div>
        </div>

        {/* ── 2. COURSE MEDIA & PREVIEWS (THUMBNAIL COVER & VIDEO) ── */}
        <div className="rounded-2xl border bg-muted/20 p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 flex items-center gap-1.5">
            <Video className="size-3.5" /> 2. Course Media &amp; Video Previews
          </h4>

          {/* Cover Image Upload & Presets */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-1.5">
              <label className="text-xs font-semibold text-foreground">
                Course Cover Thumbnail Image (16:9 Aspect Ratio)
              </label>
              <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-sky-400 hover:underline">
                <Upload className="size-3.5" /> Upload Cover Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    if (!f) return
                    const fd = new FormData()
                    fd.append('file', f)
                    fd.append('folder', 'covers')
                    try {
                      setUploadingCover(true)
                      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
                      const d = await res.json()
                      if (d.url) {
                        update('thumbnailUrl', d.url)
                      } else {
                        alert(d.error || 'Failed to upload image')
                      }
                    } catch (err: any) {
                      alert(err.message || 'Error uploading image')
                    } finally {
                      setUploadingCover(false)
                    }
                  }}
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                className={`${inputCls} flex-1`}
                value={form.thumbnailUrl || ''}
                onChange={(e) => update('thumbnailUrl', e.target.value || null)}
                placeholder="/images/course-preview-hero.jpg or /uploads/covers/..."
              />
              {uploadingCover && (
                <div className="flex items-center gap-1.5 text-xs text-blue-600 px-3 py-2 bg-blue-500/10 rounded-xl">
                  <Loader2 className="size-4 animate-spin" /> Uploading...
                </div>
              )}
            </div>

            {/* Preset quick buttons */}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-[11px] text-muted-foreground">Quick Presets:</span>
              <button
                type="button"
                onClick={() => update('thumbnailUrl', '/images/course-preview-hero.jpg')}
                className="rounded-lg border px-2.5 py-1 text-[11px] font-medium hover:border-blue-500 hover:text-blue-600 transition"
              >
                Hero Preview
              </button>
              <button
                type="button"
                onClick={() => update('thumbnailUrl', '/images/manual-book-cover.jpg')}
                className="rounded-lg border px-2.5 py-1 text-[11px] font-medium hover:border-blue-500 hover:text-blue-600 transition"
              >
                Manual Cover
              </button>
              <button
                type="button"
                onClick={() => update('thumbnailUrl', '/images/workshop-gallery-1.jpg')}
                className="rounded-lg border px-2.5 py-1 text-[11px] font-medium hover:border-blue-500 hover:text-blue-600 transition"
              >
                Workshop Lab
              </button>
            </div>
          </div>

          {/* Main Course Video / DRM Document */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-1.5">
              <label className="text-xs font-semibold text-foreground">
                {isVideoFormat
                  ? 'Course Preview Video / Full Stream URL (MP4, YouTube, or Stream)'
                  : 'DRM Document / PDF Manual URL'}
              </label>
              <div className="flex items-center gap-3">
                {isVideoFormat ? (
                  <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-sky-400 hover:underline">
                    <Upload className="size-3.5" /> Upload MP4 Video
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0]
                        if (!f) return
                        const fd = new FormData()
                        fd.append('file', f)
                        fd.append('folder', 'videos')
                        try {
                          setUploadingMedia(true)
                          const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
                          const d = await res.json()
                          if (d.url) {
                            update('fileUrl', d.url)
                          } else {
                            alert(d.error || 'Failed to upload video')
                          }
                        } catch (err: any) {
                          alert(err.message || 'Error uploading video')
                        } finally {
                          setUploadingMedia(false)
                        }
                      }}
                    />
                  </label>
                ) : (
                  <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-sky-400 hover:underline">
                    <Upload className="size-3.5" /> Upload PDF Document
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0]
                        if (!f) return
                        const fd = new FormData()
                        fd.append('file', f)
                        fd.append('folder', 'manuals')
                        try {
                          setUploadingMedia(true)
                          const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
                          const d = await res.json()
                          if (d.url) {
                            update('fileUrl', d.url)
                          } else {
                            alert(d.error || 'Failed to upload PDF')
                          }
                        } catch (err: any) {
                          alert(err.message || 'Error uploading file')
                        } finally {
                          setUploadingMedia(false)
                        }
                      }}
                    />
                  </label>
                )}
                {form.fileUrl && isVideoFormat && (
                  <button
                    type="button"
                    onClick={() => setShowVideoPreview(!showVideoPreview)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline"
                  >
                    <Eye className="size-3.5" /> {showVideoPreview ? 'Hide Player' : 'Test Player'}
                  </button>
                )}
                {form.fileUrl && !isVideoFormat && (
                  <a
                    href={form.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline"
                  >
                    <Eye className="size-3.5" /> Preview PDF Document
                  </a>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                className={`${inputCls} flex-1`}
                value={form.fileUrl || ''}
                onChange={(e) => update('fileUrl', e.target.value || null)}
                placeholder={
                  isVideoFormat
                    ? 'https://... (MP4 video URL, YouTube embed, or uploaded video)'
                    : '/uploads/manuals/... or PDF link'
                }
              />
              {uploadingMedia && (
                <div className="flex items-center gap-1.5 text-xs text-blue-600 px-3 py-2 bg-blue-500/10 rounded-xl">
                  <Loader2 className="size-4 animate-spin" /> Uploading media...
                </div>
              )}
            </div>

            {/* Test Video Player Container */}
            {showVideoPreview && form.fileUrl && isVideoFormat && (
              <div className="mt-3 overflow-hidden rounded-2xl border bg-black aspect-video max-w-xl mx-auto shadow-lg">
                <video src={form.fileUrl} controls className="size-full object-cover" />
              </div>
            )}

            {/* Test PDF Reader Preview Container for Manuals */}
            {!isVideoFormat && form.fileUrl && (
              <div className="mt-3 overflow-hidden rounded-2xl border bg-slate-900 max-w-2xl mx-auto shadow-md">
                <div className="flex items-center justify-between px-3 py-1.5 bg-slate-800 text-[11px] text-slate-300">
                  <span className="font-semibold flex items-center gap-1.5">
                    <BookOpen className="size-3.5 text-sky-400" /> PDF Reader Preview
                  </span>
                  <a
                    href={form.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-400 hover:underline inline-flex items-center gap-1"
                  >
                    Open in tab <ExternalLink className="size-3" />
                  </a>
                </div>
                <iframe
                  src={`${form.fileUrl}#toolbar=0`}
                  className="w-full h-64 border-none"
                  title="PDF Preview"
                />
              </div>
            )}
          </div>
        </div>

        {/* ── 3. LIVE PRICING & ACCESS CONTROLS ── */}
        <div className="rounded-2xl border bg-muted/20 p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 flex items-center gap-1.5">
            <DollarSign className="size-3.5" /> 3. Live Pricing &amp; Enrollment Access
          </h4>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price in Birr (ETB) *">
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="50"
                  className={inputCls}
                  value={form.priceETB ?? 0}
                  onChange={(e) => update('priceETB', Number(e.target.value) || 0)}
                  placeholder="e.g. 850 (0 for Free)"
                />
                <span className="absolute right-3 top-3 text-xs font-bold text-muted-foreground">
                  ETB
                </span>
              </div>
            </Field>

            <Field label="Display Price Label">
              <input
                className={inputCls}
                value={form.price || ''}
                onChange={(e) => update('price', e.target.value || null)}
                placeholder="e.g. 850 ETB or Free"
              />
            </Field>

            <Field label="Access Status">
              <select
                className={inputCls}
                value={form.status}
                onChange={(e) => update('status', e.target.value)}
              >
                {LIBRARY_STATUS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Badge Tag (Pill on Card)">
              <input
                className={inputCls}
                value={form.badgeText || ''}
                onChange={(e) => update('badgeText', e.target.value || null)}
                placeholder="e.g. Bestseller Video Masterclass, Free Gift"
              />
            </Field>
            <Field label="Rating (1.0 - 5.0)">
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                className={inputCls}
                value={form.rating ?? 4.9}
                onChange={(e) => update('rating', parseFloat(e.target.value) || 4.9)}
              />
            </Field>
            <Field label="Reviews Count">
              <input
                type="number"
                min="0"
                className={inputCls}
                value={form.reviewCount ?? 100}
                onChange={(e) => update('reviewCount', parseInt(e.target.value, 10) || 0)}
              />
            </Field>
          </div>
        </div>

        {/* ── 4. INSTRUCTOR FACULTY & CREDENTIALS ── */}
        <div className="rounded-2xl border bg-muted/20 p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 flex items-center gap-1.5">
            <Users className="size-3.5" /> 4. Author &amp; Instructor Faculty
          </h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Instructor / Author Name">
              <input
                className={inputCls}
                value={form.instructor || ''}
                onChange={(e) => update('instructor', e.target.value || null)}
                placeholder="e.g. Master Tech Haile or Eng. Dawit Tadesse"
              />
            </Field>
            <Field label="Instructor Role / Title">
              <input
                className={inputCls}
                value={form.instructorRole || ''}
                onChange={(e) => update('instructorRole', e.target.value || null)}
                placeholder="e.g. Lead Hardware Diagnostic Instructor"
              />
            </Field>
          </div>
        </div>

        {/* ── 5. DESCRIPTION & CORE COMPETENCIES ── */}
        <div className="space-y-4">
          <Field label="About the Course Description (Overview on Student Detail Page)">
            <textarea
              rows={3}
              className={textareaCls}
              value={form.description || ''}
              onChange={(e) => update('description', e.target.value || null)}
              placeholder="Describe what students will learn, diagnostic skills acquired, workbench equipment covered, and hands-on laboratory exercises..."
            />
          </Field>

          <Field label="Skills Learned (Comma-separated pills displayed on Student Page)">
            <input
              className={inputCls}
              value={form.skillsLearned || ''}
              onChange={(e) => update('skillsLearned', e.target.value || null)}
              placeholder="e.g. Board Schematics, Multimeter Diagnostics, Short Circuit Hunting, BGA Soldering"
            />
          </Field>
        </div>

        {/* ── 6. INTERACTIVE MULTI-MODULE CURRICULUM BUILDER ── */}
        <div className="rounded-2xl border bg-card p-5 space-y-5 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-bold text-foreground flex items-center gap-2">
                  {isVideoFormat ? <Video className="size-5 text-blue-600" /> : <BookOpen className="size-5 text-blue-600" />}
                  {isVideoFormat ? 'Course Modules, Video Lessons & Quiz Curriculum' : 'Manual Chapters & Diagnostic Sections'}
                </h4>
                {isVideoFormat && (
                  <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-bold text-blue-600 dark:text-sky-400 border border-blue-500/20">
                    {modules.length} Modules · {modules.reduce((sum, m) => sum + (m.lessons?.length || 0), 0)} Activities
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {isVideoFormat
                  ? 'Structure this course into multiple modules. Under each module, add video lessons (with MP4 uploads) and interactive quizzes/activities.'
                  : 'Define reading guide chapters, page intervals, and diagnostic summaries for this technical manual.'}
              </p>
            </div>

            {isVideoFormat ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAllModulesExpanded(true)}
                  className="rounded-xl border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted transition"
                >
                  Expand All
                </button>
                <button
                  type="button"
                  onClick={() => setAllModulesExpanded(false)}
                  className="rounded-xl border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted transition"
                >
                  Collapse All
                </button>
                <Button
                  size="sm"
                  type="button"
                  variant="outline"
                  onClick={loadStandardCurriculum}
                  className="gap-1.5 rounded-xl text-xs border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 font-bold"
                >
                  <Sparkles className="size-3.5 text-amber-500" />
                  Load Standard 6-Module Curriculum (20 Activities &amp; Quizzes)
                </Button>
                <Button
                  size="sm"
                  type="button"
                  onClick={addModule}
                  className="gap-1.5 rounded-xl text-xs bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  <Plus className="size-3.5" /> Add Module
                </Button>
              </div>
            ) : (
              <Button size="sm" type="button" onClick={addChapter} className="gap-1.5 rounded-xl text-xs bg-blue-600 hover:bg-blue-500 text-white font-bold">
                <Plus className="size-3.5" /> Add Chapter
              </Button>
            )}
          </div>

          {/* Video Multi-Module Builder */}
          {isVideoFormat && (
            <div className="space-y-4">
              {modules.length === 0 ? (
                <div className="rounded-2xl border border-dashed p-8 text-center text-xs text-muted-foreground space-y-3 bg-muted/10">
                  <Video className="size-10 mx-auto opacity-40 text-blue-600" />
                  <p className="font-bold text-sm text-foreground">No course modules configured yet</p>
                  <p className="max-w-md mx-auto">
                    Courses are organized into structured modules containing video lessons and hands-on quiz activities.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Button
                      size="sm"
                      type="button"
                      onClick={loadStandardCurriculum}
                      className="rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white gap-1.5 shadow-md"
                    >
                      <Sparkles className="size-3.5" />
                      Load Standard 6-Module Curriculum (20 Activities &amp; Quizzes)
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      type="button"
                      onClick={addModule}
                      className="rounded-xl text-xs font-semibold gap-1.5"
                    >
                      <Plus className="size-3.5" /> Create Empty Module
                    </Button>
                  </div>
                </div>
              ) : (
                modules.map((mod, mIdx) => {
                  const isExpanded = Boolean(expandedModules[mod.id])
                  const modLessons = mod.lessons || []
                  const videoCount = modLessons.filter((l) => l.type !== 'quiz').length
                  const quizCount = modLessons.filter((l) => l.type === 'quiz').length

                  return (
                    <div
                      key={mod.id || mIdx}
                      className="rounded-2xl border border-border/80 bg-muted/20 overflow-hidden transition-all shadow-sm"
                    >
                      {/* Module Header Bar */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-muted/40 border-b border-border/60">
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          {/* Module Reorder Up/Down */}
                          <div className="flex flex-col shrink-0">
                            <button
                              type="button"
                              disabled={mIdx === 0}
                              onClick={() => moveModule(mIdx, 'up')}
                              className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-20"
                              title="Move Module Up"
                            >
                              <ChevronUp className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={mIdx === modules.length - 1}
                              onClick={() => moveModule(mIdx, 'down')}
                              className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-20"
                              title="Move Module Down"
                            >
                              <ChevronDown className="size-3.5" />
                            </button>
                          </div>

                          <span className="rounded-lg bg-blue-600 text-white px-2 py-0.5 text-[11px] font-bold shrink-0">
                            Module {mIdx + 1}
                          </span>

                          <input
                            className="bg-transparent border-b border-dashed border-border/80 hover:border-blue-500 focus:border-blue-500 font-bold text-sm text-foreground px-1 py-0.5 flex-1 min-w-0 focus:outline-none transition"
                            value={mod.title}
                            onChange={(e) => updateModuleTitle(mIdx, e.target.value)}
                            placeholder="Module Title (e.g. Module 1: Professional Bench Safety & Diagnostic Setup)"
                          />
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                          <span className="text-[11px] text-muted-foreground bg-background px-2.5 py-1 rounded-lg border border-border/60 font-medium">
                            {videoCount} {videoCount === 1 ? 'Video' : 'Videos'} · {quizCount} {quizCount === 1 ? 'Quiz' : 'Quizzes'}
                          </span>

                          <button
                            type="button"
                            onClick={() => removeModule(mIdx)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                            title="Delete Module"
                          >
                            <Trash2 className="size-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleModuleExpanded(mod.id)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition"
                            title={isExpanded ? 'Collapse Module' : 'Expand Module'}
                          >
                            {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Module Lessons & Quizzes List */}
                      {isExpanded && (
                        <div className="p-4 space-y-3 bg-card/60">
                          {modLessons.length === 0 ? (
                            <p className="text-xs text-muted-foreground py-2 italic text-center">
                              No lessons or quizzes in this module. Click &quot;Add Video Lesson&quot; or &quot;Add Quiz&quot; below.
                            </p>
                          ) : (
                            modLessons.map((act, aIdx) => {
                              const isQuiz = act.type === 'quiz'
                              const isUploading =
                                uploadingActivityMedia?.mIdx === mIdx &&
                                uploadingActivityMedia?.aIdx === aIdx

                              return (
                                <div
                                  key={act.id || aIdx}
                                  className={`rounded-xl border p-3.5 space-y-3 text-xs transition-all ${
                                    isQuiz
                                      ? 'border-amber-500/30 bg-amber-500/5'
                                      : 'border-sky-500/30 bg-sky-500/5'
                                  }`}
                                >
                                  {/* Activity Item Header */}
                                  <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      {/* Up/Down order within module */}
                                      <div className="flex items-center gap-0.5 shrink-0">
                                        <button
                                          type="button"
                                          disabled={aIdx === 0}
                                          onClick={() => moveActivity(mIdx, aIdx, 'up')}
                                          className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-20"
                                          title="Move Up"
                                        >
                                          <ChevronUp className="size-3" />
                                        </button>
                                        <button
                                          type="button"
                                          disabled={aIdx === modLessons.length - 1}
                                          onClick={() => moveActivity(mIdx, aIdx, 'down')}
                                          className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-20"
                                          title="Move Down"
                                        >
                                          <ChevronDown className="size-3" />
                                        </button>
                                      </div>

                                      {isQuiz ? (
                                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300 border border-amber-500/30 shrink-0">
                                          <HelpCircle className="size-3" /> Quiz / Activity #{aIdx + 1}
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300 border border-sky-500/30 shrink-0">
                                          <Play className="size-3 fill-current ml-0.5" /> Video Lesson #{aIdx + 1}
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {/* Toggle Video vs Quiz */}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateActivity(
                                            mIdx,
                                            aIdx,
                                            'type',
                                            isQuiz ? 'video' : 'quiz'
                                          )
                                        }
                                        className="text-[10px] font-medium text-muted-foreground hover:text-foreground px-2 py-0.5 rounded border border-border/60 hover:bg-muted transition"
                                      >
                                        Switch to {isQuiz ? 'Video Lesson' : 'Quiz'}
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => removeActivity(mIdx, aIdx)}
                                        className="text-muted-foreground hover:text-destructive p-1 rounded transition"
                                        title="Delete Activity"
                                      >
                                        <Trash2 className="size-3.5" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Title & Duration Row */}
                                  <div className="grid gap-3 sm:grid-cols-3">
                                    <div className="sm:col-span-2">
                                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">
                                        {isQuiz ? 'Quiz / Activity Title' : 'Video Lesson Title'}
                                      </label>
                                      <input
                                        className={inputCls + ' h-9 text-xs'}
                                        value={act.title || ''}
                                        onChange={(e) => updateActivity(mIdx, aIdx, 'title', e.target.value)}
                                        placeholder={
                                          isQuiz
                                            ? 'e.g. Activity 4: ESD Static Protection & Fume Extraction Protocols'
                                            : 'e.g. Activity 1: Stereo Microscope Focal Alignment & Optical Calibration'
                                        }
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">
                                        Duration / Questions
                                      </label>
                                      <input
                                        className={inputCls + ' h-9 text-xs'}
                                        value={act.duration || ''}
                                        onChange={(e) => updateActivity(mIdx, aIdx, 'duration', e.target.value)}
                                        placeholder={isQuiz ? 'e.g. 15 min · 10 Questions' : 'e.g. 30 min'}
                                      />
                                    </div>
                                  </div>

                                  {/* Video Lesson Details */}
                                  {!isQuiz && (
                                    <div className="grid gap-3 sm:grid-cols-2">
                                      <div>
                                        <div className="flex items-center justify-between mb-1">
                                          <label className="text-[11px] font-semibold text-muted-foreground block">
                                            Video Stream / MP4 URL
                                          </label>
                                          <label className="cursor-pointer inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:underline">
                                            <Upload className="size-3" /> Upload MP4
                                            <input
                                              type="file"
                                              accept="video/mp4,video/webm,video/quicktime"
                                              className="hidden"
                                              onChange={async (e) => {
                                                const f = e.target.files?.[0]
                                                if (!f) return
                                                const fd = new FormData()
                                                fd.append('file', f)
                                                fd.append('folder', 'videos')
                                                try {
                                                  setUploadingActivityMedia({ mIdx, aIdx })
                                                  const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
                                                  const d = await res.json()
                                                  if (d.url) {
                                                    updateActivity(mIdx, aIdx, 'videoUrl', d.url)
                                                  } else {
                                                    alert(d.error || 'Failed to upload video')
                                                  }
                                                } catch (err: any) {
                                                  alert(err.message || 'Error uploading video')
                                                } finally {
                                                  setUploadingActivityMedia(null)
                                                }
                                              }}
                                            />
                                          </label>
                                        </div>
                                        <div className="flex gap-2">
                                          <input
                                            className={inputCls + ' h-9 text-xs font-mono flex-1'}
                                            value={act.videoUrl || ''}
                                            onChange={(e) => updateActivity(mIdx, aIdx, 'videoUrl', e.target.value)}
                                            placeholder="https://... or /uploads/videos/..."
                                          />
                                          {isUploading && (
                                            <span className="flex items-center text-[11px] text-blue-600 whitespace-nowrap">
                                              <Loader2 className="size-3 animate-spin mr-1" /> Uploading...
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      <div>
                                        <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">
                                          Lab Practical Exercise / Objective
                                        </label>
                                        <input
                                          className={inputCls + ' h-9 text-xs'}
                                          value={act.labExercise || ''}
                                          onChange={(e) => updateActivity(mIdx, aIdx, 'labExercise', e.target.value)}
                                          placeholder="e.g. Set 45x optical zoom on 0402 SMD pads and verify focal plane sharpness."
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {/* Quiz Details */}
                                  {isQuiz && (
                                    <div>
                                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">
                                        Quiz Overview, Questions &amp; Topics Covered
                                      </label>
                                      <input
                                        className={inputCls + ' h-9 text-xs'}
                                        value={act.quizNotes || ''}
                                        onChange={(e) => updateActivity(mIdx, aIdx, 'quizNotes', e.target.value)}
                                        placeholder="e.g. Workbench ESD grounding mats, wrist strap resistance check & active carbon fume evacuation safety questions."
                                      />
                                    </div>
                                  )}
                                </div>
                              )
                            })
                          )}

                          {/* Module Add Activity Buttons */}
                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/40">
                            <button
                              type="button"
                              onClick={() => addActivity(mIdx, 'video')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 border border-sky-500/20 transition"
                            >
                              <Plus className="size-3" /> Add Video Lesson
                            </button>
                            <button
                              type="button"
                              onClick={() => addActivity(mIdx, 'quiz')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 border border-amber-500/20 transition"
                            >
                              <Plus className="size-3" /> Add Quiz / Activity
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          )}

          {/* Chapters list for Manuals */}
          {!isVideoFormat && (
            <div className="space-y-3">
              {chaptersList.length === 0 ? (
                <div className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground space-y-2">
                  <BookOpen className="size-8 mx-auto opacity-40 text-blue-600" />
                  <p className="font-semibold text-foreground">No chapters defined yet</p>
                  <p>Click &quot;Add Chapter&quot; above to configure reading guide sections and test points.</p>
                </div>
              ) : (
                chaptersList.map((ch, idx) => (
                  <div key={ch.id || idx} className="rounded-xl border bg-muted/30 p-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between gap-2 border-b pb-2">
                      <span className="font-bold text-foreground flex items-center gap-2">
                        <span className="size-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                          {idx + 1}
                        </span>
                        Chapter #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeChapter(idx)}
                        className="text-muted-foreground hover:text-destructive p-1 rounded transition"
                        title="Remove chapter"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Chapter Title</label>
                        <input
                          className={inputCls + ' h-9 text-xs'}
                          value={ch.title || ''}
                          onChange={(e) => updateChapter(idx, 'title', e.target.value)}
                          placeholder="e.g. Motherboard Power Rail Sequencing & Short Isolation"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Page Range</label>
                        <input
                          className={inputCls + ' h-9 text-xs'}
                          value={ch.pageRange || ''}
                          onChange={(e) => updateChapter(idx, 'pageRange', e.target.value)}
                          placeholder="e.g. pp. 1-28"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-muted-foreground mb-1 block">Summary &amp; Key Test Points</label>
                      <input
                        className={inputCls + ' h-9 text-xs'}
                        value={ch.summary || ''}
                        onChange={(e) => updateChapter(idx, 'summary', e.target.value)}
                        placeholder="e.g. Primary power rail diagnostics, buck converter inductors, VBUS line testing"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* ── 7. PUBLISHING & CATALOG VISIBILITY ── */}
        <div className="grid gap-4 sm:grid-cols-2 items-center rounded-2xl border bg-muted/20 p-4">
          <Field label="Catalog Sort Order (lower numbers appear first)">
            <input
              type="number"
              className={inputCls}
              value={form.sortOrder}
              onChange={(e) => update('sortOrder', Number(e.target.value) || 0)}
            />
          </Field>
          <div>
            <Field label="Catalog Visibility">
              <div className="flex h-11 items-center">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => update('published', e.target.checked)}
                    className="size-4 accent-primary"
                  />
                  <span className="text-sm font-semibold">
                    Visible in Public Catalog &amp; Student Dashboard
                  </span>
                </label>
              </div>
            </Field>
          </div>
        </div>

        {/* ── MODAL ACTION BUTTONS ── */}
        <div className="flex justify-end gap-3 border-t pt-5">
          <Button variant="outline" onClick={onClose} disabled={saving} className="rounded-xl">
            Cancel
          </Button>
          <Button onClick={submit} disabled={saving} className="rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold">
            {saving && <Loader2 className="mr-2 size-4 animate-spin" />}
            {saving
              ? 'Saving Changes...'
              : isEdit
              ? 'Save & Synchronize Course'
              : 'Create & Publish Course'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

