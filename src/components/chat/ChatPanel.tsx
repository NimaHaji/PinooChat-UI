import {ArrowRight, Check, CheckCheck, MoreHorizontal, Paperclip, Phone, Send, Smile, Video} from 'lucide-react'
import {useEffect, useRef, useState} from 'react'
import type {FormEvent} from 'react'
import {useNavigate, useParams} from 'react-router-dom'
import {useAppStore} from '../../store/appStore'
import type {MessageStatus} from '../../types'
import {Avatar} from '../ui/Avatar'

const messageStatusIcon = (status: MessageStatus) => {
    if (status === 'pending') return <span className="sending-dot"/>
    if (status === 'seen') return <CheckCheck size={15} className="seen-icon"/>
    if (status === 'sent' || status === 'delivered') return <CheckCheck size={15}/>
    return <Check size={15}/>
}

const formatMessageTime = (date: string) =>
    new Intl.DateTimeFormat('fa-IR', {hour: '2-digit', minute: '2-digit'}).format(new Date(date))

export function ChatPanel() {
    const {conversationId} = useParams()
    const navigate = useNavigate()
    const {conversations, user, sendMessage, retryMessage, loadMessages} = useAppStore()
    const [value, setValue] = useState('')
    const [loadingMessages, setLoadingMessages] = useState(false)
    const endRef = useRef<HTMLDivElement>(null)

    const conversation = conversations?.find((item) => item.id === conversationId)
    
    useEffect(() => {
        if (!conversationId || !conversation) return

        const load = async () => {
            if (!conversation.messages || conversation.messages.length === 0) {
                setLoadingMessages(true)
                try {
                    await loadMessages(conversationId)
                } catch (error) {
                    console.error('Failed to load messages:', error)
                } finally {
                    setLoadingMessages(false)
                }
            }
        }

        load()
    }, [conversationId, conversation?.messages?.length, loadMessages])
    
    useEffect(() => {
        if (conversation?.messages?.length) {
            endRef.current?.scrollIntoView({behavior: 'smooth'})
        }
    }, [conversation?.messages?.length])

    if (!conversation) {
        return (
            <section className="chat-empty">
                <div className="empty-illustration" aria-hidden="true">
                    <span className="bubble-one">سلام!</span>
                    <span className="bubble-two">👋</span>
                </div>
                <h2>یک گفت‌وگو را انتخاب کنید</h2>
                <p>پیام‌هایتان اینجا نمایش داده می‌شوند. از فهرست کناری یک نفر را انتخاب کنید.</p>
            </section>
        )
    }
    
    if (loadingMessages) {
        return (
            <section className="chat-panel">
                <div className="loading-messages">
                    <div className="spinner"/>
                    <p>در حال بارگذاری پیام‌ها...</p>
                </div>
            </section>
        )
    }

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault()
        const content = value.trim()
        if (!content) return
        sendMessage(conversation.id, content)
        setValue('')
    }

    return (
        <section className="chat-panel">
            <header className="chat-header">
                <button className="icon-button mobile-back" type="button" onClick={() => navigate('/chat')}
                        aria-label="بازگشت">
                    <ArrowRight size={20}/>
                </button>
                <Avatar name={conversation.otherUser.fullName} status={conversation.otherUser.status}/>
                <div className="chat-header-copy">
                    <strong>{conversation.otherUser.fullName}</strong>
                    <span className={conversation.otherUser.status === 'online' ? 'online-text' : ''}>
                        {conversation.otherUser.status === 'online' ? 'آنلاین' :
                            conversation.otherUser.status === 'away' ? 'کمی دور' :
                                'آخرین بازدید دیروز'}
                    </span>
                </div>
                <div className="chat-actions">
                    <button className="icon-button" aria-label="تماس صوتی"><Phone size={19}/></button>
                    <button className="icon-button" aria-label="تماس تصویری"><Video size={20}/></button>
                    <button className="icon-button" aria-label="گزینه‌های بیشتر"><MoreHorizontal size={21}/></button>
                </div>
            </header>

            <div className="message-list">
                <div className="message-wrapper">
                    <div className="date-divider"><span>امروز</span></div>
                    {conversation.messages.map((message) => {
                        const mine = message.senderId === user?.id
                        return (
                            <div className={`message-row ${mine ? 'mine' : ''}`} key={message.id}>
                                {!mine && <Avatar name={conversation.otherUser.fullName} size="sm"/>}
                                <div className={`message-bubble ${message.status === 'failed' ? 'failed' : ''}`}>
                                    <p>{message.content}</p>
                                    <span>
                                    <time>{formatMessageTime(message.createdAt)}</time>
                                        {mine && messageStatusIcon(message.status)}
                                </span>
                                    {message.status === 'failed' && (
                                        <button type="button" onClick={() => retryMessage(conversation.id, message.id)}>
                                            ارسال دوباره
                                        </button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                    {conversation.otherUser.status === 'online' && (
                        <div className="typing-row">
                            <Avatar name={conversation.otherUser.fullName} size="sm"/>
                            <div className="typing-bubble"><i/><i/><i/></div>
                        </div>
                    )}
                    <div ref={endRef}/>
                </div>
            </div>

            <form className="composer" onSubmit={handleSubmit}>
                <button className="icon-button" type="button" aria-label="افزودن فایل"><Paperclip size={20}/></button>
                <input
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    placeholder="پیامی بنویسید..."
                    aria-label="متن پیام"
                />
                <button className="icon-button" type="button" aria-label="شکلک"><Smile size={20}/></button>
                <button className="send-button" type="submit" disabled={!value.trim()} aria-label="ارسال پیام">
                    <Send size={19}/>
                </button>
            </form>
        </section>
    )
}