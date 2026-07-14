import {BellOff, CheckCheck, Pin, Search} from 'lucide-react'
import {useMemo, useState,useRef,useEffect} from 'react'
import {Link, useParams} from 'react-router-dom'
import {useAppStore} from '../../store/appStore'
import {Avatar} from '../ui/Avatar'
import {Logo} from '../ui/Logo'
import {ThemeToggle} from '../ui/ThemeToggle'

const formatTime = (date: string) => {
    const value = new Date(date)
    const today = new Date()
    if (value.toDateString() === today.toDateString()) {
        return new Intl.DateTimeFormat('fa-IR', {hour: '2-digit', minute: '2-digit'}).format(value)
    }
    return new Intl.DateTimeFormat('fa-IR', {weekday: 'short'}).format(value)
}

export function ConversationList() {
    const conversations = useAppStore((state) => state.conversations)
    const {conversationId} = useParams()
    const [query, setQuery] = useState('')
    const searchInputRef=useRef<HTMLInputElement>(null)

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            
            if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
                event.preventDefault()
                searchInputRef.current?.focus()
                console.log('🔍 Search focused via shortcut')
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])
    
    const filtered = useMemo(
        () =>
            conversations.filter(
                ({otherUser, lastMessage}) =>
                    otherUser.fullName.includes(query) ||
                    otherUser.username.toLowerCase().includes(query.toLowerCase()) ||
                    lastMessage.includes(query),
            ),
        [conversations, query],
    )

    return (
        <aside className={`conversation-panel ${conversationId ? 'mobile-hidden' : ''}`}>
            <div className="conversation-topbar">
                <Logo/>
                <ThemeToggle/>
            </div>
            <div className="conversation-heading">
                <div>
                    <p className="eyebrow">پیام‌های شما</p>
                    <h1>گفت‌وگوها</h1>
                </div>
                <span className="count-pill">{new Intl.NumberFormat('fa-IR').format(conversations.length)}</span>
            </div>
            <label className="search-box">
                <Search size={19}/>
                <input ref={searchInputRef} value={query} onChange={(event) => setQuery(event.target.value)}
                       placeholder="جست‌وجوی گفتگو..."/>
                <kbd>Ctrl + K</kbd>
            </label>
            <div className="conversation-items" role="list">
                {filtered.map((conversation) => {
                    const active = conversation.id === conversationId
                    return (
                        <Link
                            to={`/chat/${conversation.id}`}
                            className={`conversation-item ${active ? 'active' : ''}`}
                            key={conversation.id}
                        >
                            <Avatar name={conversation.otherUser.fullName} status={conversation.otherUser.status}/>
                            <span className="conversation-copy">
                <span className="conversation-name">
                  <strong>{conversation.otherUser.fullName}</strong>
                  <time>{formatTime(conversation.lastMessageTime)}</time>
                </span>
                <span className="conversation-preview">
                  <span>
                    {conversation.unreadCount === 0 && <CheckCheck size={15}/>}
                      {conversation.lastMessage}
                  </span>
                  <i className="conversation-meta">
                    {conversation.pinned && <Pin size={14}/>}
                      {conversation.muted && <BellOff size={14}/>}
                      {conversation.unreadCount > 0 && (
                          <b>{new Intl.NumberFormat('fa-IR').format(conversation.unreadCount)}</b>
                      )}
                  </i>
                </span>
              </span>
                        </Link>
                    )
                })}
                {filtered.length === 0 && (
                    <div className="mini-empty">
                        <Search size={28}/>
                        <strong>نتیجه‌ای پیدا نشد</strong>
                        <span>عبارت دیگری را امتحان کنید.</span>
                    </div>
                )}
            </div>
            <Link to="/contacts" className="new-chat-button">
                <span>+</span>
                گفت‌وگوی جدید
            </Link>
        </aside>
    )
}
