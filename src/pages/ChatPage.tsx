import { ChatPanel } from '../components/chat/ChatPanel'
import { ConversationList } from '../components/chat/ConversationList'
import { useAppStore } from '../store/appStore'
import { useEffect } from 'react'

export function ChatPage() {
    const { conversations, loadConversations, isAuthenticated } = useAppStore()

    
    useEffect(() => {
        if (isAuthenticated && conversations.length === 0) {
            loadConversations()
        }
    }, [])

    return (
        <div className="chat-layout">
            <ConversationList />
            <ChatPanel />
        </div>
    )
}
