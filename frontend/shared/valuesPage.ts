import type { NewsBlock } from './newsBlocks'
import { readContentTranslations, type ContentTranslation } from './contentTranslations'
import { mergeAboutHero, type AboutHeroFields } from './aboutHero'

export type ValuesPageContent = AboutHeroFields & {
  blocks: NewsBlock[]
  translations: ContentTranslation[]
}

const defaultValuesHero: AboutHeroFields = {
  heroTitle: 'ค่านิยมและวัฒนธรรมองค์กร',
  heroAccent: 'แนวคิด Small & SMART',
  heroLead: 'หล่อหลอมด้วยวิถีคิดแบบ "Technical Guys" บนหลักการรองรับการเปลี่ยนแปลง และค่านิยมหลัก SMART เพื่อการเติบโตอย่างมั่นคง',
  heroStats: [
    { value: 'Small & Smart', label: 'องค์กรขนาดกะทัดรัด คล่องตัวสูง' },
    { value: 'Technical Guys', label: 'ทีมผู้เชี่ยวชาญด้านเทคโนโลยีแท้จริง' },
    { value: 'S-M-A-R-T', label: '5 ค่านิยมหลักขับเคลื่อนองค์กร' },
    { value: 'ISO 29110', label: 'มาตรฐานวิศวกรรมซอฟต์แวร์สากล' }
  ]
}

export function defaultValuesBlocks(): NewsBlock[] {
  const emptyExtras = { url: '', columns: ['หัวคอลัมน์'], rows: [['']] }
  return [
    {
      id: 'values-culture-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'องค์กรที่เกิดขึ้นมาพร้อมกับ "การรองรับการเปลี่ยนแปลง"',
        text: '',
        media: []
      }
    },
    {
      id: 'values-culture-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'โลกแห่งเทคโนโลยีสมัยใหม่มักจะมาพร้อมกับความเปลี่ยนแปลงใหม่ ๆ เสมอ **ไอเจนโก้** จึงเป็นบริษัทฯ ที่เกิดขึ้นมาพร้อมกับความเปลี่ยนแปลง และเหตุผลหลักที่กำหนดความเป็นตัวตนของไอเจนโก้อยู่บนหลักการ **“รองรับการเปลี่ยนแปลง”**\n\n' +
          'และด้วยความที่กลุ่มผู้ก่อตั้งเป็น **Technical Guys** ในวงการไอทีมานาน และกล้าที่จะเปลี่ยนทัศนคติในการทำงานจากการยึดติดกับความสำเร็จจากรูปแบบบริษัทไอทีใหญ่ ปรับเปลี่ยนมาเป็นซอฟต์แวร์เฮาส์ขนาดกลาง เปลี่ยนกระบวนการคิด จากการใช้กรอบใหญ่มากำหนดวิธีการปฏิบัติงาน มาเป็นแนวทางใหม่ซึ่งเน้นตอบสนองต่อการเปลี่ยนแปลงทั้งทางด้านเทคโนโลยีและความต้องการของลูกค้า\n\n' +
          'และเพื่อให้ตอบสนองต่อโลกไอทีสมัยใหม่ เราจึงต้องการรักษาให้บริษัทคงอยู่ในแนวคิด **“Small & Smart”**\n\n' +
          '- **SMALL (บ้านหลังที่สอง & ความคล่องตัว)** — เป็นบริษัทขนาดไม่ใหญ่มาก เปรียบเสมือนบ้านหลังที่สองของทีมงาน มีความรวดเร็วในการตัดสินใจ และสามารถตอบสนองต่อการเปลี่ยนแปลงได้ในทันท่วงที\n' +
          '- **SMART (ค่านิยมหลักขององค์กร)** — ความสมาร์ทขององค์กร ไม่ใช่แค่ใครคนใดคนหนึ่ง แต่คือความสมาร์ทของชาวไอเจนโก้ทุกคน ผ่านการสร้างพลังร่วม คุณธรรม ความรับผิดชอบ และความโปร่งใส',
        media: []
      }
    },
    {
      id: 'values-smart-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'ค่านิยม 5 เสาหลัก (S - M - A - R - T)',
        text: '',
        media: []
      }
    },
    {
      id: 'values-smart-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'บริษัทฯ ได้กำหนดค่านิยมหลักของธุรกิจ (Core Value) เพื่อให้บริษัทบรรลุเป้าหมาย ด้วยความถูกต้องและสอดคล้องกับแนวทางการดำเนินธุรกิจ วันนี้เราเป็นบริษัทขนาดไม่ใหญ่มาก (Small) องค์กรจึงเปรียบเสมือนบ้านหลังที่สองของทีมงาน มีความรวดเร็วในการตัดสินใจ และมีค่านิยมหลักคือ **(SMART)**\n\n' +
          '- **S — Synergy (การสร้างพลังร่วมและการทำงานเป็นทีม):** ความรู้สึกร่วมเป็นส่วนหนึ่งของทีมและบริษัท ความร่วมมือร่วมใจ ความสามัคคี การประสานและผนึกกำลังโดยผ่านกระบวนการทำงานเป็นทีม เพื่อขับเคลื่อนพันธกิจของบริษัทสู่เป้าหมายร่วมกัน\n' +
          '- **M — Morality (ยึดมั่นในคุณธรรม):** ยึดมั่นในหลักความถูกต้อง ความดีงาม ความเสียสละ และจรรยาบรรณในการประกอบวิชาชีพ เพื่อสร้างความน่าเชื่อถือและความภาคภูมิใจในผลงานที่ส่งมอบ\n' +
          '- **A — Accountability (มีความรับผิดชอบต่อผลการปฏิบัติงานตามหน้าที่):** เข้าใจถึงสิทธิและหน้าที่ มีความสำนึกและความรับผิดชอบต่อสังคม ใส่ใจปัญหาและมีแนวทางในการบริหารจัดการปัญหาอย่างมืออาชีพ เคารพในความคิดเห็นของผู้อื่น รวมทั้งการเปิดโอกาสและการพร้อมที่จะถูกตรวจสอบและประเมินผล\n' +
          '- **R — Responsibility (เข้าใจในภาระหน้าที่ สิ่งที่ต้องรับผิดชอบ):** ปฏิบัติงานด้วยความสำนึกในหน้าที่อย่างเต็มความสามารถ จริงใจ ซื่อสัตย์และเข้าใจในสิ่งที่ต้องรับผิดชอบต่อตนเอง ทีมงาน และลูกค้า\n' +
          '- **T — Transparency (ความโปร่งใสในการทำงาน):** มีการเปิดเผยข้อมูลอย่างโปร่งใส สามารถตรวจสอบได้ทุกขั้นตอน และมีระบบการทำงานที่ชัดเจนตามมาตรฐานสากล',
        media: []
      }
    }
  ]
}

export function mergeValuesPage(raw: unknown): ValuesPageContent {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
  const blocks = Array.isArray(obj?.blocks) && obj.blocks.length > 0
    ? (obj.blocks as NewsBlock[])
    : defaultValuesBlocks()
  return {
    ...mergeAboutHero(obj, defaultValuesHero),
    blocks,
    translations: readContentTranslations(obj?.translations)
  }
}
