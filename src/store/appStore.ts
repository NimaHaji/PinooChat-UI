// store/appStore.ts
import {create} from 'zustand'
import {isDemoMode} from '../config/runtime'
import {currentUser, demoConversations} from '../data/demo'
import {chatService} from '../services/chat.service'
import {authService, type RegisterPayload} from '../services/auth.service'
import {signalRService} from "../services/siganlr.services";
import type {Conversation, Message, User} from '../types'
import {Await} from "react-router-dom";

type Theme = 'light' | 'dark'

type AppState = {
    isAuthenticated: boolean
    isLoading: boolean
    error: string | null
    user: User | null
    conversations: Conversation[]
    theme: Theme

    login: (identifier: string, password: string) => Promise<void>
    register: (data: RegisterPayload) => Promise<void>
    logout: () => Promise<void>
    loadProfile: () => Promise<void>
    loadConversations: () => Promise<void>
    loadMessages: (conversationId: string) => Promise<void>
    checkAuth: () => Promise<void>
    connectSignalR: () => Promise<void>  
    disconnectSignalR: () => void        
    isSignalRConnected: boolean

    setTheme: (theme: Theme) => void
    updateUser: (updates: Partial<User>) => void
    sendMessage: (conversationId: string, content: string) => void
    retryMessage: (conversationId: string, messageId: string) => void
    clearError: () => void
}

const initialTheme = (): Theme =>
    localStorage.getItem('pinoochat-theme') === 'dark' ? 'dark' : 'light'

const createDemoConversations = () => structuredClone(demoConversations)

