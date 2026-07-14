import { AtSign, Camera, Mail, Phone, Save } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Avatar } from '../components/ui/Avatar'
import { useAppStore } from '../store/appStore'

export function ProfilePage() {
  const { user, updateUser } = useAppStore()
  const [saved, setSaved] = useState(false)

  if (!user) return null

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    updateUser({
      fullName: String(form.get('fullName')),
      username: String(form.get('username')),
      email: String(form.get('email')),
      phoneNumber: String(form.get('phoneNumber')),
      bio: String(form.get('bio')),
    })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1800)
  }

  return (
    <div className="content-page narrow-page">
      <header className="page-heading">
        <div><p className="eyebrow">حساب کاربری</p><h1>پروفایل من</h1><p>اطلاعاتی که دیگران از شما می‌بینند را مدیریت کنید.</p></div>
      </header>
      <form className="settings-card profile-form" onSubmit={handleSubmit}>
        <div className="profile-hero">
          <div className="avatar-edit">
            <Avatar name={user.fullName} status={user.status} size="xl" />
            <button type="button" aria-label="تغییر تصویر"><Camera size={17} /></button>
          </div>
          <div><h2>{user.fullName}</h2><p dir="ltr">@{user.username}</p></div>
          <label className="status-select">
            <span>وضعیت</span>
            <select defaultValue={user.status} onChange={(event) => updateUser({ status: event.target.value as typeof user.status })}>
              <option value="online">آنلاین</option><option value="away">کمی دور</option><option value="invisible">نامرئی</option>
            </select>
          </label>
        </div>
        <div className="field-row">
          <label><span>نام و نام خانوادگی</span><div className="input-shell"><input name="fullName" defaultValue={user.fullName} /></div></label>
          <label><span>نام کاربری</span><div className="input-shell"><AtSign size={18} /><input name="username" dir="ltr" defaultValue={user.username} /></div></label>
        </div>
        <div className="field-row">
          <label><span>ایمیل</span><div className="input-shell"><Mail size={18} /><input name="email" dir="ltr" defaultValue={user.email} /></div></label>
          <label><span>شماره همراه</span><div className="input-shell"><Phone size={18} /><input name="phoneNumber" defaultValue={user.phoneNumber} /></div></label>
        </div>
        <label><span>درباره من</span><textarea name="bio" defaultValue={user.bio} rows={4} maxLength={160} /></label>
        <div className="form-footer">
          {saved && <span className="saved-message">تغییرات ذخیره شد ✓</span>}
          <button className="primary-button compact" type="submit"><Save size={18} /> ذخیره تغییرات</button>
        </div>
      </form>
    </div>
  )
}
