import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '../components/ui/Logo'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { useAppStore } from '../store/appStore'

type AuthMode = 'login' | 'register' | 'forgot'

const copy = {
    login: { title: 'خوش برگشتی!', subtitle: 'برای ادامه وارد حساب کاربری خود شوید.' },
    register: { title: 'به پینوچت بپیوندید', subtitle: 'چند قدم کوتاه تا شروع گفت‌وگو باقی مانده.' },
    forgot: { title: 'بازیابی رمز عبور', subtitle: 'ایمیل خود را وارد کنید تا لینک بازیابی برایتان ارسال شود.' },
}

export function AuthPage({ mode }: { mode: AuthMode }) {
    // Stateها
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false) // ✅ اضافه شد
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)
    const [error, setError] = useState<string | null>(null) // ✅ اضافه شد

    // گرفتن توابع از استور
    const { login, register } = useAppStore() // ✅ register اضافه شد

    const navigate = useNavigate()
    const location = useLocation()

    // ✅ async اضافه شد
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setLoading(true)
        setError(null) // ✅ پاک کردن خطای قبلی

        try {
            const formData = new FormData(event.currentTarget)

            if (mode === 'login') {
                const identifier = formData.get('identifier') as string
                const password = formData.get('password') as string

                if (!identifier || !password) {
                    throw new Error('لطفاً همه فیلدها را پر کنید')
                }

                // ✅ درست: فقط identifier و password
                await login(identifier, password)

                const destination = (location.state as {
                    from?: { pathname?: string }
                } | null)?.from?.pathname ?? '/chat'
                navigate(destination)

            } else if (mode === 'register') {
                const password = formData.get('password') as string
                const confirmPassword = formData.get('confirmPassword') as string

                // اعتبارسنجی سمت کلاینت
                if (password !== confirmPassword) {
                    throw new Error('رمز عبور و تکرار آن مطابقت ندارند')
                }

                if (password.length < 6) {
                    throw new Error('رمز عبور باید حداقل ۶ کاراکتر باشد')
                }

                const registerData = {
                    userName: formData.get('username') as string,
                    firstName: formData.get('firstName') as string,
                    lastName: (formData.get('lastName') as string) || undefined,
                    email: formData.get('email') as string,
                    password: password,
                    mobilePhone: (formData.get('mobilePhone') as string) || undefined,
                }

                // ✅ register رو صدا می‌زنیم
                await register(registerData)
                navigate('/chat')

            } else if (mode === 'forgot') {
                // این رو بعداً پیاده‌سازی میکنیم
                setSent(true)
            }

        } catch (err: any) {
            console.error('Auth error:', err)

            // نمایش خطا
            if (err.response?.data?.message) {
                setError(err.response.data.message)
            } else if (err.message) {
                setError(err.message)
            } else {
                setError('خطا رخ داد. لطفاً دوباره تلاش کنید.')
            }

        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="auth-page">
            <div className="auth-glow glow-one" />
            <div className="auth-glow glow-two" />

            <header className="auth-header">
                <Logo />
                <ThemeToggle />
            </header>

            <section className="auth-card">
                {mode === 'forgot' && (
                    <Link className="back-link" to="/auth/login">
                        <ArrowLeft size={17} /> بازگشت
                    </Link>
                )}

                <div className="auth-title">
                    <span className="auth-icon"><LockKeyhole size={25} /></span>
                    <h1>{copy[mode].title}</h1>
                    <p>{copy[mode].subtitle}</p>
                </div>
                
                {sent ? (
                    <div className="success-state">
                        <span>✓</span>
                        <h2>ایمیل ارسال شد</h2>
                        <p>صندوق ورودی و پوشه اسپم را بررسی کنید.</p>
                        <Link className="primary-button" to="/auth/login">بازگشت به ورود</Link>
                    </div>
                ) : (
                    <form className="auth-form" onSubmit={handleSubmit}>
                        {mode === 'register' && (
                            <>
                                <div className="field-row">
                                    <label>
                                        <span>نام</span>
                                        <div className="input-shell">
                                            <UserRound size={18} />
                                            <input
                                                required
                                                name="firstName"
                                                placeholder="آرین"
                                            />
                                        </div>
                                    </label>
                                    <label>
                                        <span>نام خانوادگی</span>
                                        <div className="input-shell">
                                            <UserRound size={18} />
                                            <input
                                                name="lastName"
                                                placeholder="محمدی"
                                            />
                                        </div>
                                    </label>
                                </div>
                                <label>
                                    <span>نام کاربری</span>
                                    <div className="input-shell">
                                        <span className="at-sign">@</span>
                                        <input
                                            required
                                            name="username"
                                            dir="ltr"
                                            placeholder="arian"
                                        />
                                    </div>
                                </label>
                            </>
                        )}

                        <label>
                            <span>{mode === 'login' ? 'ایمیل یا نام کاربری' : 'ایمیل'}</span>
                            <div className="input-shell">
                                <Mail size={18} />
                                <input
                                    required
                                    type={mode === 'login' ? 'text' : 'email'}
                                    name={mode === 'login' ? 'identifier' : 'email'}
                                    dir="ltr"
                                    placeholder={mode === 'login' ? 'you@example.com یا arian' : 'you@example.com'}
                                />
                            </div>
                        </label>

                        {mode !== 'forgot' && (
                            <label>
                                <span>رمز عبور</span>
                                <div className="input-shell">
                                    <LockKeyhole size={18} />
                                    <input
                                        required
                                        minLength={6}
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        dir="ltr"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((value) => !value)}
                                        aria-label="نمایش رمز عبور"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </label>
                        )}

                        {mode === 'register' && (
                            <label>
                                <span>تکرار رمز عبور</span>
                                <div className="input-shell">
                                    <LockKeyhole size={18} />
                                    <input
                                        required
                                        minLength={6}
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        dir="ltr"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword((value) => !value)}
                                        aria-label="نمایش تکرار رمز عبور"
                                    >
                                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </label>
                        )}

                        {mode === 'login' && (
                            <div className="form-options">
                                <label className="check-label">
                                    <input type="checkbox" name="rememberMe" /> مرا به خاطر بسپار
                                </label>
                                <Link to="/auth/forgot-password">رمز عبور را فراموش کرده‌اید؟</Link>
                            </div>
                        )}

                        <button className="primary-button" type="submit" disabled={loading}>
                            {loading ? (
                                <span className="button-loader" />
                            ) : mode === 'login' ? (
                                'ورود به پینوچت'
                            ) : mode === 'register' ? (
                                'ساخت حساب کاربری'
                            ) : (
                                'ارسال لینک بازیابی'
                            )}
                        </button>
                    </form>
                )}

                {mode !== 'forgot' && (
                    <p className="auth-switch">
                        {mode === 'login' ? 'هنوز حساب ندارید؟' : 'قبلاً ثبت‌نام کرده‌اید؟'}
                        <Link to={mode === 'login' ? '/auth/register' : '/auth/login'}>
                            {mode === 'login' ? ' ثبت‌نام کنید' : ' وارد شوید'}
                        </Link>
                    </p>
                )}
            </section>

            <footer className="auth-footer">PinooChat · امن، سریع و همیشه در دسترس</footer>
        </main>
    )
}