import { useLocale } from './useLocale'
import { translatedContent } from '~/shared/contentTranslations'
import type { NewsItem } from './useNews'
import { parseNewsTimestamp } from '~/shared/newsDate'

const translations: Record<string, { en: [string, string]; zh: [string, string] }> = {
  'การประชุมชี้แจงการใช้งานระบบรับและจัดเก็บข้อมูลอิเล็กทรอนิกส์ระหว่างสถาบันคุ้มครองเงินฝากและสถาบันการเงิน (EFMS)': {
    en: ['EFMS briefing for the Deposit Protection Agency and financial institutions', 'The Deposit Protection Agency briefed institutions on EFMS, an electronic financial reporting system developed by IGENCO to streamline submissions and reduce costs.'],
    zh: ['存款保护机构与金融机构电子报送系统（EFMS）说明会', '存款保护机构召开 EFMS 使用说明会。该系统由 IGENCO 开发，用于简化电子财务报告的提交并降低成本。']
  },
  'ระบบบริหารสำนักงานอิเล็กทรอนิกส์ Office Automation Systems (e-Office)': {
    en: ['Office Automation Systems (e-Office)', 'i-SmartSoft is a web-based office automation system that manages documents and office workflows in Thai and English.'],
    zh: ['电子办公自动化系统（e-Office）', 'i-SmartSoft 是支持泰语和英语的网页办公自动化系统，用于管理文档和办公流程。']
  },
  'IGENCO ผ่านการรับรองมาตรฐาน ISO/IEC 29110': {
    en: ['IGENCO earns ISO/IEC 29110 certification', 'IGENCO earned certification for its software project management and development processes.'],
    zh: ['IGENCO 获得 ISO/IEC 29110 认证', 'IGENCO 的软件项目管理与开发流程通过了该标准认证。']
  },
  'IGENCO ครบรอบ 8 ปี กิจกรรม CSR เพื่อสังคม': {
    en: ['IGENCO marks its eighth anniversary with a community donation', 'IGENCO staff and executives donated funds and essential supplies to the Pak Kret Babies’ Home.'],
    zh: ['IGENCO 举办八周年公益捐赠活动', 'IGENCO 管理层与员工向巴革婴幼儿福利院捐赠资金和生活必需品。']
  },
  'I-SERFF Training Day สำหรับตัวแทนบริษัทประกันภัย555': {
    en: ['I-SERFF training day for insurance company representatives', 'Insurance company representatives learned to use I-SERFF to submit policy forms and wording electronically.'],
    zh: ['面向保险公司代表的 I-SERFF 培训日', '保险公司代表学习如何使用 I-SERFF 以电子方式提交保单表格与条款。']
  }
}

export const useNewsText = () => {
  const { locale } = useLocale()
  const { categoryText } = useSiteText()

  const newsText = (article: NewsItem) => {
    const language = locale.value
    if (language === 'th') return { ...article, category: categoryText(article.category) }

    const translation = !Array.isArray(article.translations) && Object.hasOwn(translations, article.title) ? translations[article.title][language] : undefined
    const localized = translatedContent(article, article.translations, language)
    const timestamp = parseNewsTimestamp(article)
    const minutes = article.readTime.match(/^(\d+)\s*นาที/)?.[1]
    return {
      ...localized,
      title: localized.title !== article.title ? localized.title : translation?.[0] ?? article.title,
      summary: localized.summary !== article.summary ? localized.summary : translation?.[1] ?? article.summary,
      category: categoryText(article.category),
      date: timestamp
        ? new Intl.DateTimeFormat(language === 'zh' ? 'zh-CN' : 'en-GB', {
            dateStyle: 'long', timeZone: 'UTC'
          }).format(timestamp)
        : article.date,
      readTime: minutes ? (language === 'zh' ? `${minutes} 分钟阅读` : `${minutes} min read`) : article.readTime
    }
  }

  return { newsText }
}
