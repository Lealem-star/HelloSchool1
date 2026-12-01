'use client'

import { useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Loader2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useConfirm } from '@/components/ui/dialog-modal'

export type AdminInstructor = {
  id: string
  name: string
  role: string
  experience: string | null
  bio: string | null
  specialties: string[]
  image: string | null
  published: boolean
  sortOrder: number
}

function Modal({
  open,
  onClose,
  title,
  children,
  width = 'max-w-2xl',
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
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-8 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${width} my-8 rounded-3xl border bg-card shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-6 py-4 bg-muted/40">
          <h3 className="text-lg font-bold text-foreground">{title}</h3>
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

const inputCls =
  'h-11 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500'
const textareaCls =
  'rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500'

function toSpecialtiesArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String)
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val)
      if (Array.isArray(parsed)) return parsed.map(String)
    } catch {
      return val.split(',').map((s) => s.trim()).filter(Boolean)
    }
  }
  return []
}

/* ──────────────────────────────────────────────────────────────
   INSTRUCTORS VIEW & MODAL
   ────────────────────────────────────────────────────────────── */
export function InstructorsView({
  items,
  loading,
  search,
  setSearch,
  onAdd,
  onEdit,
  onDelete,
  savingId,
}: {
  items: AdminInstructor[]
  loading: boolean
  search: string
  setSearch: (v: string) => void
  onAdd: () => void
  onEdit: (item: AdminInstructor) => void
  onDelete: (id: string) => void
  savingId: string | null
}) {
  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.role.toLowerCase().includes(search.toLowerCase()) ||
      (i.bio && i.bio.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Instructors & Mentors</h2>
          <p className="text-sm text-muted-foreground">Manage training faculty displayed on About page</p>
        </div>
        <Button onClick={onAdd} className="bg-blue-600 font-bold text-white hover:bg-blue-700 shadow-md shadow-blue-500/25">
          <Plus className="mr-1.5 size-4" /> Add Instructor
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search instructors by name, title, or bio..."
          className="h-10 w-full max-w-sm rounded-xl border bg-card pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-blue-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
          No instructors found. Click "Add Instructor" to create one.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((inst) => (
            <div
              key={inst.id}
              className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-sm transition hover:border-blue-500/40"
            >
              <div>
                <div className="flex items-start gap-4">
                  <img
                    src={inst.image || '/images/helloschool.jpg?v=2'}
                    alt={inst.name}
                    className="size-16 rounded-xl border object-cover shrink-0"
                    onError={(e) => ((e.target as any).src = '/images/helloschool.jpg?v=2')}
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] font-bold text-blue-600 dark:text-sky-400">
                      {inst.experience || 'Specialist'}
                    </span>
                    <h3 className="mt-1 truncate font-bold text-foreground">{inst.name}</h3>
                    <p className="text-xs text-muted-foreground">{inst.role}</p>
                  </div>
                </div>

                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                  {inst.bio || 'No bio provided.'}
                </p>

                {(() => {
                  const specs = toSpecialtiesArray(inst.specialties)
                  if (specs.length === 0) return null
                  return (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {specs.slice(0, 3).map((s) => (
                        <span key={s} className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-foreground">
                          {s}
                        </span>
                      ))}
                      {specs.length > 3 && (
                        <span className="text-[10px] text-muted-foreground self-center">
                          +{specs.length - 3} more
                        </span>
                      )}
                    </div>
                  )
                })()}
              </div>

              <div className="mt-5 flex items-center justify-between border-t pt-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    inst.published
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {inst.published ? 'Published' : 'Hidden'}
                </span>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(inst)} className="h-8 px-2">
                    <Pencil className="size-3.5 mr-1" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(inst.id)}
                    disabled={savingId === inst.id}
                    className="h-8 px-2 text-rose-500 hover:text-rose-600"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function InstructorModal({
  open,
  onClose,
  instructor,
  onSave,
}: {
  open: boolean
  onClose: () => void
  instructor: AdminInstructor | null
  onSave: (data: Partial<AdminInstructor>) => Promise<void>
}) {
  const [name, setName] = useState(instructor?.name || '')
  const [role, setRole] = useState(instructor?.role || '')
  const [experience, setExperience] = useState(instructor?.experience || '')
  const [bio, setBio] = useState(instructor?.bio || '')
  const [specialties, setSpecialties] = useState(
    toSpecialtiesArray(instructor?.specialties).join(', ')
  )
  const [image, setImage] = useState(instructor?.image || '')
  const [published, setPublished] = useState(instructor ? instructor.published : true)
  const [sortOrder, setSortOrder] = useState(instructor ? instructor.sortOrder : 0)
  const [saving, setSaving] = useState(false)
  const { alert } = useConfirm()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !role.trim()) {
      await alert({
        title: 'Validation Error',
        message: 'Name and role are required fields.',
        variant: 'warning',
      })
      return
    }
    setSaving(true)
    try {
      const parsedSpecialties = specialties
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

      await onSave({
        id: instructor?.id,
        name: name.trim(),
        role: role.trim(),
        experience: experience.trim() || null,
        bio: bio.trim() || null,
        specialties: parsedSpecialties,
        image: image.trim() || null,
        published,
        sortOrder,
      })
      onClose()
    } catch (err: any) {
      await alert({
        title: 'Save Failed',
        message: err.message || 'Failed to save instructor',
        variant: 'danger',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={instructor ? 'Edit Instructor' : 'Add New Instructor'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
            Full Name *
            <input value={name} onChange={(e) => setName(e.target.value)} required className={inputCls} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
            Role / Title *
            <input value={role} onChange={(e) => setRole(e.target.value)} required className={inputCls} />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
            Experience Label (e.g. "12+ Years Experience")
            <input value={experience} onChange={(e) => setExperience(e.target.value)} className={inputCls} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
            Sort Order
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              className={inputCls}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
          Profile Photo URL
          <input
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className={inputCls}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
          Core Specialties (comma separated)
          <input
            value={specialties}
            onChange={(e) => setSpecialties(e.target.value)}
            placeholder="Micro-soldering, SMD Diagnostics, Thermal Imaging"
            className={inputCls}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-foreground">
          Biography
          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Background, certifications, technical mastery..."
            className={textareaCls}
          />
        </label>

        <label className="flex items-center gap-2 text-sm font-medium text-foreground cursor-pointer pt-2">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="size-4 rounded accent-blue-600"
          />
          Published (visible on website)
        </label>

        <div className="flex justify-end gap-3 border-t pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving} className="bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-md shadow-blue-500/25">
            {saving ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
            {saving ? 'Saving...' : instructor ? 'Update Instructor' : 'Create Instructor'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
