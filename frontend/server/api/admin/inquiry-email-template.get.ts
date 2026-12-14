import { defineEventHandler, setHeader } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { readInquiryEmailTemplate } from '../../utils/inquiryEmailTemplate'

export default defineEventHandler(event => {
  requireAdminUser(event)
  setHeader(event, 'Cache-Control', 'no-store')
  return readInquiryEmailTemplate()
})
