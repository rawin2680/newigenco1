import type { NewsBlock } from './newsBlocks'
import { readContentTranslations, type ContentTranslation } from './contentTranslations'
import { mergeAboutHero, type AboutHeroFields } from './aboutHero'

export type CareersPageContent = AboutHeroFields & {
  blocks: NewsBlock[]
  translations: ContentTranslation[]
}

const defaultCareersHero: AboutHeroFields = {
  heroTitle: 'ร่วมงานกับเรา',
  heroAccent: 'บริษัท ไอเจนโก้ จำกัด (IGENCO)',
  heroLead: 'คลิกเลือกตำแหน่งงานที่สนใจเพื่อดูหน้าที่ความรับผิดชอบและคุณสมบัติ หรือส่ง Resume ทาง E-mail: siraprapa@igenco.co.th',
  heroStats: [
    { value: 'Small & Smart', label: 'วัฒนธรรมองค์กรคล่องตัว ทันสมัย' },
    { value: 'สวัสดิการครบ', label: 'ดูแลสุขภาพ โบนัส และวันหยุด' },
    { value: 'เติบโตไว', label: 'เรียนรู้เทคโนโลยีใหม่ร่วมกับทีมผู้เชี่ยวชาญ' },
    { value: '20+ ปี', label: 'ความมั่นคงขององค์กรเทคโนโลยีไทย' }
  ]
}

