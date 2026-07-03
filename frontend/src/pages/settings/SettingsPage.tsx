import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/stores/auth'
import { authService } from '@/services/auth.service'
import {
  User, Mail, Building2, BadgeInfo, Save, Lock,
  Shield, ShieldCheck, ShieldOff, Eye, EyeOff, Camera,
} from 'lucide-react'

type Tab = 'profile' | 'password' | '2fa'

/* ── Profile form ── */
function ProfileTab() {
  const { user, setUser } = useAuth()
  const [success, setSuccess] = useState('')
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      address: user?.address ?? '',
      designation: user?.designation ?? '',
    },
  })

  const mutation = useMutation({
    mutationFn: (data: Record<string, any>) =>
      authService.updateProfile(data),
    onSuccess: (updated) => {
      setUser(updated)
      setAvatarPreview(null)
      setAvatarFile(null)
      setSuccess('Profile updated successfully.')
      setTimeout(() => setSuccess(''), 3000)
    },
  })

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  const onSubmit = (d: Record<string, any>) => {
    if (avatarFile) {
      const fd = new FormData()
      fd.append('avatar', avatarFile)
      fd.append('name', d.name)
      fd.append('email', d.email)
      fd.append('phone', d.phone || '')
      fd.append('address', d.address || '')
      fd.append('designation', d.designation || '')
      mutation.mutate(fd)
    } else {
      mutation.mutate(d)
    }
  }

  const avatarSrc = avatarPreview || user?.avatar_url

  return (
    <div className="space-y-6">
      {/* Avatar card */}
      <div className="flex items-center gap-5 p-5 bg-gray-50 rounded-xl border">
        <div className="relative shrink-0">
          {avatarSrc ? (
            <img src={avatarSrc} alt="" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white text-2xl font-bold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
          )}
          <button type="button" onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -right-1 rounded-full bg-white border p-1 shadow-sm hover:bg-gray-50">
            <Camera className="h-3.5 w-3.5 text-gray-600" />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>
        <div>
          <p className="text-base font-semibold text-gray-900">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {user?.roles?.map(r => (
              <span key={r} className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                {r}
              </span>
            ))}
            {user?.department && (
              <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                <Building2 className="h-3 w-3" />
                {user.department.name}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {success && (
          <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">{success}</div>
        )}
        {mutation.isError && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">Failed to update profile.</div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input {...register('name', { required: 'Required' })} className="form-input pl-9" />
            </div>
            {errors.name && <p className="form-error">{errors.name.message}</p>}
          </div>

          <div>
            <label className="form-label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input type="email" {...register('email')} className="form-input pl-9" />
            </div>
          </div>

          <div>
            <label className="form-label">Designation</label>
            <div className="relative">
              <BadgeInfo className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input {...register('designation')} className="form-input pl-9" placeholder="e.g. Department Head" />
            </div>
          </div>

          <div>
            <label className="form-label">Phone</label>
            <input {...register('phone')} className="form-input" placeholder="+977-" />
          </div>

          <div className="sm:col-span-2">
            <label className="form-label">Address</label>
            <input {...register('address')} className="form-input" placeholder="City, District" />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={mutation.isPending} className="btn-primary gap-2">
            <Save className="h-4 w-4" />
            {mutation.isPending ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

/* ── Password form ── */
function PasswordTab() {
  const [show, setShow] = useState({ current: false, next: false, confirm: false })
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  const mutation = useMutation({
    mutationFn: () => authService.changePassword(currentPassword, newPassword),
    onSuccess: () => {
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
      setSuccess('Password changed successfully.')
      setFormError('')
      setTimeout(() => setSuccess(''), 4000)
    },
    onError: (err: any) => {
      setSuccess('')
      setFormError(err?.response?.data?.message ?? 'Failed to change password.')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (newPassword.length < 8) { setFormError('New password must be at least 8 characters.'); return }
    if (newPassword !== confirmPassword) { setFormError('Passwords do not match.'); return }
    mutation.mutate()
  }

  const ToggleEye = ({ field }: { field: keyof typeof show }) => (
    <button type="button" tabIndex={-1} onClick={() => setShow(s => ({ ...s, [field]: !s[field] }))}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
      {show[field] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  )

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      {formError && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{formError}</div>
      )}
      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">{success}</div>
      )}

      <div>
        <label className="form-label">Current Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type={show.current ? 'text' : 'password'}
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            className="form-input pl-9 pr-10"
            required
          />
          <ToggleEye field="current" />
        </div>
      </div>

      <div>
        <label className="form-label">New Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type={show.next ? 'text' : 'password'}
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            className="form-input pl-9 pr-10"
            required
            minLength={8}
          />
          <ToggleEye field="next" />
        </div>
        {newPassword.length > 0 && newPassword.length < 8 && (
          <p className="mt-1 text-xs text-amber-600">Minimum 8 characters</p>
        )}
      </div>

      <div>
        <label className="form-label">Confirm New Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type={show.confirm ? 'text' : 'password'}
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            className="form-input pl-9 pr-10"
            required
          />
          <ToggleEye field="confirm" />
        </div>
        {confirmPassword.length > 0 && newPassword !== confirmPassword && (
          <p className="mt-1 text-xs text-red-600">Passwords do not match</p>
        )}
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={mutation.isPending} className="btn-primary gap-2">
          <Save className="h-4 w-4" />
          {mutation.isPending ? 'Changing…' : 'Change Password'}
        </button>
      </div>
    </form>
  )
}

/* ── 2FA tab ── */
function TwoFATab() {
  const { user, setUser } = useAuth()
  const enabled = !!user?.two_factor_enabled
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [success, setSuccess] = useState('')

  const mutation = useMutation({
    mutationFn: () => authService.toggle2FA(),
    onSuccess: (updated) => {
      setUser(updated)
      setConfirmOpen(false)
      setSuccess(updated.two_factor_enabled
        ? 'Two-factor authentication enabled.'
        : 'Two-factor authentication disabled.')
      setTimeout(() => setSuccess(''), 4000)
    },
  })

  return (
    <div className="max-w-lg space-y-6">
      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">{success}</div>
      )}

      {/* Status card */}
      <div className={`flex items-start gap-4 rounded-xl border p-5 ${enabled ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
        <div className={`rounded-full p-2 ${enabled ? 'bg-green-100' : 'bg-gray-100'}`}>
          {enabled
            ? <ShieldCheck className="h-6 w-6 text-green-600" />
            : <ShieldOff className="h-6 w-6 text-gray-400" />}
        </div>
        <div className="flex-1">
          <p className="font-semibold text-gray-900">
            Two-Factor Authentication is{' '}
            <span className={enabled ? 'text-green-600' : 'text-gray-500'}>
              {enabled ? 'Enabled' : 'Disabled'}
            </span>
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {enabled
              ? 'Your account has an extra layer of security. A verification code is required on login.'
              : 'Enable 2FA to add an extra layer of security to your account.'}
          </p>
        </div>
      </div>

      {/* What is 2FA */}
      <div className="rounded-xl border bg-blue-50/60 border-blue-100 p-4">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="h-4 w-4 text-blue-500" />
          <span className="text-sm font-semibold text-blue-700">About Two-Factor Authentication</span>
        </div>
        <p className="text-xs text-blue-600 leading-relaxed">
          Two-factor authentication adds a second verification step when signing in.
          Even if your password is compromised, your account stays protected.
        </p>
      </div>

      {/* Toggle button */}
      <div>
        {!confirmOpen ? (
          <button
            onClick={() => setConfirmOpen(true)}
            className={`gap-2 btn ${enabled ? 'btn-secondary text-red-600 hover:bg-red-50' : 'btn-primary'}`}
          >
            {enabled
              ? <><ShieldOff className="h-4 w-4" /> Disable 2FA</>
              : <><ShieldCheck className="h-4 w-4" /> Enable 2FA</>}
          </button>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
            <p className="text-sm font-medium text-amber-800">
              {enabled
                ? 'Are you sure you want to disable two-factor authentication? Your account will be less secure.'
                : 'Confirm enabling two-factor authentication for your account.'}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => mutation.mutate()}
                disabled={mutation.isPending}
                className={`btn gap-2 text-sm ${enabled ? 'btn-secondary text-red-600' : 'btn-primary'}`}
              >
                {mutation.isPending ? 'Processing…' : 'Confirm'}
              </button>
              <button
                onClick={() => setConfirmOpen(false)}
                className="btn btn-secondary text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Main page ── */
const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'password', label: 'Password', icon: Lock },
  { id: '2fa', label: 'Two-Factor Auth', icon: Shield },
]

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('profile')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account settings and security preferences.</p>
      </div>

      <div className="card overflow-hidden">
        {/* Tab nav — scrollable on mobile */}
        <div className="border-b overflow-x-auto">
          <div className="flex min-w-max">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 sm:px-5 py-3.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                  ${activeTab === tab.id
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
              >
                <tab.icon className="h-4 w-4 shrink-0" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="p-4 sm:p-6">
          {activeTab === 'profile' && <ProfileTab />}
          {activeTab === 'password' && <PasswordTab />}
          {activeTab === '2fa' && <TwoFATab />}
        </div>
      </div>
    </div>
  )
}