export const useAppStore = create<AppState>((set, get) => ({
    isAuthenticated: false,
    isLoading: false,
    error: null,
    user: null,
    conversations: [],
    theme: initialTheme(),
    isSignalRConnected: false,

    connectSignalR: async () => {
        const user = get().user
        if (!user?.id) {
            return
        }
        
        await signalRService.connect(user.id, (message) => {
            set((state) => ({
                conversations: state.conversations.map((conv) => {
                    if (conv.id === message.conversationId) {
                        const newMessage = {
                            id: message.id || crypto.randomUUID(),
                            conversationId: message.conversationId,
                            senderId: message.senderId,
                            receiverId: message.receiverId || user.id,
                            content: message.content,
                            createdAt: message.timeStamp || new Date().toISOString(),
                            status: message.status || 'sent',
                        }
                        return {
                            ...conv,
                            lastMessage: message.content,
                            lastMessageTime: message.timeStamp || new Date().toISOString(),
                            messages: [...conv.messages, newMessage],
                        }
                    }
                    return conv
                }),
            }))
        })
        set({ isSignalRConnected: true })
    },

    disconnectSignalR: () => {
        signalRService.disconnect()
        set({ isSignalRConnected: false })
    },
    
    sendMessage: async (conversationId: string, content: string) => {
        const user = get().user
        const conversation = get().conversations.find(c => c.id === conversationId)

        if (!user || !conversation) {
            return
        }

        const createdAt = new Date().toISOString()
        const tempId = crypto.randomUUID()
        
        const tempMessage: Message = {
            id: tempId,
            conversationId,
            senderId: user.id,
            receiverId: conversation.otherUser.id,
            content,
            createdAt,
            status: 'pending',
        }

        set((state) => ({
            conversations: state.conversations.map((conv) =>
                conv.id === conversationId
                    ? {
                        ...conv,
                        lastMessage: content,
                        lastMessageTime: createdAt,
                        messages: [...conv.messages, tempMessage],
                    }
                    : conv
            ),
        }))
        
        if (!get().isSignalRConnected) {
            set((state) => ({
                conversations: state.conversations.map((conv) =>
                    conv.id === conversationId
                        ? {
                            ...conv,
                            messages: conv.messages.map((msg) =>
                                msg.id === tempId
                                    ? { ...msg, status: 'failed' }
                                    : msg
                            ),
                        }
                        : conv
                ),
            }))
            return
        }
        
        try {
            const sent = await signalRService.sendPrivateMessage(
                conversation.otherUser.id,
                content
            )

            if (sent) {
                set((state) => ({
                    conversations: state.conversations.map((conv) =>
                        conv.id === conversationId
                            ? {
                                ...conv,
                                messages: conv.messages.map((msg) =>
                                    msg.id === tempId
                                        ? { ...msg, status: 'sent' }
                                        : msg
                                ),
                            }
                            : conv
                    ),
                }))
            } else {
                throw new Error('SignalR send failed')
            }
        } catch (error) {
            console.error('Send message failed:', error)
            set((state) => ({
                conversations: state.conversations.map((conv) =>
                    conv.id === conversationId
                        ? {
                            ...conv,
                            messages: conv.messages.map((msg) =>
                                msg.id === tempId
                                    ? { ...msg, status: 'failed' }
                                    : msg
                            ),
                        }
                        : conv
                ),
            }))
        }
    },

    checkAuth: async () => {
        set({ isLoading: true })

        if (isDemoMode) {
            set({
                isAuthenticated: true,
                user: { ...currentUser },
                conversations: createDemoConversations(),
                isLoading: false,
            })
            return
        }

        const token = sessionStorage.getItem('pinoochat-access-token')

        if (!token) {
            set({
                isAuthenticated: false,
                user: null,
                isLoading: false,
            })
            return
        }

        try {
            const response = await authService.profile()
            let user = response.data
            if (user && user.data && !user.id) {
                user = user.data
            }

            if (user && user.id) {
                set({
                    user: user,
                    isAuthenticated: true,
                    isLoading: false,
                })
                await get().loadConversations()
                await get().connectSignalR()
            } else {
                sessionStorage.removeItem('pinoochat-access-token')
                set({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                })
            }
        } catch (error) {
            sessionStorage.removeItem('pinoochat-access-token')
            set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            })
        }
    },


    login: async (identifier: string, password: string) => {
        set({ isLoading: true, error: null })

        if (isDemoMode) {
            set({
                user: { ...currentUser },
                conversations: createDemoConversations(),
                isAuthenticated: true,
                isLoading: false,
            })
            return
        }

        try {
            const data = await authService.login({ identifier, password })
            const token = data.accesstoken ?? data.accessToken ?? data.token
            if (token) {
                sessionStorage.setItem('pinoochat-access-token', token)
            }

            const profileResponse = await authService.profile()
            let user = profileResponse.data
            if (user && user.data && !user.id) {
                user = user.data
            }

            set({
                user: user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            })

            await get().loadConversations()
            await get().connectSignalR()

        } catch (error: any) {
            let errorMessage = 'خطا در ورود به سیستم'
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message
            } else if (error.response?.data?.errors) {
                errorMessage = Object.values(error.response.data.errors).flat().join(', ')
            } else if (error.message) {
                errorMessage = error.message
            }

            set({
                isLoading: false,
                error: errorMessage,
            })
            throw error
        }
    },

    register: async (data: RegisterPayload) => {
        set({isLoading: true, error: null})

        if (isDemoMode) {
            set({
                user: {
                    ...currentUser,
                    fullName: `${data.firstName} ${data.lastName ?? ''}`.trim(),
                    username: data.userName,
                    email: data.email,
                    phoneNumber: data.mobilePhone,
                },
                conversations: createDemoConversations(),
                isAuthenticated: true,
                isLoading: false,
            })
            return
        }

        try {
            const {data: response} = await authService.register(data)

            const token = response.accesstoken ?? response.accessToken ?? response.token
            if (token) {
                sessionStorage.setItem('pinoochat-access-token', token)
            }

            const user = response.user || response.data?.user || response

            set({
                user: user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            })

            await get().loadConversations()

        } catch (error: any) {
            let errorMessage = 'خطا در ثبت‌نام'
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message
            } else if (error.response?.data?.errors) {
                errorMessage = Object.values(error.response.data.errors).flat().join(', ')
            } else if (error.message) {
                errorMessage = error.message
            }

            set({
                isLoading: false,
                error: errorMessage,
            })
            throw error
        }
    },

    logout: async () => {
        set({ isLoading: true })

        if (isDemoMode) {
            set({
                user: { ...currentUser },
                isAuthenticated: true,
                isLoading: false,
                conversations: createDemoConversations(),
                error: null,
            })
            return
        }

        try {
            await authService.logout()
        } catch (error) {
            console.error('Logout error:', error)
        } finally {
            get().disconnectSignalR()

            sessionStorage.removeItem('pinoochat-access-token')
            localStorage.removeItem('pinoochat-session')
            set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
                conversations: [],
                error: null,
            })
        }
    },

    loadProfile: async () => {
        if (isDemoMode) {
            set({user: {...currentUser}, isAuthenticated: true})
            return
        }

        try {
            const response = await authService.profile()

            let user = response.data

            if (user && user.data && !user.id) {
                user = user.data
            }

            if (user && user.id) {
                set({
                    user: user,
                    isAuthenticated: true,
                })

            } else {
                set({
                    user: null,
                    isAuthenticated: false,
                })
            }
        } catch (error) {
            sessionStorage.removeItem('pinoochat-access-token')
            set({
                user: null,
                isAuthenticated: false,
            })
        }
    },

    loadConversations: async () => {
        if (isDemoMode) {
            set({conversations: createDemoConversations()})
            return
        }

        try {
            const response = await chatService.conversations()

            let rawData = []
            if (Array.isArray(response.data)) {
                rawData = response.data
            } else if (response.data?.data && Array.isArray(response.data.data)) {
                rawData = response.data.data
            } else if (response.data?.conversations && Array.isArray(response.data.conversations)) {
                rawData = response.data.conversations
            } else {
                rawData = response.data || []
            }

            if (!Array.isArray(rawData)) {
                rawData = []
            }

            const conversations: Conversation[] = rawData.map((item: any) => {
                return {
                    id: item.conversationId || item.id || '',
                    otherUser: {
                        id: item.otherUserId || 'unknown',
                        fullName: item.otherUserName || 'کاربر ناشناس',
                        username: item.otherUserName || 'unknown',
                        email: item.email || 'unknown',
                        status: 'offline',
                    },
                    lastMessage: item.lastMessage || '',
                    lastMessageTime: item.lastMessageTime || new Date().toISOString(),
                    unreadCount: item.unSeenCount || 0,
                    messages: [],
                    pinned: false,
                    muted: false
                }
            })


            if (!Array.isArray(rawData)) {
                rawData = []
            }

            set({conversations})

        } catch {
            set({conversations: []})
        }
    },

    loadMessages: async (conversationId: string) => {
        if (isDemoMode) return

        try {
            const response = await chatService.messages(conversationId)

            let messages = []
            if (Array.isArray(response.data)) {
                messages = response.data
            } else if (response.data?.data && Array.isArray(response.data.data)) {
                messages = response.data.data
            } else if (response.data?.messages && Array.isArray(response.data.messages)) {
                messages = response.data.messages
            } else {
                messages = response.data || []
            }

            if (!Array.isArray(messages)) {
                messages = []
            }

            const formattedMessages: Message[] = messages.map((msg: any) => ({
                id: msg.id || msg.messageId || crypto.randomUUID(),
                conversationId: conversationId,
                senderId: msg.senderId || msg.sender?.id || 'unknown',
                receiverId: msg.receiverId || msg.receiver?.id || 'unknown',
                content: msg.content || msg.text || '',
                createdAt: msg.createdAt || msg.created_at || new Date().toISOString(),
                status: msg.status || 'sent',
            }))

            set((state) => ({
                conversations: state.conversations.map((conv) =>
                    conv.id === conversationId
                        ? {...conv, messages: formattedMessages}
                        : conv
                )
            }))

        } catch {
        }
    },

    setTheme: (theme) => {
        localStorage.setItem('pinoochat-theme', theme)
        set({theme})
    },

    updateUser: (updates) => {
        set((state) => ({
            user: state.user ? {...state.user, ...updates} : null,
        }))
    },
    retryMessage: (conversationId, messageId) =>
        set((state) => ({
            conversations: state.conversations.map((conversation) =>
                conversation.id === conversationId
                    ? {
                        ...conversation,
                        messages: conversation.messages.map((message) =>
                            message.id === messageId ? {...message, status: 'sent'} : message,
                        ),
                    }
                    : conversation,
            ),
        })),

    clearError: () => set({error: null}),
}))
