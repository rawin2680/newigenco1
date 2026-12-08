// Draft English / Chinese text for the products and news that already exist.
// Fills the `translations` column only where a field is still empty, so it never
// overwrites text an admin typed. Safe to run more than once.
//
//   cd frontend
//   DATABASE_URL=postgres://user:pass@host:5432/db node scripts/seed-translations.mjs
//
// The Chinese text is a draft: have a native reader check it before going live.

import pg from 'pg'

const products = {
  'regist-ai': {
    en: {
      name: 'Regist.ai (Smart Registration Management)',
      shortDesc: 'Smart registration and queue management for seminars, training, hospitals and restaurants, both online and offline.',
      features: ['Pre-registration via web / LINE', 'QR code check-in on site', 'i-Queue automatic queue management']
    },
    zh: {
      name: 'Regist.ai（智能报名管理系统）',
      shortDesc: '智能报名与排队管理系统，适用于研讨会、培训、医院和餐厅，支持线上 / 线下。',
      features: ['通过网页 / LINE 提前报名', '现场扫描二维码签到', 'i-Queue 自动排队管理']
    }
  },
  'hr-ai': {
    en: {
      name: 'HR.ai (Smart Human Resource Management)',
      shortDesc: 'Smart HR management covering HRM, HRD and OD. Winner of The Winner OIIO 2019 award.',
      features: ['Web-based HRIS / HRMS', 'Single sign-on (AD) support', 'Performance review and staff development']
    },
    zh: {
      name: 'HR.ai（智能人力资源管理系统）',
      shortDesc: '智能人力资源管理系统，覆盖 HRM、HRD 与 OD，荣获 The Winner OIIO 2019 大奖。',
      features: ['基于网页的 HRIS / HRMS', '支持单点登录 (AD)', '绩效考核与人才发展']
    }
  },
  igenq: {
    en: {
      name: 'iGenQ (Smart Queue Management)',
      shortDesc: 'New Normal queue management with LINE alerts, so nobody has to wait in line. Certified by Chanthaburi Provincial Hall. 100% Thai software.',
      features: ['Scan a QR code to get a queue ticket, no app needed', 'LINE alert when it is your turn', 'Voice calls via Bluetooth / Android TV']
    },
    zh: {
      name: 'iGenQ（智能排队管理系统）',
      shortDesc: '新常态排队管理系统，通过 LINE 提醒，无需排队等候。获尖竹汶府政府业绩证明，100% 泰国自主研发软件。',
      features: ['扫码即可取号，无需下载 App', '轮到时通过 LINE 提醒', '通过蓝牙 / Android TV 语音叫号']
    }
  },
  'i-finsoft': {
    en: {
      name: 'i-FINSOFT – ERP',
      shortDesc: 'Enterprise resource planning covering budget, accounting, procurement, personnel and payroll.',
      features: ['Performance-based budgeting', 'Financial and cost accounting', 'Procurement and asset register', 'Personnel and payroll']
    },
    zh: {
      name: 'i-FINSOFT – ERP',
      shortDesc: '企业资源计划系统，涵盖预算、会计、采购物资、人事与薪资。',
      features: ['绩效导向预算管理', '财务会计与成本会计', '采购物资与固定资产登记', '人事与薪资管理']
    }
  },
  'i-smartsoft': {
    en: {
      name: 'i-SmartSoft',
      shortDesc: 'Electronic office management system (e-Office).',
      features: ['Electronic correspondence and documents', 'Meetings and room booking', 'Leave requests and office work online']
    },
    zh: {
      name: 'i-SmartSoft',
      shortDesc: '电子办公管理系统 (e-Office)。',
      features: ['电子公文与文档管理', '会议与会议室预订', '在线请假与办公事务']
    }
  },
  'i-smartflow': {
    en: {
      name: 'i-SmartFlow',
      shortDesc: 'A tool to design processes and set up workflows.',
      features: ['Drag & drop workflow designer', 'Templates and eForms', 'Dashboard and notifications']
    },
    zh: {
      name: 'i-SmartFlow',
      shortDesc: '用于设计业务流程和定义工作流 (Workflow) 的工具。',
      features: ['拖拽式工作流设计', '模板与电子表单 (eForm)', '仪表盘与通知提醒']
    }
  },
  ipos: {
    en: {
      name: 'iPOS (Point of Sale & Store Management)',
      shortDesc: 'A system for retail businesses: in-store sales, automatic stock deduction and sales reports from anywhere.',
      fullDetails: 'A system for retail businesses: in-store sales, automatic stock deduction and sales reports from anywhere.',
      features: ['In-store sales', 'Automatic stock deduction', 'Sales and branch reports']
    },
    zh: {
      name: 'iPOS（销售终端与门店管理系统）',
      shortDesc: '面向零售业的系统，支持门店销售、自动扣减库存，随时随地查看销售额。',
      fullDetails: '面向零售业的系统，支持门店销售、自动扣减库存，随时随地查看销售额。',
      features: ['门店收银销售', '自动扣减库存', '销售与分店报表']
    }
  },
  'i-realestate': {
    en: {
      name: 'i-RealEstate (Real Estate Business Management)',
      shortDesc: 'Manage sales, bookings and project data for condominiums, housing estates and commercial buildings.',
      features: ['Project plan and available units', 'Online booking and contract management', 'Down payment installments and customer tracking']
    },
    zh: {
      name: 'i-RealEstate（房地产业务管理系统）',
      shortDesc: '管理公寓、住宅小区及商业楼项目的销售、预订与项目数据。',
      features: ['展示项目平面图与可售单元', '在线预订与合同管理', '跟踪首付分期与客户']
    }
  },
  'imme-application': {
    en: {
      name: 'iMme Application (Wedding Planner)',
      shortDesc: 'iMme (i Merry, Merry me) helps you plan your wedding, manage guests, and keep photos and wishes in one place.',
      fullDetails: 'What is iMme Application?\n\niMme helps couples prepare their wedding: finding a venue, sending invitations, estimating guests and companions, planning the seating and sending schedule reminders.\n\nThe couple and their guests can record stories, photos, the atmosphere and wishes from the preparation days to the wedding day, to look back on these special moments again.',
      features: [
        'Keep the couple\'s memories, with guests sharing photos and wishes',
        'Find wedding venues by location and a radius in kilometers',
        'Send invitations with date, venue and event details',
        'Collect RSVPs and number of companions to estimate guests and plan tables',
        'Schedule reminders for the couple and guests',
        'Guests can upload photos, like and comment, and photos can be shown on a projector via the website',
        'Use likes for activities at the event, such as a prize for the most popular photo',
        'Memory reminders for the couple and guests'
      ]
    },
    zh: {
      name: 'iMme Application（婚礼记录）',
      shortDesc: 'iMme（i Merry, Merry me）帮助您筹备婚礼、管理宾客，并将照片与祝福集中保存。',
      fullDetails: '什么是 iMme Application？\n\niMme 帮助新人筹备婚礼：从寻找场地、发送请柬、估算宾客及随行人数、安排座位，到日程提醒。\n\n新人和宾客可以共同记录从筹备到婚礼当天的故事、照片、氛围与祝福，日后随时回顾这些重要时刻。',
      features: [
        '保存新人的珍贵回忆，邀请宾客共同记录照片与祝福',
        '按位置及指定公里半径搜索婚礼场地',
        '发送包含日期、地点及活动详情的请柬',
        '收集回复及随行人数，估算宾客数量并安排座位',
        '为新人和宾客发送日程提醒',
        '宾客可上传照片、点赞和评论，并可通过网站在投影仪上展示照片',
        '利用点赞数开展现场活动，例如为人气照片颁奖',
        '为新人和宾客推送回忆提醒'
      ]
    }
  },
  'outsource-service': {
    en: {
      name: 'OutSource Service (IT Team Outsourcing)',
      shortDesc: 'We provide and manage IT specialists who work with your organization, on-site or as a remote dedicated team.',
      features: ['Professional programmers / developers', 'System analysts & QA engineers', 'Flexible to your project timeline']
    },
    zh: {
      name: 'OutSource Service（IT 团队外包服务）',
      shortDesc: '派遣并管理 IT 专家团队与贵单位协同工作，支持驻场 (On-Site) 或远程专属团队 (Remote Dedicated Team)。',
      features: ['专业程序员 / 开发工程师', '系统分析师与 QA 工程师', '按项目周期灵活配置']
    }
  },
  'software-ondemand': {
    en: {
      name: 'Software OnDemand (Custom Software Development)',
      shortDesc: 'Design and development of software built for your organization\'s needs: applications and systems for web, mobile and cloud.',
      features: ['System analysis and design by a professional team', 'ISO/IEC 29110 software engineering standard', 'Connects to your organization\'s APIs']
    },
    zh: {
      name: 'Software OnDemand（定制软件开发服务）',
      shortDesc: '根据企业的特定需求设计和开发软件，提供网页、移动端和云端的应用与业务系统。',
      features: ['专业团队进行系统分析与设计', '遵循 ISO/IEC 29110 软件工程标准', '支持对接企业 API']
    }
  }
}

