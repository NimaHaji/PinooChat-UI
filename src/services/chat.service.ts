import {api} from './api'

export const chatService = {
    
    conversations: () => api.get('/Conversation/Conversations'),
    
    messages: (conversationId: string, page = 1) =>
        api.get(`/Conversation/${conversationId}/messages`, {params: {page, pageSize: 30}}),
}
