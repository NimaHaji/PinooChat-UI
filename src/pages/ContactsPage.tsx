import { MessageCircle, Search, UserPlus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '../components/ui/Avatar'
import { isDemoMode } from '../config/runtime'
import { demoContacts } from '../data/demo'
import { useAppStore } from '../store/appStore'

export function ContactsPage() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const conversations = useAppStore((state) => state.conversations)
  const availableContacts = useMemo(
    () => isDemoMode ? demoContacts : conversations.map((conversation) => conversation.otherUser),
    [conversations],
  )
  const contacts = useMemo(
    () => availableContacts.filter((contact) => contact.fullName.includes(query) || contact.username.includes(query)),
    [availableContacts, query],
  )

  const openChat = (userId: string) => {
    const conversation = conversations.find((item) => item.otherUser.id === userId)
    navigate(conversation ? `/chat/${conversation.id}` : '/chat')
  }

  return (
    <div className="content-page">
      <header className="page-heading">
        <div><p className="eyebrow">شبکه شما</p><h1>مخاطبین</h1><p>دوستانتان را پیدا کنید و یک گفت‌وگوی تازه بسازید.</p></div>
        <button className="secondary-button"><UserPlus size={18} /> دعوت از دوستان</button>
      </header>
      <label className="search-box wide">
        <Search size={19} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجو با نام یا نام کاربری..." />
      </label>
      <section className="contact-grid">
        {contacts.map((contact) => (
          <article className="contact-card" key={contact.id}>
            <Avatar name={contact.fullName} status={contact.status} size="lg" />
            <div><h2>{contact.fullName}</h2><p dir="ltr">@{contact.username}</p></div>
            <span className={`contact-status ${contact.status}`}>{contact.status === 'online' ? 'آنلاین' : contact.status === 'away' ? 'کمی دور' : 'آفلاین'}</span>
            <button className="secondary-button" onClick={() => openChat(contact.id)}><MessageCircle size={18} /> پیام</button>
          </article>
        ))}
      </section>
    </div>
  )
}