// News rows are matched by their Thai title (ids differ between databases)
const news = {
  'I-SERFF Training Day สำหรับตัวแทนบริษัทประกันภัย': {
    en: {
      title: 'I-SERFF Training Day for insurance company representatives',
      excerpt: 'Photos from the training course for insurance company representatives on using the I-SERFF system to file policy forms and wording electronically.'
    },
    zh: {
      title: '面向保险公司代表的 I-SERFF 培训日',
      excerpt: '为保险公司代表举办的培训活动照片，内容为使用 I-SERFF 系统以电子方式提交保单条款与表格。'
    }
  },
  'IGENCO ครบรอบ 8 ปี กิจกรรม CSR เพื่อสังคม': {
    en: {
      title: 'IGENCO 8th anniversary CSR activity',
      excerpt: 'IGENCO executives and staff donated money and essential supplies to the children at the Pak Kret Babies\' Home.'
    },
    zh: {
      title: 'IGENCO 成立 8 周年社会公益 (CSR) 活动',
      excerpt: 'IGENCO 有限公司管理层与员工共同为北革婴儿福利院的孩子们捐赠善款和生活必需品。'
    }
  },
  'IGENCO ผ่านการรับรองมาตรฐาน ISO/IEC 29110': {
    en: {
      title: 'IGENCO certified to ISO/IEC 29110',
      excerpt: 'IGENCO Co., Ltd. has been certified to ISO/IEC 29110 for effective software project management and system development.'
    },
    zh: {
      title: 'IGENCO 通过 ISO/IEC 29110 标准认证',
      excerpt: 'IGENCO 有限公司通过 ISO/IEC 29110 标准认证，在软件项目管理与系统开发方面高效规范。'
    }
  },
  'การประชุมชี้แจงการใช้งานระบบรับและจัดเก็บข้อมูลอิเล็กทรอนิกส์ระหว่างสถาบันคุ้มครองเงินฝากและสถาบันการเงิน (EFMS)': {
    en: {
      title: 'Briefing on the electronic data filing system between the Deposit Protection Agency and financial institutions (EFMS)',
      excerpt: 'The DPA held a readiness meeting for the EFMS system for submitting financial reports electronically. IGENCO Co., Ltd. developed the system to make filing easier, faster and cheaper.'
    },
    zh: {
      title: '存款保护机构与金融机构电子数据报送系统 (EFMS) 使用说明会',
      excerpt: '泰国存款保护机构 (DPA) 召开 EFMS 系统上线准备会议，该系统用于以电子方式报送财务报告。系统由 IGENCO 有限公司开发，更便捷、更快速并降低成本。'
    }
  },
  'ระบบบริหารสำนักงานอิเล็กทรอนิกส์ Office Automation Systems (e-Office)': {
    en: {
      title: 'Office Automation Systems (e-Office)',
      excerpt: 'i-SmartSoft is an office automation system (e-Office) that handles documents and office work end to end. It supports Thai and English and runs as a web application to raise efficiency and cut paperwork.'
    },
    zh: {
      title: '电子办公管理系统 Office Automation Systems (e-Office)',
      excerpt: 'i-SmartSoft 是一套办公自动化系统 (e-Office)，可一站式管理文档与办公事务，支持泰文和英文，通过网页应用使用，提升效率并减少纸质工作。'
    }
  }
}

