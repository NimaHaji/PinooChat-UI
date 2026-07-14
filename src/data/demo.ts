import type { Conversation, User } from '../types'

export const currentUser: User = {
  id: 'me',
  fullName: 'کاربر دمو',
  username: 'demo',
  email: 'demo@pinoochat.example',
  phoneNumber: '۰۹۰۰ ۰۰۰ ۰۰۰۰',
  bio: 'این پروفایل فقط برای نمایش نسخه دمو ساخته شده است.',
  status: 'online',
}

const users: User[] = [
  { id: 'sara', fullName: 'سارا احمدی', username: 'sara.a', email: 'sara@example.com', status: 'online' },
  { id: 'navid', fullName: 'نوید رضایی', username: 'navid.r', email: 'navid@example.com', status: 'away' },
  { id: 'team', fullName: 'تیم طراحی پینو', username: 'pinoo.design', email: 'design@pinoo.chat', status: 'online' },
  { id: 'leila', fullName: 'لیلا کریمی', username: 'leila.k', email: 'leila@example.com', status: 'offline' },
  { id: 'amir', fullName: 'امیر حسینی', username: 'amir.h', email: 'amir@example.com', status: 'offline' },
]

const iso = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString()

export const demoConversations: Conversation[] = [
  {
    id: 'sara-chat',
    otherUser: users[0],
    lastMessage: 'عالیه، پس فردا می‌بینمت 👌',
    lastMessageTime: iso(0.1),
    unreadCount: 2,
    pinned: true,
    messages: [
      { id: 'm1', conversationId: 'sara-chat', senderId: 'sara', receiverId: 'me', content: 'سلام آرین! حالت چطوره؟', status: 'seen', createdAt: iso(4) },
      { id: 'm2', conversationId: 'sara-chat', senderId: 'me', receiverId: 'sara', content: 'سلام سارا، مرسی. خیلی خوبم! تو چطوری؟', status: 'seen', createdAt: iso(3.8) },
      { id: 'm3', conversationId: 'sara-chat', senderId: 'sara', receiverId: 'me', content: 'منم خوبم. طرح جدید صفحه چت رو دیدم، خیلی تمیز شده.', status: 'seen', createdAt: iso(3.5) },
      { id: 'm4', conversationId: 'sara-chat', senderId: 'me', receiverId: 'sara', content: 'خوشحالم که دوستش داشتی! فردا برای جزئیات آخر یه جلسه کوتاه داشته باشیم؟', status: 'seen', createdAt: iso(0.3) },
      { id: 'm5', conversationId: 'sara-chat', senderId: 'sara', receiverId: 'me', content: 'عالیه، پس فردا می‌بینمت 👌', status: 'delivered', createdAt: iso(0.1) },
    ],
  },
  {
    id: 'navid-chat',
    otherUser: users[1],
    lastMessage: 'فایل‌ها رو برات فرستادم',
    lastMessageTime: iso(2),
    unreadCount: 0,
    messages: [
      { id: 'n1', conversationId: 'navid-chat', senderId: 'navid', receiverId: 'me', content: 'فایل‌ها رو برات فرستادم', status: 'seen', createdAt: iso(2) },
    ],
  },
  {
    id: 'team-chat',
    otherUser: users[2],
    lastMessage: 'مینا: نسخه نهایی آماده‌ست',
    lastMessageTime: iso(5),
    unreadCount: 5,
    muted: true,
    messages: [
      { id: 't1', conversationId: 'team-chat', senderId: 'team', receiverId: 'me', content: 'نسخه نهایی آماده‌ست، لطفاً بازبینی کنید.', status: 'delivered', createdAt: iso(5) },
    ],
  },
  {
    id: 'leila-chat',
    otherUser: users[3],
    lastMessage: 'ممنون از کمکت 🌱',
    lastMessageTime: iso(25),
    unreadCount: 0,
    messages: [
      { id: 'l1', conversationId: 'leila-chat', senderId: 'leila', receiverId: 'me', content: 'ممنون از کمکت 🌱', status: 'seen', createdAt: iso(25) },
    ],
  },
  {
    id: 'amir-chat',
    otherUser: users[4],
    lastMessage: 'باشه، هماهنگ می‌کنیم',
    lastMessageTime: iso(52),
    unreadCount: 0,
    messages: [
      { id: 'a1', conversationId: 'amir-chat', senderId: 'amir', receiverId: 'me', content: 'باشه، هماهنگ می‌کنیم', status: 'seen', createdAt: iso(52) },
    ],
  },
]

export const demoContacts = users
