import { apiFetch } from './client'

export interface SupportTicket {
  id: string
  userId: string
  subject: string
  status: string
  priority: string
  messages: Array<{
    id: string
    authorId: string
    authorName: string
    body: string
    isStaff: boolean
    createdAt: string
  }>
  createdAt: string
  updatedAt: string
}

export const supportApi = {
  async list(): Promise<SupportTicket[]> {
    const data = await apiFetch<{ items: SupportTicket[] }>('/support')
    return data.items
  },

  async get(id: string): Promise<SupportTicket> {
    const data = await apiFetch<{ ticket: SupportTicket }>(`/support/${id}`)
    return data.ticket
  },

  async create(input: {
    subject: string
    body: string
    priority?: string
  }): Promise<SupportTicket> {
    const data = await apiFetch<{ ticket: SupportTicket }>('/support', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return data.ticket
  },

  async reply(id: string, body: string): Promise<SupportTicket> {
    const data = await apiFetch<{ ticket: SupportTicket }>(
      `/support/${id}/reply`,
      {
        method: 'POST',
        body: JSON.stringify({ body }),
      },
    )
    return data.ticket
  },
}
