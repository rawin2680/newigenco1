import { useLocale } from './useLocale'
import { translatedContent } from '~/shared/contentTranslations'

type ProductCopy = { title: string; desc: string }

const copy: Record<string, { en: ProductCopy; zh: ProductCopy }> = {
  'regist-ai': {
    en: { title: 'Regist.ai · Registration and Queue Management', desc: 'Manage registrations and queues for events, training, hospitals, and restaurants.' },
    zh: { title: 'Regist.ai · 智能登记与排队管理', desc: '为活动、培训、医院和餐厅管理登记与排队流程。' }
  },
  'hr-ai': {
    en: { title: 'HR.ai · Human Resources Management', desc: 'Manage HR operations, employee development, and organizational development.' },
    zh: { title: 'HR.ai · 人力资源管理', desc: '支持人事管理、员工发展和组织发展。' }
  },
  igenq: {
    en: { title: 'iGenQ · Digital Queue Management', desc: 'Issue digital queue tickets and notify customers when it is their turn.' },
    zh: { title: 'iGenQ · 数字排队管理', desc: '发放电子排队号码，并在轮到客户时发送通知。' }
  },
  'i-finsoft': {
    en: { title: 'i-FINSOFT – ERP', desc: 'Manage budgets, accounting, inventory, personnel, and payroll.' },
    zh: { title: 'i-FINSOFT – ERP', desc: '管理预算、财务、库存、人事和薪资。' }
  },
  'i-smartsoft': {
    en: { title: 'i-SmartSoft', desc: 'Manage electronic office documents and correspondence.' },
    zh: { title: 'i-SmartSoft', desc: '管理电子办公文档与公文。' }
  },
  'i-smartflow': {
    en: { title: 'i-SmartFlow', desc: 'Design workflows and define how tasks move between teams.' },
    zh: { title: 'i-SmartFlow', desc: '设计工作流程，定义团队之间的任务流转规则。' }
  },
  'software-ondemand': {
    en: { title: 'Software OnDemand · Custom Development', desc: 'Build software tailored to your organization’s requirements.' },
    zh: { title: 'Software OnDemand · 定制软件开发', desc: '根据组织的实际需求开发定制软件。' }
  },
  'outsource-service': {
    en: { title: 'OutSource Service · IT Staffing', desc: 'Find IT specialists and software development teams for your projects.' },
    zh: { title: 'OutSource Service · IT 人才外包', desc: '为项目提供 IT 专业人员和软件开发团队。' }
  },
  'imme-application': {
    en: { title: 'iMme Application', desc: 'A mobile application for recording wedding events.' },
    zh: { title: 'iMme Application', desc: '用于记录婚礼活动的移动应用。' }
  },
  'i-realestate': {
    en: { title: 'i-RealEstate · Property Management', desc: 'Manage property development projects, reservations, and sales.' },
    zh: { title: 'i-RealEstate · 房地产管理', desc: '管理房地产开发项目、预订和销售。' }
  },
  ipos: {
    en: { title: 'iPOS · Point of Sale', desc: 'Manage in-store sales and retail operations.' },
    zh: { title: 'iPOS · 零售收银系统', desc: '管理门店销售与零售运营。' }
  }
}

export const useProductText = () => {
  const { locale } = useLocale()
  return (product: ProductCopy & { link?: string; translations?: unknown }) => {
    const language = locale.value
    if (Array.isArray(product.translations)) {
      return translatedContent({ title: product.title, desc: product.desc }, product.translations, language)
    }
    const slug = product.link?.match(/^\/products\/([^/?#]+)\/?$/)?.[1]
    return language !== 'th' && slug && Object.hasOwn(copy, slug) ? copy[slug][language] : product
  }
}
