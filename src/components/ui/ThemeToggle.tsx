import { Moon, Sun } from 'lucide-react'
import { useAppStore } from '../../store/appStore'

export function ThemeToggle() {
  const { theme, setTheme } = useAppStore()
  const isDark = theme === 'dark'

  return (
    <button
      className="icon-button"
      type="button"
      aria-label={isDark ? 'فعال کردن تم روشن' : 'فعال کردن تم تاریک'}
      title={isDark ? 'تم روشن' : 'تم تاریک'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  )
}
