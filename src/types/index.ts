export type UserStatus = 'online' | 'away' | 'offline' | 'invisible'

export type User = {
  id: string
  fullName: string
  username: string
  email: string
  phoneNumber?: string
  bio?: string
  avatarUrl?: string
  status: UserStatus
}

export type MessageStatus = 'pending' | 'sent' | 'delivered' | 'seen' | 'failed'

export type Message = {
  id: string
  conversationId: string
  senderId: string
  receiverId: string
  content: string
  status: MessageStatus
  createdAt: string
}

export type Conversation = {
  id: string
  otherUser: User
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
  messages: Message[]
  pinned?: boolean
  muted?: boolean
}