export function defaultCareersBlocks(): NewsBlock[] {
  const emptyExtras = { url: '', columns: ['หัวคอลัมน์'], rows: [['']] }
  return [
    {
      id: 'careers-intro-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'ร่วมงานกับ บริษัท ไอเจนโก้ จำกัด (IGENCO)',
        text: '',
        media: []
      }
    },
    {
      id: 'careers-intro-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'บริษัท ไอเจนโก้ จำกัด ต้องการผู้ร่วมงานที่มีความสามารถและชอบความท้าทายในการทำงานและแสวงหาความก้าวหน้าเพื่อร่วมพัฒนาและเจริญเติบโตไปพร้อมกับบริษัท โดยผู้มีความสนใจสมัครงาน สามารถติดต่อส่ง e-mail มาที่ [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th) โดยไม่จำเป็นต้องเสียค่าใช้จ่ายในการเดินทางมาที่บริษัท ตำแหน่งดังต่อไปนี้',
        media: []
      }
    },
    {
      id: 'careers-pm-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '1. Project Manager',
        text: '',
        media: []
      }
    },
    {
      id: 'careers-pm-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '**หน้าที่ความรับผิดชอบ**\n' +
          '1. รับผิดชอบต่อนโยบายของบริษัท ในการดำเนินการ Project management และ financial management\n' +
          '2. รับผิดชอบต่องานที่สัญญาไว้กับลูกค้า ซึ่งเกี่ยวข้องกับ คุณภาพงานตาม scope และ เวลาที่กำหนดการส่งมอบ\n' +
          '3. รับผิดชอบต่อการออกแบบ และ บริหารจัดการทีมงานในโครงการ ให้เกิดศักยภาพสูงสุด\n' +
          '4. บริหารจัดการโครงการโดยการใช้ข้อมูลต่างๆ มาประกอบการทำ Strategic Plan, Action Plan และ Implementation Plan\n' +
          '5. บริหารและกำหนดงบประมาณ อัตรากำลัง ให้สอดคล้องกันตามแผนการดำเนินงานของโครงการภายใต้งบประมาณและคุณภาพงานตาม Scope\n' +
          '6. ควบคุม ตรวจสอบ และติดตามการดำเนินงาน อย่างใกล้ชิดตามแผนการดำเนินงานของโครงการ\n' +
          '7. บริหารจัดการความเปลี่ยนแปลงด้านความต้องการ และสภาพแวดล้อมในการดำเนินงาน\n' +
          '8. ควบคุม ตรวจสอบ การดำเนินงานทุกขั้นตอนให้ได้สินค้าหรือบริการที่มีคุณภาพงานตาม scope และ เวลาที่กำหนดการส่งมอบ และลูกค้าได้รับความพึงพอใจ\n' +
          '9. แก้ไขปัญหา รวมทั้งข้อขัดแย้งต่าง ๆ ของทีมงานและลูกค้า\n' +
          '10. วิเคราะห์ความเสี่ยง พยากรณ์ความสำเร็จของงานด้วยการวิเคราะห์ข้อมูลที่เกิดขึ้นจริงเทียบกับแผน\n' +
          '11. นำเสนอ ประเมินผล และสรุปผลการดำเนินงานโครงการ พร้อมทั้งแนวทางในการปรับปรุงงานให้ดีขึ้น ฯลฯ\n\n' +
          '**คุณสมบัติของผู้สมัคร**\n' +
          '1. จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง\n' +
          '2. ประสบการณ์ในสายงานที่เกี่ยวข้อง ไม่น้อยกว่า 5 ปี\n' +
          '3. ประสบการณ์ในการบริหารโครงการขนาดกลางขึ้นไป ไม่น้อยกว่า 2 ปี\n' +
          '4. ความสามารถในการสร้างสัมพันธ์ที่ดีต่อผู้อื่นและทีมงาน\n' +
          '5. มีความสามารถในการเป็นผู้นำ เพื่อนำและกำหนดทิศทางให้กับทีมงาน\n' +
          '6. มีความสามารถในการวิเคราะห์สถานการณ์ต่างๆ\n' +
          '7. มีความสามารถในการตัดสินใจเพื่อแก้ไขปัญหาให้ดีที่สุด\n' +
          '8. มีความสามารถในการนำเสนอทางเลือกที่เหมาะสม ให้กับลูกค้า\n' +
          '9. มีความรอบคอบ และชัดเจน ในการปฏิบัติหน้าที่\n' +
          '10. มีความสามารถในการพัฒนาตนเองและผู้อื่น\n' +
          '11. มีทักษะในการติดต่อสื่อสาร และประสานงานกับหน่วยงานทั้งภายในและภายนอก\n' +
          '12. พูด อ่าน เขียน สื่อสารภาษาอังกฤษ ได้',
        media: []
      }
    },
    {
      id: 'careers-sa-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '2. System Analyst / Software Engineer',
        text: '',
        media: []
      }
    },
    {
      id: 'careers-sa-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '**หน้าที่ความรับผิดชอบ**\n' +
          '1. รวบรวม และค้นหา ข้อมูลและความต้องการของลูกค้า เพื่อใช้ในการออกแบบระบบ\n' +
          '2. ตกลงกับลูกค้า เพื่อหา Scope of work / Scope of Business Requirement\n' +
          '3. ออกแบบ และ สร้างแบบจำลอง การทำงานของระบบในรูปแบบ Prototype เพื่อนำมาออกแบบระบบการทำงาน และฐานข้อมูลของระบบ\n' +
          '4. จัดแสดง การทำงานของ Prototype ให้กับลูกค้าและทีมงาน\n' +
          '5. แสดงผล หรือ ถ่ายทอดการออกแบบ ลงในรูปแบบเอกสารเพื่อส่งให้กับทีมงาน\n' +
          '6. อบรมและถ่ายทอดการออกแบบให้ทีมพัฒนา เพื่อให้เกิดความเข้าใจในการทำงาน\n' +
          '7. เสนอแผนการพัฒนาระบบ (Project Plan) ที่เหมาะสม เพื่อใช้ปฏิบัติงานภายในทีมงานที่เกี่ยวข้อง\n' +
          '8. ควบคุม ดูแลการทำงานของทีมพัฒนา ให้ผลิตผลงานที่ถูกต้อง ตรงตามการออกแบบ และตรงตามเวลาที่กำหนด\n' +
          '9. จัดการ ทดสอบการทำงานของระบบในรูปแบบ System test และ Integration test\n' +
          '10. ดูแล การทดสอบระบบจากลูกค้าแบบ Quality Assurance\n' +
          '11. ดูแล อบรม และถ่ายทอดการทำงานให้ลูกค้า เพื่อการทดสอบแบบ User Acceptance Test\n' +
          '12. ดูแล การอบรมการใช้งานระบบให้กับลูกค้า (User and System Training)\n' +
          '13. ดูแล การบำรุงรักษาระบบในช่วงของ Maintenance Period ตลอดจนการแก้ไขข้อผิดพลาดที่พบ\n' +
          '14. จัดทำเอกสารที่เกี่ยวข้องกับการออกแบบระบบต่างๆ เช่น Requirement Specification, Data Dictionary, ER-Diagram, UML, Program Specification เป็นต้น\n' +
          '15. ควบคุม ดูแล การติดตั้งระบบ (Deployment) พร้อมทั้งร่วมทดสอบระบบบน Production กับลูกค้า\n' +
          '16. ดูแล และจัดการ Resource ที่มี ให้ทำงานที่เหมาะสม และ ทำงานร่วมกันได้อย่างราบรื่น รวมทั้งลดความขัดแย้งที่เกิดขึ้นภายในทีมงาน\n' +
          '17. เป็นที่ปรึกษาการทำงานให้กับทีมงาน ดูแล และอบรม ความรู้ที่เกี่ยวข้องให้กับทีมงานได้\n' +
          '18. หากชำนาญภาษา ASP.NET (C#) เขียนได้ทั้ง Windows / Web Application จะพิจารณา เป็นพิเศษ\n\n' +
          '**คุณสมบัติของผู้สมัคร**\n' +
          '1. เพศชาย/หญิง อายุไม่ต่ำกว่า 28 ปี\n' +
          '2. จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง\n' +
          '3. มีประสบการณ์ด้านการออกแบบและวิเคราะห์ระบบงาน ไม่ต่ำกว่า 3 ปี\n' +
          '4. มีความเชี่ยวชาญการออกแบบระบบธุรกิจในระดับทั่วไป General Business\n' +
          '5. มีความชำนาญในการรวบรวม และค้นหา ข้อมูลและความต้องการของลูกค้า เพื่อใช้ในการออกแบบระบบ\n' +
          '6. มีความรู้การใช้งานฐานข้อมูล RDBMS เช่น MS SQL, Oracle\n' +
          '7. มีความอดทนและความรับผิดชอบในการทำงานภายใต้ภาวะกดดันสูงได้\n' +
          '8. มีความกระตือรือร้นในการเรียนรู้เทคนิคและเทคโนโลยีใหม่ ๆ ตลอดเวลา',
        media: []
      }
    },
    {
      id: 'careers-prog-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '3. Programmer / Programmer Analyst',
        text: '',
        media: []
      }
    },
    {
      id: 'careers-prog-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '**หน้าที่ความรับผิดชอบ**\n' +
          '1. พัฒนาระบบ (Develop and Program) ในเชิงสถาปัตยกรรม N-Tiers (PT - MT - DT)\n' +
          '2. พัฒนา Software ด้วยหลักการ Algorithm, Validation, และ Debugging Concept\n' +
          '3. ทำความเข้าใจระบบที่ Designer (SA, ASA, SI etc) ได้ออกแบบไว้\n' +
          '4. ทดสอบระบบที่พัฒนาขึ้นด้วย Unit Testing\n' +
          '5. ทำเอกสารที่เกี่ยวข้องได้ เช่น Test Case, Technical Specification, Technical Flow\n' +
          '6. ประสานงาน/ แสดงผลงาน/ รายงานสถานะความคืบหน้าของงาน ต่อหัวหน้าทีมที่รับผิดชอบ\n\n' +
          '**คุณสมบัติของผู้สมัคร**\n' +
          '1. เพศชาย/หญิง อายุไม่เกิน 30 ปี\n' +
          '2. จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง\n' +
          '3. Programmer มีประสบการณ์ 0-2 ปีขึ้นไปในการพัฒนา Software\n' +
          '4. Programmer Analyst มีประสบการณ์ 2 ปีขึ้นไปในการพัฒนา Software\n' +
          '5. มีความรู้การใช้งานฐานข้อมูล RDBMS เช่น MS SQL, Oracle\n' +
          '6. มีความอดทนและความรับผิดชอบในการทำงานภายใต้ภาวะกดดันสูงได้\n' +
          '7. มีความกระตือรือร้นในการเรียนรู้เทคนิคและเทคโนโลยีใหม่ ๆ ตลอดเวลา\n' +
          '8. หากชำนาญภาษา PHP, ASP.NET (C#) เขียนได้ทั้ง Windows / Web Application จะพิจารณา เป็นพิเศษ',
        media: []
      }
    },
    {
      id: 'careers-impl-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '4. Implementer / Tester',
        text: '',
        media: []
      }
    },
    {
      id: 'careers-impl-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '**คุณสมบัติของผู้สมัคร / หน้าที่ความรับผิดชอบ**\n' +
          '1. วุฒิการศึกษา ปวส.-ปริญญาตรี\n' +
          '2. ประสบการณ์ 0-2 ปี\n' +
          '3. มีความรู้ เกี่ยวกับคอมพิวเตอร์ และสามารถติดตั้ง Windows และแก้ปัญหาเบื้องต้นได้\n' +
          '4. สามารถแก้ไขปัญหาเบื้องต้นเกี่ยวกับ Printer fax และอุปกรณ์ IT อื่นๆ\n' +
          '5. มีความรู้ สามารถใช้ Microsoft Office, Windows Server, Software ต่างๆ\n' +
          '6. มีความรู้พื้นฐาน Network จะพิจารณาเป็นพิเศษ\n' +
          '7. มีความกระตือรือร้น คิดสร้างสรรค์ และมนุษยสัมพันธ์ดี ชอบเรียนรู้สิ่งใหม่ๆ',
        media: []
      }
    },
    {
      id: 'careers-benefits-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'สวัสดิการที่พนักงานจะได้รับ',
        text: '',
        media: []
      }
    },
    {
      id: 'careers-benefits-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '- 1. การรักษาพยาบาล ประกันสุขภาพ ประกันชีวิต ประกันอุบัติเหตุ\n' +
          '- 2. การตรวจสุขภาพประจำปี ฉีดวัคซีนป้องกันโรคที่อันตรายต่างๆ\n' +
          '- 3. กิจกรรมส่งเสริมคุณภาพชีวิต งานปีใหม่, สัมมนาประจำปีของบริษัทฯ\n' +
          '- 4. การฝึกอบรม/สัมมนา/พัฒนาความรู้\n' +
          '- 5. ทุนการศึกษา (Scholarship)\n' +
          '- 6. เงินช่วยเหลือเฉพาะกิจ (Special Contribution)\n' +
          '- 7. กองทุนสำรองเลี้ยงชีพ\n' +
          '- 8. โบนัส',
        media: []
      }
    },
    {
      id: 'careers-contact-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'ติดต่อสมัครงาน',
        text: '',
        media: []
      }
    },
    {
      id: 'careers-contact-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '**ฝ่ายบุคคล:** คุณศิรประภา เพชรทิม\n' +
          '**ที่อยู่:** บริษัท ไอเจนโก้ จำกัด เลขที่ 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210\n' +
          '**Tel:** 0-2523-3559 | **Mobile:** 063-5254850\n' +
          '**E-Mail:** [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th)',
        media: []
      }
    }
  ]
}

export function mergeCareersPage(raw: unknown): CareersPageContent {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
  const blocks = Array.isArray(obj?.blocks) && obj.blocks.length > 0
    ? (obj.blocks as NewsBlock[])
    : defaultCareersBlocks()
  return {
    ...mergeAboutHero(obj, defaultCareersHero),
    blocks,
    translations: readContentTranslations(obj?.translations)
  }
}
