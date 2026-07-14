import { HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr'
import type { Message } from '../types'

type MessageCallback = (message: Message) => void

class RealtimeService {
  private connection = new HubConnectionBuilder()
    .withUrl(import.meta.env.VITE_HUB_URL ?? '/chathub', {
      accessTokenFactory: () => sessionStorage.getItem('pinoochat-access-token') ?? '',
    })
    .withAutomaticReconnect()
    .build()

  async connect() {
    if (this.connection.state === HubConnectionState.Disconnected) {
      await this.connection.start()
    }
  }

  async disconnect() {
    if (this.connection.state !== HubConnectionState.Disconnected) {
      await this.connection.stop()
    }
  }

  onMessage(callback: MessageCallback) {
    this.connection.on('ReceiveMessage', callback)
    return () => this.connection.off('ReceiveMessage', callback)
  }

  onTyping(callback: (userId: string) => void) {
    this.connection.on('UserTyping', callback)
    return () => this.connection.off('UserTyping', callback)
  }

  sendTyping(conversationId: string) {
    return this.connection.invoke('SendTyping', conversationId)
  }

  sendMessage(receiverId: string, content: string) {
    return this.connection.invoke('SendPrivateMessage', receiverId, content)
  }

  markAsSeen(messageIds: string[]) {
    return this.connection.invoke('MarkMessagesAsSeen', messageIds)
  }
}

export const realtimeService = new RealtimeService()