// Fill only empty fields: existing admin text wins
const mergeMissing = (current, draft) => {
  const out = current && typeof current === 'object' ? JSON.parse(JSON.stringify(current)) : {}
  let changed = false
  for (const [lang, fields] of Object.entries(draft)) {
    out[lang] = out[lang] && typeof out[lang] === 'object' ? out[lang] : {}
    for (const [field, value] of Object.entries(fields)) {
      const existing = out[lang][field]
      const empty = existing == null || (typeof existing === 'string' && !existing.trim()) || (Array.isArray(existing) && existing.length === 0)
      if (empty) {
        out[lang][field] = value
        changed = true
      }
    }
  }
  return { out, changed }
}

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('Set DATABASE_URL first')
  process.exit(1)
}
const local = /@(localhost|127\.0\.0\.1|postgres):/.test(connectionString) || connectionString.includes('sslmode=disable')
const client = new pg.Client({ connectionString, ...(local ? {} : { ssl: { rejectUnauthorized: false } }) })
await client.connect()
await client.query('ALTER TABLE cms_products ADD COLUMN IF NOT EXISTS translations JSONB')
await client.query('ALTER TABLE cms_news_articles ADD COLUMN IF NOT EXISTS translations JSONB')

let updated = 0
for (const [slug, draft] of Object.entries(products)) {
  const { rows } = await client.query('SELECT id, translations FROM cms_products WHERE slug = $1', [slug])
  for (const row of rows) {
    const { out, changed } = mergeMissing(row.translations, draft)
    if (changed) {
      await client.query('UPDATE cms_products SET translations = $1::jsonb WHERE id = $2', [JSON.stringify(out), row.id])
      updated++
      console.log(`product ${slug}: filled`)
    }
  }
}
for (const [title, draft] of Object.entries(news)) {
  // LIKE so a title with a small edit at the end (e.g. a test suffix) still matches
  const { rows } = await client.query('SELECT id, title, translations FROM cms_news_articles WHERE title LIKE $1', [`${title}%`])
  for (const row of rows) {
    const { out, changed } = mergeMissing(row.translations, draft)
    if (changed) {
      await client.query('UPDATE cms_news_articles SET translations = $1::jsonb WHERE id = $2', [JSON.stringify(out), row.id])
      updated++
      console.log(`news "${row.title}": filled`)
    }
  }
}
await client.end()
console.log(`Done. ${updated} row(s) updated.`)
