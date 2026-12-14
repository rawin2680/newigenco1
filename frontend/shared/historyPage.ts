import type { NewsBlock } from './newsBlocks'
import { readContentTranslations, type ContentTranslation } from './contentTranslations'

export type HistoryPageContent = {
  blocks: NewsBlock[]
  translations: ContentTranslation[]
}

export function defaultHistoryBlocks(): NewsBlock[] {
  const emptyExtras = { url: '', columns: ['หัวคอลัมน์'], rows: [['']] }
  return [
    {
      id: 'history-heading-1',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '01 · การจัดตั้งและขอบเขตการให้บริการ',
        text: '',
        media: []
      }
    },
    {
      id: 'history-para-1',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '**บริษัท ไอเจนโก้ จำกัด หรือ IGENCO** จัดตั้งเมื่อวันที่ **15 มีนาคม 2553** โดยประกอบธุรกิจบริการให้คำปรึกษา พัฒนาระบบคอมพิวเตอร์และงานเครือข่ายด้านเทคโนโลยีสารสนเทศให้กับสถาบันและองค์กรต่าง ๆ ทั้งในภาคราชการ รัฐวิสาหกิจ สถาบันการศึกษา และภาคเอกชน\n\n' +
          'ขอบเขตการบริการครอบคลุมตั้งแต่การให้คำปรึกษา (IT Consultant), การพัฒนา (Software Development), การวางระบบคอมพิวเตอร์และเครือข่ายสารสนเทศ (IT Infrastructure) และแอพพลิเคชั่นทางธุรกิจ (Business Application)\n\n' +
          'มุ่งเน้นการบริหารองค์กรภายใต้นโยบายการทำงานอย่างใกล้ชิดกับลูกค้า ใส่ใจทุกขั้นตอนของการพัฒนาระบบ เพื่อส่งมอบงานและบริการให้ลูกค้าอย่างเหนือความประทับใจ ควบคู่กับการพัฒนาผลิตภัณฑ์นวัตกรรมภายใต้แบรนด์ **"IGENCO"** ซึ่งเป็นระบบ Web Application ที่ได้รับการการันตีคุณภาพและความไว้วางใจอย่างต่อเนื่อง',
        media: []
      }
    },
    {
      id: 'history-image-1',
      type: 'gallery',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text: '',
        media: [
          {
            url: '/images/news/igenco-8years-anniversary.jpg',
            alt: 'ภาพผู้บริหารและทีมงาน บริษัท ไอเจนโก้ จำกัด (IGENCO)',
            caption: 'ภาพกิจกรรมผู้บริหารและทีมงาน บริษัท ไอเจนโก้ จำกัด ณ สถานสงเคราะห์เด็กอ่อนปากเกร็ด ในวาระก้าวสู่ปีที่ 9 อย่างมั่นคง'
          }
        ]
      }
    },
    {
      id: 'history-heading-2',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '02 · ความเชี่ยวชาญของทีมงานและพันธมิตรระดับประเทศ',
        text: '',
        media: []
      }
    },
    {
      id: 'history-para-2',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'ก่อตั้งจากการรวมตัวของทีมงานบุคลากรด้าน IT ที่มีความเชี่ยวชาญในการออกแบบและพัฒนาโปรแกรมระบบงาน การวิเคราะห์โครงสร้างระบบ การจัดการฐานข้อมูล รวมถึงการเป็นที่ปรึกษาโครงการเทคโนโลยีสารสนเทศทั้งในภาครัฐและเอกชนกว่า **100 ราย** ด้วยประสบการณ์มากกว่า **20 ปี**\n\n' +
          'ปัจจุบันบริษัทฯ เข้าร่วมกิจกรรมกับหน่วยงานหลักที่สนับสนุนการพัฒนาซอฟต์แวร์ของประเทศ ได้แก่ **สำนักงานส่งเสริมเศรษฐกิจดิจิทัล (depa)**, **เขตอุตสาหกรรมซอฟต์แวร์แห่งประเทศไทย (Software Park Thailand)**, **สมาคมอุตสาหกรรมซอฟแวร์ไทย (ATSI)** ตลอดจนพันธมิตรทางการค้า เพื่อยกระดับศักยภาพการพัฒนาและการบริการอย่างต่อเนื่อง',
        media: []
      }
    },
    {
      id: 'history-heading-3',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '03 · มาตรฐานสากลและการรับรองจากภาครัฐ',
        text: '',
        media: []
      }
    },
    {
      id: 'history-para-3',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'บริษัทฯ ได้รับการส่งเสริมการลงทุนจาก **BOI** ในการประกอบธุรกิจพัฒนาระบบเทคโนโลยีสารสนเทศด้านซอฟต์แวร์ และได้รับการขึ้นทะเบียนที่ปรึกษาจากสำนักบริหารหนี้สาธารณะ กระทรวงการคลัง ประเภทนิติบุคคล **4232 ระดับ 2** สาขาเทคโนโลยีสารสนเทศและการสื่อสาร\n\n' +
          'และเพื่อให้เกิดความมั่นใจสูงสุดในผลิตภัณฑ์และบริการ IGENCO ได้ผ่านการรับรองมาตรฐานด้าน Software Project Management และ Software Implementation Process ตามระบบบริหารคุณภาพ **ISO/IEC 29110** ในฐานะบริษัทเทคโนโลยีสัญชาติไทยอย่างแท้จริง',
        media: []
      }
    }
  ]
}

export function mergeHistoryPage(raw: unknown): HistoryPageContent {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
  const blocks = Array.isArray(obj?.blocks) && obj.blocks.length > 0
    ? (obj.blocks as NewsBlock[])
    : defaultHistoryBlocks()
  return { blocks, translations: readContentTranslations(obj?.translations) }
}
