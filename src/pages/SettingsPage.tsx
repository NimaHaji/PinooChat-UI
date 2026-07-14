import { Bell, Eye, Laptop, LockKeyhole, Moon, Smartphone } from 'lucide-react'
import { useAppStore } from '../store/appStore'

function Toggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  return <label className="toggle"><input type="checkbox" defaultChecked={defaultChecked} /><span /></label>
}

export function SettingsPage() {
  const { theme, setTheme } = useAppStore()

  return (
    <div className="content-page narrow-page">
      <header className="page-heading">
        <div><p className="eyebrow">شخصی‌سازی</p><h1>تنظیمات</h1><p>تجربه پینوچت را مطابق نیازتان تنظیم کنید.</p></div>
      </header>
      <section className="settings-card">
        <div className="setting-section-title"><Moon size={20} /><div><h2>ظاهر برنامه</h2><p>تم مناسب محیط خود را انتخاب کنید.</p></div></div>
        <div className="theme-options">
          <button className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}><span className="theme-preview light-preview" /><strong>روشن</strong></button>
          <button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}><span className="theme-preview dark-preview" /><strong>تاریک</strong></button>
        </div>
      </section>
      <section className="settings-card">
        <div className="setting-section-title"><Bell size={20} /><div><h2>اعلان‌ها</h2><p>نحوه اطلاع‌رسانی پیام‌های تازه را کنترل کنید.</p></div></div>
        <div className="setting-row"><div><strong>اعلان پیام جدید</strong><span>نمایش اعلان هنگام دریافت پیام</span></div><Toggle defaultChecked /></div>
        <div className="setting-row"><div><strong>صدای پیام</strong><span>پخش صدای کوتاه برای پیام‌های تازه</span></div><Toggle defaultChecked /></div>
        <div className="setting-row"><div><strong>پیش‌نمایش متن</strong><span>نمایش بخشی از پیام در اعلان</span></div><Toggle /></div>
      </section>
      <section className="settings-card">
        <div className="setting-section-title"><LockKeyhole size={20} /><div><h2>حریم خصوصی</h2><p>کنترل کنید چه کسانی وضعیت شما را می‌بینند.</p></div></div>
        <div className="setting-row"><div><strong>نمایش وضعیت آنلاین</strong><span>دوستان از آنلاین بودن شما مطلع شوند</span></div><Toggle defaultChecked /></div>
        <div className="setting-row"><div><strong>رسید خواندن پیام</strong><span>فرستنده از دیده شدن پیام مطلع شود</span></div><Toggle defaultChecked /></div>
      </section>
      <section className="settings-card">
        <div className="setting-section-title"><Laptop size={20} /><div><h2>دستگاه‌های فعال</h2><p>در آینده مدیریت نشست‌های وب و دسکتاپ اینجا انجام می‌شود.</p></div></div>
        <div className="device-row"><span><Laptop size={20} /></span><div><strong>Windows · Chrome</strong><small>تهران · همین دستگاه</small></div><b>فعال</b></div>
        <div className="device-row"><span><Smartphone size={20} /></span><div><strong>Android · PinooChat</strong><small>آخرین فعالیت ۲ روز پیش</small></div><button><Eye size={17} /> مشاهده</button></div>
      </section>
    </div>
  )
}
