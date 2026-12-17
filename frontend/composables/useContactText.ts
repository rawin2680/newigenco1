import { useLocale } from './useLocale'
import { staticDeep } from '~/shared/staticTranslations'
import { defaultContactPage, type ContactPageContent } from '~/shared/contactPage'

const defaults = defaultContactPage()
const messages = {
  badge: ['Consultation & inquiries', '咨询与联系'],
  headingMain: ['Contact us or', '联系我们，'],
  headingHighlight: ['request a consultation', '预约咨询'],
  intro: ['Talk to us about enterprise IT, custom software, and digital solutions. Fill in the form below or contact us directly.', '欢迎咨询企业信息系统、定制软件和数字化解决方案。请填写下方表单或直接联系我们。'],
  channelsTitle: ['Contact channels', '联系方式'],
  phonesLabel: ['Office telephone numbers', '办公室电话'],
  emailsLabel: ['Email', '电子邮箱'],
  officeHoursTitle: ['Office hours:', '办公时间：'],
  officeHours: ['Monday to Friday, 8:30 am–5:30 pm, excluding public holidays.', '周一至周五 08:30–17:30，公共假日休息。'],
  locationTitle: ['Office location and map', '办公室位置与地图'],
  locationSubtitle: ['Chiu Kew Leng Building, 3rd floor, near Don Mueang Airport', '靠近廊曼机场，Chiu Kew Leng 大楼三层'],
  formTitle: ['Request a consultation', '申请咨询'],
  formSubtitle: ['Tell us what you need so our team can prepare and get back to you.', '请填写您的需求，以便我们的团队提前准备并与您联系。'],
  seoTitle: ['Contact and consultation | IGENCO', '联系与咨询 | IGENCO'],
  seoDescription: ['Contact IGENCO for advice on enterprise software and custom systems.', '联系 IGENCO，咨询企业软件与定制系统。']
} satisfies Partial<Record<keyof ContactPageContent, [string, string]>>

export const useContactText = () => {
  const { locale } = useLocale()
  return (content: ContactPageContent): ContactPageContent => {
    if (locale.value === 'th') return content
    const language = locale.value
    const languageIndex = locale.value === 'en' ? 0 : 1
    const localized = { ...content }
    for (const key of Object.keys(messages) as (keyof typeof messages)[]) {
      if (content[key] === defaults[key]) localized[key] = messages[key][languageIndex]
    }
    return staticDeep(localized, language)
  }
}
