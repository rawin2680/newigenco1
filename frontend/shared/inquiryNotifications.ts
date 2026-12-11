export type InquiryNotification = {
  documentId: string
  name: string
  createdAt: string | null
}

export type InquiryNotifications = {
  unread: number
  items: InquiryNotification[]
}
