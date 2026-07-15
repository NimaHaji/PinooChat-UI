// pages/ChatPage.tsx

import { useEffect, useRef } from 'react'
import { ChatPanel } from '../components/chat/ChatPanel'
import { ConversationList } from '../components/chat/ConversationList'
import { useAppStore } from '../store/appStore'

export function ChatPage() {
    const { loadConversations, isAuthenticated, conversations, connectSignalR, user, isSignalRConnected } = useAppStore()
    const initialized = useRef(false)
    
    useEffect(() => {
        if (initialized.current) return
        initialized.current = true

        const init = async () => {
            try {
                if (isAuthenticated) {
                    await loadConversations()

                    if (user?.id && !isSignalRConnected) {
                        await connectSignalR()
                    }
                }
            } catch (error) {
                console.error('Init error:', error)
            }
        }

        init()
    }, [isAuthenticated, loadConversations, connectSignalR, user?.id, isSignalRConnected])
    
    useEffect(() => {
        if (!user?.id || isSignalRConnected) return

        const connect = async () => {
            try {
                await connectSignalR()
            } catch (error) {
                console.error('SignalR connection error:', error)
            }
        }

        connect()
    }, [user?.id, isSignalRConnected, connectSignalR])

    return (
        <div className="chat-layout">
            <ConversationList />
            <ChatPanel />
        </div>
    )
}