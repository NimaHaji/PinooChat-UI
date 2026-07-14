import {useEffect,useState} from 'react'
import {Navigate, Route, Routes} from 'react-router-dom'
import {AppShell} from '../components/layout/AppShell'
import {ProtectedRoute} from '../components/layout/ProtectedRoute'
import {AuthPage} from '../pages/AuthPage'
import {ChatPage} from '../pages/ChatPage'
import {ContactsPage} from '../pages/ContactsPage'
import {NotFoundPage} from '../pages/NotFoundPage'
import {ProfilePage} from '../pages/ProfilePage'
import {SettingsPage} from '../pages/SettingsPage'
import {useAppStore} from '../store/appStore'

export default function App() {
    const theme = useAppStore((state) => state.theme)
    const {checkAuth, isLoading} = useAppStore()
    const [isReady, setIsReady] = useState(false)

    useEffect(() => {
        checkAuth().finally(() => {
            setIsReady(true)
        })
    }, [checkAuth])
    useEffect(() => {
        document.body.classList.toggle('dark-theme', theme === 'dark')
    }, [theme])
    if (isLoading||!isReady) {
        return (
            <div className="loading-screen">
                <div className="spinner" />
                <p>در حال بارگذاری...</p>
            </div>
        )
    }
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/chat" replace/>}/>
            <Route path="/auth/login" element={<AuthPage mode="login"/>}/>
            <Route path="/auth/register" element={<AuthPage mode="register"/>}/>
            <Route path="/auth/forgot-password" element={<AuthPage mode="forgot"/>}/>
            <Route element={<ProtectedRoute/>}>
                <Route element={<AppShell/>}>
                    <Route path="/chat" element={<ChatPage/>}/>
                    <Route path="/chat/:conversationId" element={<ChatPage/>}/>
                    <Route path="/contacts" element={<ContactsPage/>}/>
                    <Route path="/profile" element={<ProfilePage/>}/>
                    <Route path="/settings" element={<SettingsPage/>}/>
                </Route>
            </Route>
            <Route path="*" element={<NotFoundPage/>}/>
        </Routes>
    )
}
