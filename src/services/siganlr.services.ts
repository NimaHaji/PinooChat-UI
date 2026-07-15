// services/signalr.service.ts

import * as signalR from '@microsoft/signalr'

class SignalRService {
    private connection: signalR.HubConnection | null = null
    private isConnected = false

    async connect(userId: string, onMessageReceived: (message: any) => void) {
        // ✅ اگر قبلاً وصل هست، وصل مجدد نکن
        if (this.isConnected && this.connection?.state === signalR.HubConnectionState.Connected) {
            console.log('✅ Already connected')
            return
        }

        const token = sessionStorage.getItem('pinoochat-access-token')

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl('http://localhost:5127/chathub', {
                accessTokenFactory: () => token || '',
                transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
            })
            .withAutomaticReconnect([0, 1000, 3000, 5000, 10000])
            .configureLogging(signalR.LogLevel.Information)
            .build()

        // دریافت پیام
        this.connection.on('ReceiveMessage', (message) => {
            console.log('📩 New message received:', message)
            onMessageReceived(message)
        })

        // مدیریت قطع اتصال
        this.connection.onclose((error) => {
            console.log('🔌 SignalR disconnected:', error)
            this.isConnected = false
        })

        // مدیریت reconnect
        this.connection.onreconnecting((error) => {
            console.log('🔄 SignalR reconnecting...', error)
            this.isConnected = false
        })

        this.connection.onreconnected((connectionId) => {
            console.log('✅ SignalR reconnected:', connectionId)
            this.isConnected = true
        })

        try {
            await this.connection.start()
            this.isConnected = true
            console.log('✅ SignalR connected successfully')

            // ثبت کاربر آنلاین
            // await this.connection.invoke('UserOnline', userId)

        } catch (error) {
            console.error('❌ SignalR connection failed:', error)
            this.isConnected = false
            throw error // ✅ خطا رو به بالا بفرست
        }
    }

    // ✅ ارسال پیام به روش صحیح
    async sendPrivateMessage(receiverId: string, content: string) {
        // ✅ چک کردن وضعیت واقعی
        if (!this.isConnected || !this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
            console.warn('⚠️ Not connected to SignalR')
            console.warn('  - isConnected:', this.isConnected)
            console.warn('  - connection state:', this.connection?.state)
            return false
        }

        try {
            await this.connection.invoke('SendPrivateMessage', receiverId, content)
            console.log(`📤 Message sent to ${receiverId}`)
            return true
        } catch (error) {
            console.error('❌ Failed to send message:', error)
            return false
        }
    }

    // ✅ ارسال به گروه (اگر نیازه)
    async sendGroupMessage(groupId: string, content: string) {
        if (!this.isConnected || !this.connection) return false

        try {
            await this.connection.invoke('SendGroupMessage', groupId, content)
            return true
        } catch (error) {
            console.error('❌ Failed to send group message:', error)
            return false
        }
    }

    // قطع اتصال
    disconnect() {
        if (this.connection) {
            this.connection.stop()
            this.isConnected = false
            this.connection = null
        }
    }

    getConnectionStatus() {
        return {
            isConnected: this.isConnected,
            state: this.connection?.state,
        }
    }
}

export const signalRService = new SignalRService()