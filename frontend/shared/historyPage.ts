import type { NewsBlock } from './newsBlocks'
import { readContentTranslations, type ContentTranslation } from './contentTranslations'
import { mergeAboutHero, type AboutHeroFields } from './aboutHero'

export type HistoryPageContent = AboutHeroFields & {
  blocks: NewsBlock[]
  translations: ContentTranslation[]
}

const defaultHistoryHero: AboutHeroFields = {
  heroTitle: 'ประวัติความเป็นมา',
  heroAccent: 'บริษัท ไอเจนโก้ จำกัด (IGENCO)',
  heroLead: 'ผู้ให้บริการที่ปรึกษา ออกแบบและพัฒนาระบบคอมพิวเตอร์ เครือข่ายสารสนเทศ และ Web Application คุณภาพสูง มุ่งมั่นส่งมอบผลงานที่เหนือความประทับใจ',
  heroStats: [
    { value: '15 มี.ค. 2553', label: 'วันจัดตั้งบริษัท IGENCO' },
    { value: '20+ ปี', label: 'ประสบการณ์ทีมงานในสายงาน IT' },
    { value: '100+ องค์กร', label: 'ภาครัฐ รัฐวิสาหกิจ และเอกชน' },
    { value: 'MOF 4232', label: 'ที่ปรึกษาระดับ 2 กระทรวงการคลัง' }
  ]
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
        title: '01 · ก่อตั้งและขอบเขตการให้บริการ',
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
          '**บริษัท ไอเจนโก้ จำกัด (IGENCO)** จัดตั้งเมื่อวันที่ **15 มีนาคม 2553** ให้บริการที่ปรึกษา พัฒนาระบบคอมพิวเตอร์ และวางระบบเครือข่ายสารสนเทศแก่สถาบันและองค์กรชั้นนำ ทั้งภาคราชการ รัฐวิสาหกิจ สถาบันการศึกษา และภาคเอกชน\n\n' +
          '- **IT Consultant:** ให้คำปรึกษาและวิเคราะห์โครงสร้างระบบสารสนเทศ\n' +
          '- **Software Development:** ออกแบบและพัฒนาซอฟต์แวร์และ Web Application\n' +
          '- **IT Infrastructure:** วางระบบคอมพิวเตอร์และเครือข่ายสารสนเทศ\n' +
          '- **Business Application:** พัฒนาแอปพลิเคชันทางธุรกิจเฉพาะองค์กร',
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
        title: '02 · นโยบายการทำงานและนวัตกรรมแบรนด์ IGENCO',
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
          'บริษัทฯ มุ่งเน้นการบริหารองค์กรภายใต้นโยบายการทำงานอย่างใกล้ชิดกับลูกค้า ใส่ใจทุกขั้นตอนของกระบวนการพัฒนาระบบ เพื่อส่งมอบงานระบบและบริการให้ลูกค้าอย่างเหนือความประทับใจ ควบคู่กับการพัฒนาผลิตภัณฑ์นวัตกรรมภายใต้แบรนด์ **"IGENCO"**\n\n' +
          '- **การทำงานใกล้ชิดลูกค้า:** ดูแลตั้งแต่การวิเคราะห์ความต้องการจนถึงหลังส่งมอบระบบ\n' +
          '- **ผลิตภัณฑ์แบรนด์ IGENCO:** พัฒนาระบบ Web Application ที่ได้รับการการันตีคุณภาพและความไว้วางใจอย่างต่อเนื่อง',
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
        title: '03 · ความเชี่ยวชาญของทีมงานและพันธมิตรระดับประเทศ',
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
          'ก่อตั้งจากการรวมตัวของทีมบุคลากรด้าน IT ผู้เชี่ยวชาญการออกแบบและพัฒนาโปรแกรม วิเคราะห์โครงสร้างระบบ จัดการฐานข้อมูล และที่ปรึกษาโครงการ IT ทั้งในภาครัฐและเอกชนกว่า **100 ราย** ด้วยประสบการณ์มากกว่า **20 ปี**\n\n' +
          '- **depa:** สำนักงานส่งเสริมเศรษฐกิจดิจิทัล\n' +
          '- **Software Park Thailand:** เขตอุตสาหกรรมซอฟต์แวร์แห่งประเทศไทย\n' +
          '- **ATSI:** สมาคมอุตสาหกรรมซอฟต์แวร์ไทย และพันธมิตรทางการค้า',
        media: []
      }
    },
    {
      id: 'history-heading-4',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '04 · การรับรองจากภาครัฐและมาตรฐานสากล',
        text: '',
        media: []
      }
    },
    {
      id: 'history-para-4',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'ยืนยันความน่าเชื่อถือและคุณภาพการดำเนินงานในฐานะบริษัทเทคโนโลยีสัญชาติไทยอย่างแท้จริง ผ่านการส่งเสริมและรับรองมาตรฐานอย่างเป็นทางการ\n\n' +
          '- **ส่งเสริมการลงทุน (BOI):** ได้รับการส่งเสริมการลงทุนในกิจการพัฒนาระบบซอฟต์แวร์และเทคโนโลยีสารสนเทศ\n' +
          '- **ที่ปรึกษากระทรวงการคลัง:** ขึ้นทะเบียนที่ปรึกษาจาก สบน. ประเภทนิติบุคคล **4232 ระดับ 2** สาขา ICT\n' +
          '- **มาตรฐาน ISO/IEC 29110:** ผ่านการรับรองด้าน Software Project Management และ Software Implementation Process',
        media: []
      }
    },
    {
      id: 'history-heading-5',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '05 · ความไว้วางใจและคุณค่าที่ส่งมอบสู่องค์กร',
        text: '',
        media: []
      }
    },
    {
      id: 'history-para-5',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'ด้วยความเอาใจใส่ต่อการพัฒนาระบบและบริการ ปัจจุบันบริษัทฯ ได้รับความไว้วางใจจากองค์กรขนาดใหญ่ทั้งภาครัฐและเอกชน ให้เป็นผู้พัฒนาและติดตั้งระบบงานสารสนเทศภายในองค์กร\n\n' +
          '- **ลดระยะเวลาปฏิบัติงาน:** ระบบตอบสนองความต้องการและช่วยลดขั้นตอนการทำงานของผู้ใช้งานจริง\n' +
          '- **บูรณาการข้อมูลเพื่อการบริหาร:** เชื่อมโยงข้อมูลองค์กรสำหรับวางแผนพัฒนาองค์กรและศักยภาพบุคลากรอย่างมีประสิทธิภาพ',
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
  return {
    ...mergeAboutHero(obj, defaultHistoryHero),
    blocks,
    translations: readContentTranslations(obj?.translations)
  }
}
