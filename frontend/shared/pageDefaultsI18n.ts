// English / Chinese drafts of the built-in (default) content of the CMS single pages
// (contact, history, policy, values, careers, pdpa, location).
// Keys are the exact Thai default strings from shared/*Page.ts. When a page has no
// translation saved in the admin, any text that still equals a Thai default is shown
// in the visitor's language instead. Text the admin changed stays as typed.
// If you edit a Thai default in shared/*Page.ts, update its key here too.

export type DefaultsLocale = 'en' | 'zh'

const DICTIONARY: Record<DefaultsLocale, Record<string, string>> = {
  en: {
    "CONSULTATION & INQUIRY // ติดต่อสอบถาม":
      "CONSULTATION & INQUIRY // CONTACT US",
    "ติดต่อสอบถามหรือ":
      "Contact us or",
    "ขอคำปรึกษา":
      "ask for advice",
    "ยินดีให้คำปรึกษาด้านการวางระบบสารสนเทศระดับองค์กร การพัฒนาซอฟต์แวร์ตามสั่ง และการนำเทคโนโลยีดิจิทัลมาเพิ่มประสิทธิภาพการทำงาน สามารถกรอกแบบฟอร์มด้านล่าง หรือติดต่อโดยตรงผ่านช่องทางต่าง ๆ ได้ทันที":
      "We are happy to advise on enterprise information systems, custom software development and using digital technology to work more efficiently. Fill in the form below or contact us directly through any of the channels.",
    "ช่องทางการติดต่อโดยตรง":
      "Direct contact channels",
    "เบอร์โทรศัพท์สำนักงาน":
      "Office phone numbers",
    "ชั้น 2":
      "2nd floor",
    "ชั้น 3":
      "3rd floor",
    "สายด่วน":
      "Hotline",
    "อีเมลสำหรับติดต่อ":
      "Contact email",
    "เวลาทำการสำหรับติดต่อ:":
      "Office hours:",
    "วันจันทร์ - วันศุกร์ เวลา 08:30 - 17:30 น. (หยุดวันเสาร์-อาทิตย์ และวันหยุดนักขัตฤกษ์)":
      "Monday - Friday, 08:30 - 17:30 (closed Saturday, Sunday and public holidays)",
    "ตำแหน่งที่ตั้งและแผนที่สำนักงาน":
      "Office location and map",
    "อาคารจูเคี่ยวเล้ง ชั้น 3 ใกล้สนามบินดอนเมือง":
      "Ju Kiao Leng Building, 3rd floor, near Don Mueang Airport",
    "89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210":
      "89/35 Ju Kiao Leng Building, 3rd floor, Vibhavadi Rangsit Road, Sanambin, Don Mueang, Bangkok 10210",
    "มาตรฐานวิศวกรรมซอฟต์แวร์สากล **ISO/IEC 29110:2011**":
      "International software engineering standard **ISO/IEC 29110:2011**",
    "ที่ปรึกษาขึ้นทะเบียนกระทรวงการคลัง (ประเภทนิติบุคคล 4232 ระดับ 2)":
      "Consultant registered with the Ministry of Finance (juristic person no. 4232, level 2)",
    "ได้รับการส่งเสริมการลงทุนจากสำนักงาน **BOI**":
      "Investment promotion from the **BOI**",
    "กรอกแบบฟอร์มขอรับคำปรึกษา":
      "Request a consultation",
    "กรุณากรอกข้อมูลของท่านเพื่อให้ทีมผู้เชี่ยวชาญเตรียมข้อมูลและติดต่อกลับได้อย่างตรงจุด":
      "Please fill in your details so our specialists can prepare and get back to you with the right answers.",
    "ปรึกษาเรื่องทั่วไป / สนใจนำระบบไปใช้ในองค์กร":
      "General question / interested in using a system in my organization",
    "Regist.ai (ระบบบริหารการลงทะเบียนอัจฉริยะ)":
      "Regist.ai (smart registration management system)",
    "HR.ai (ระบบบริหารทรัพยากรมนุษย์อัจฉริยะ)":
      "HR.ai (smart human resource management system)",
    "iGenQ (ระบบบริหารคิวอัจฉริยะแบบ New Normal)":
      "iGenQ (smart New Normal queue management system)",
    "Software OnDemand (บริการพัฒนาซอฟต์แวร์ตามสั่ง)":
      "Software OnDemand (custom software development)",
    "OutSource Service (บริการจัดหาทีมงานไอที)":
      "OutSource Service (IT staffing)",
    "iMme Application (แอปพลิเคชันระบบสั่งซื้อสินค้า)":
      "iMme Application (ordering app)",
    "i-RealEstate (ระบบบริหารอสังหาริมทรัพย์)":
      "i-RealEstate (real estate management system)",
    "iPOS (ระบบบริหารจุดขายหน้าร้าน)":
      "iPOS (point of sale system)",
    "iSmartFlow (ระบบงานสารบรรณอิเล็กทรอนิกส์)":
      "iSmartFlow (electronic document system)",
    "i-FinSoft (ระบบการเงินและบัญชี)":
      "i-FinSoft (finance and accounting system)",
    "อื่นๆ / ขอใบเสนอราคา":
      "Other / request a quotation",
    "ติดต่อสอบถามหรือ ขอคำปรึกษา - บริษัท ไอเจนโก้ จำกัด (IGENCO)":
      "Contact us or ask for advice - IGENCO Co., Ltd.",
    "ติดต่อสอบถามข้อมูลระบบซอฟต์แวร์ หรือขอรับคำปรึกษาด้านการพัฒนาระบบสารสนเทศองค์กรจากทีมผู้เชี่ยวชาญ บริษัท ไอเจนโก้ จำกัด มาตรฐานสากล ISO/IEC 29110 โทร 0-2523-3559":
      "Ask about our software or get advice on enterprise information systems from the specialists at IGENCO Co., Ltd., certified to ISO/IEC 29110. Tel 0-2523-3559",
    "หัวคอลัมน์":
      "Column heading",
    "01 · การจัดตั้งและขอบเขตการให้บริการ":
      "01 · Founding and scope of services",
    "**บริษัท ไอเจนโก้ จำกัด หรือ IGENCO** จัดตั้งเมื่อวันที่ **15 มีนาคม 2553** โดยประกอบธุรกิจบริการให้คำปรึกษา พัฒนาระบบคอมพิวเตอร์และงานเครือข่ายด้านเทคโนโลยีสารสนเทศให้กับสถาบันและองค์กรต่าง ๆ ทั้งในภาคราชการ รัฐวิสาหกิจ สถาบันการศึกษา และภาคเอกชน\n\nขอบเขตการบริการครอบคลุมตั้งแต่การให้คำปรึกษา (IT Consultant), การพัฒนา (Software Development), การวางระบบคอมพิวเตอร์และเครือข่ายสารสนเทศ (IT Infrastructure) และแอพพลิเคชั่นทางธุรกิจ (Business Application)\n\nมุ่งเน้นการบริหารองค์กรภายใต้นโยบายการทำงานอย่างใกล้ชิดกับลูกค้า ใส่ใจทุกขั้นตอนของการพัฒนาระบบ เพื่อส่งมอบงานและบริการให้ลูกค้าอย่างเหนือความประทับใจ ควบคู่กับการพัฒนาผลิตภัณฑ์นวัตกรรมภายใต้แบรนด์ **\"IGENCO\"** ซึ่งเป็นระบบ Web Application ที่ได้รับการการันตีคุณภาพและความไว้วางใจอย่างต่อเนื่อง":
      "**IGENCO Co., Ltd.** was founded on **15 March 2010**. We provide consulting, computer system development and information technology network services to institutions and organizations in government, state enterprises, education and the private sector.\n\nOur services cover IT consulting, software development, computer and network infrastructure (IT Infrastructure) and business applications.\n\nWe work closely with our clients and care about every step of system development, so that the work and service we deliver go beyond expectations. Alongside this we develop our own innovative products under the **\"IGENCO\"** brand: web applications with consistently proven quality and trust.",
    "ภาพผู้บริหารและทีมงาน บริษัท ไอเจนโก้ จำกัด (IGENCO)":
      "Executives and team of IGENCO Co., Ltd.",
    "ภาพกิจกรรมผู้บริหารและทีมงาน บริษัท ไอเจนโก้ จำกัด ณ สถานสงเคราะห์เด็กอ่อนปากเกร็ด ในวาระก้าวสู่ปีที่ 9 อย่างมั่นคง":
      "Executives and team of IGENCO Co., Ltd. at the Pakkred Babies' Home, marking the start of the company's 9th year",
    "02 · ความเชี่ยวชาญของทีมงานและพันธมิตรระดับประเทศ":
      "02 · Team expertise and national partners",
    "ก่อตั้งจากการรวมตัวของทีมงานบุคลากรด้าน IT ที่มีความเชี่ยวชาญในการออกแบบและพัฒนาโปรแกรมระบบงาน การวิเคราะห์โครงสร้างระบบ การจัดการฐานข้อมูล รวมถึงการเป็นที่ปรึกษาโครงการเทคโนโลยีสารสนเทศทั้งในภาครัฐและเอกชนกว่า **100 ราย** ด้วยประสบการณ์มากกว่า **20 ปี**\n\nปัจจุบันบริษัทฯ เข้าร่วมกิจกรรมกับหน่วยงานหลักที่สนับสนุนการพัฒนาซอฟต์แวร์ของประเทศ ได้แก่ **สำนักงานส่งเสริมเศรษฐกิจดิจิทัล (depa)**, **เขตอุตสาหกรรมซอฟต์แวร์แห่งประเทศไทย (Software Park Thailand)**, **สมาคมอุตสาหกรรมซอฟแวร์ไทย (ATSI)** ตลอดจนพันธมิตรทางการค้า เพื่อยกระดับศักยภาพการพัฒนาและการบริการอย่างต่อเนื่อง":
      "IGENCO was founded by a team of IT professionals skilled in designing and developing business software, system architecture analysis and database management, who have also advised on information technology projects for more than **100** public and private organizations, with over **20 years** of experience.\n\nToday the company takes part in the work of Thailand's main software development agencies: the **Digital Economy Promotion Agency (depa)**, **Software Park Thailand** and the **Association of Thai Software Industry (ATSI)**, as well as trade partners, to keep improving our development and services.",
    "03 · มาตรฐานสากลและการรับรองจากภาครัฐ":
      "03 · International standards and government certification",
    "บริษัทฯ ได้รับการส่งเสริมการลงทุนจาก **BOI** ในการประกอบธุรกิจพัฒนาระบบเทคโนโลยีสารสนเทศด้านซอฟต์แวร์ และได้รับการขึ้นทะเบียนที่ปรึกษาจากสำนักบริหารหนี้สาธารณะ กระทรวงการคลัง ประเภทนิติบุคคล **4232 ระดับ 2** สาขาเทคโนโลยีสารสนเทศและการสื่อสาร\n\nและเพื่อให้เกิดความมั่นใจสูงสุดในผลิตภัณฑ์และบริการ IGENCO ได้ผ่านการรับรองมาตรฐานด้าน Software Project Management และ Software Implementation Process ตามระบบบริหารคุณภาพ **ISO/IEC 29110** ในฐานะบริษัทเทคโนโลยีสัญชาติไทยอย่างแท้จริง":
      "The company receives investment promotion from the **BOI** for its software and information technology development business, and is registered as a consultant with the Public Debt Management Office, Ministry of Finance (juristic person no. **4232, level 2**) in information and communication technology.\n\nTo give clients full confidence in our products and services, IGENCO is certified for Software Project Management and Software Implementation Process under the **ISO/IEC 29110** quality management system, as a truly Thai technology company.",
    "วิสัยทัศน์ (VISION)":
      "Vision",
    "**\"เป็นผู้นำในด้านพัฒนาและให้บริการด้วยระบบเทคโนโลยีสารสนเทศด้วยบริการที่เป็นเลิศตามมาตรฐานสากล ภายใต้บรรษัทภิบาล\"**\n\nบริษัท ไอเจนโก้ จำกัด ยึดมั่นในวิสัยทัศน์การเป็นผู้นำด้านเทคโนโลยีสารสนเทศ ที่ไม่เพียงมุ่งเน้นการสร้างสรรค์นวัตกรรมซอฟต์แวร์ที่ทันสมัยเท่านั้น แต่ยังให้ความสำคัญสูงสุดกับคุณภาพการบริการที่เป็นเลิศตามกรอบมาตรฐานสากล พร้อมทั้งดำเนินธุรกิจด้วยความซื่อสัตย์ โปร่งใส และมีธรรมาภิบาลในทุกมิติ":
      "**\"To lead in developing and delivering information technology systems, with excellent service to international standards, under good corporate governance.\"**\n\nIGENCO Co., Ltd. holds to its vision of leading in information technology. We do not only build modern software; we put excellent service to international standards first, and we run our business with honesty, transparency and good governance in every respect.",
    "ภาพสัญลักษณ์วิสัยทัศน์ นโยบายบริษัท ไอเจนโก้ จำกัด":
      "Vision of IGENCO Co., Ltd.",
    "พันธกิจ 4 ประการแห่งการส่งมอบคุณค่า (MISSION)":
      "Our 4 missions for delivering value",
    "- **01. ให้บริการทางด้านการวิเคราะห์ ออกแบบ พัฒนาระบบงานคอมพิวเตอร์ด้วยเทคโนโลยีสารสนเทศที่ทันสมัย** — มุ่งมั่นสร้างสรรค์โซลูชันระบบงานที่ตอบสนองความต้องการในยุคดิจิทัล ด้วยสถาปัตยกรรมซอฟต์แวร์ที่ทันสมัย แม่นยำ และปลอดภัยสูง\n- **02. ปฏิบัติงานตามหลักวิชาการ ใช้ความรู้และประสบการณ์ที่เชี่ยวชาญของบุคลากรอย่างมืออาชีพ** — ดำเนินงานบนรากฐานของวิศวกรรมซอฟต์แวร์ที่ได้มาตรฐานสากล ผสานความเชี่ยวชาญของทีมงานที่มีประสบการณ์ในสายงาน IT มายาวนานกว่า 20 ปี\n- **03. ส่งมอบงานที่มีคุณภาพ สอดคล้องกับความต้องการของลูกค้า** — ยึดถือความพึงพอใจและความสำเร็จขององค์กรลูกค้าเป็นหัวใจสำคัญ ใส่ใจในทุกขั้นตอนเพื่อส่งมอบผลงานที่สร้างประโยชน์และคุณค่าอย่างแท้จริง\n- **04. ดำเนินกิจการด้วยความซื่อสัตย์และโปร่งใส โดยยึดหลักบรรษัทภิบาล** — ยึดมั่นในการกำกับดูแลกิจการที่ดี มีจริยธรรม โปร่งใส ตรวจสอบได้ เพื่อสร้างความมั่นคง ยั่งยืน และความไว้วางใจระยะยาวต่อผู้มีส่วนได้ส่วนเสียทุกฝ่าย":
      "- **01. Analyze, design and develop computer systems with modern information technology** — We build solutions that meet the needs of the digital age, with modern, accurate and highly secure software architecture.\n- **02. Work to professional principles, using the knowledge and experience of skilled people** — We work on a foundation of software engineering to international standards, with a team that has more than 20 years of experience in IT.\n- **03. Deliver quality work that meets client needs** — Client satisfaction and success are at the heart of what we do. We care about every step so the work we deliver brings real benefit and value.\n- **04. Run the business honestly and transparently, under good corporate governance** — We are committed to good governance, ethics, transparency and accountability, to build stability, sustainability and long-term trust with all stakeholders.",
    "ปรัชญาการทำงานที่มุ่งเน้นลูกค้าและคุณภาพที่เหนือความประทับใจ":
      "A way of working focused on clients and quality beyond expectations",
    "- **การทำงานอย่างใกล้ชิดกับลูกค้า (Close Client Collaboration)** — ใส่ใจในทุกขั้นตอนและแนวทางการพัฒนาระบบ เพื่อให้มั่นใจว่างบประมาณและโซลูชันที่ได้จะตอบสนองเป้าหมายและความต้องการของลูกค้าอย่างแท้จริง\n- **ผลิตภัณฑ์คุณภาพแบรนด์ IGENCO (Proprietary Innovation)** — วิจัยและพัฒนาผลิตภัณฑ์ระบบงานคอมพิวเตอร์ที่ได้มาตรฐาน เพื่อเป็นทางเลือกที่มีประสิทธิภาพในรูปแบบ Web Application คุณภาพสูง\n- **ความต่อเนื่องและยั่งยืนตามมาตรฐานสากล (Sustainability & Governance)** — ควบคุมคุณภาพตามมาตรฐาน ISO/IEC 29110 พร้อมดำเนินงานด้วยความซื่อสัตย์ โปร่งใส และสร้างความไว้วางใจระยะยาว":
      "- **Close Client Collaboration** — We care about every step of system development, so the budget and solution truly meet the client's goals and needs.\n- **Proprietary Innovation (IGENCO-brand products)** — We research and develop standards-compliant business software, offering an efficient choice in the form of high-quality web applications.\n- **Sustainability & Governance** — We control quality under ISO/IEC 29110 and work with honesty and transparency to build long-term trust.",
    "องค์กรที่เกิดขึ้นมาพร้อมกับ \"การรองรับการเปลี่ยนแปลง\"":
      "A company built to \"embrace change\"",
    "โลกแห่งเทคโนโลยีสมัยใหม่มักจะมาพร้อมกับความเปลี่ยนแปลงใหม่ ๆ เสมอ **ไอเจนโก้** จึงเป็นบริษัทฯ ที่เกิดขึ้นมาพร้อมกับความเปลี่ยนแปลง และเหตุผลหลักที่กำหนดความเป็นตัวตนของไอเจนโก้อยู่บนหลักการ **“รองรับการเปลี่ยนแปลง”**\n\nและด้วยความที่กลุ่มผู้ก่อตั้งเป็น **Technical Guys** ในวงการไอทีมานาน และกล้าที่จะเปลี่ยนทัศนคติในการทำงานจากการยึดติดกับความสำเร็จจากรูปแบบบริษัทไอทีใหญ่ ปรับเปลี่ยนมาเป็นซอฟต์แวร์เฮาส์ขนาดกลาง เปลี่ยนกระบวนการคิด จากการใช้กรอบใหญ่มากำหนดวิธีการปฏิบัติงาน มาเป็นแนวทางใหม่ซึ่งเน้นตอบสนองต่อการเปลี่ยนแปลงทั้งทางด้านเทคโนโลยีและความต้องการของลูกค้า\n\nและเพื่อให้ตอบสนองต่อโลกไอทีสมัยใหม่ เราจึงต้องการรักษาให้บริษัทคงอยู่ในแนวคิด **“Small & Smart”**\n\n- **SMALL (บ้านหลังที่สอง & ความคล่องตัว)** — เป็นบริษัทขนาดไม่ใหญ่มาก เปรียบเสมือนบ้านหลังที่สองของทีมงาน มีความรวดเร็วในการตัดสินใจ และสามารถตอบสนองต่อการเปลี่ยนแปลงได้ในทันท่วงที\n- **SMART (ค่านิยมหลักขององค์กร)** — ความสมาร์ทขององค์กร ไม่ใช่แค่ใครคนใดคนหนึ่ง แต่คือความสมาร์ทของชาวไอเจนโก้ทุกคน ผ่านการสร้างพลังร่วม คุณธรรม ความรับผิดชอบ และความโปร่งใส":
      "The world of modern technology always brings change. **IGENCO** was born alongside change, and the core idea that defines who we are is **\"embracing change\"**.\n\nOur founders are long-time **Technical Guys** in IT who dared to change their way of working: instead of holding on to the success model of big IT companies, they built a mid-sized software house. They moved away from big rigid frameworks that dictate how work is done, toward a new approach focused on responding to change in both technology and client needs.\n\nTo keep up with the modern IT world, we want the company to stay true to the **\"Small & Smart\"** idea.\n\n- **SMALL (a second home & agility)** — A company that is not too big, like a second home for the team, with fast decisions and the ability to respond to change right away.\n- **SMART (our core values)** — Being smart is not about any one person, but about every member of IGENCO, through synergy, integrity, responsibility and transparency.",
    "ค่านิยม 5 เสาหลัก (S - M - A - R - T)":
      "Our 5 core values (S - M - A - R - T)",
    "บริษัทฯ ได้กำหนดค่านิยมหลักของธุรกิจ (Core Value) เพื่อให้บริษัทบรรลุเป้าหมาย ด้วยความถูกต้องและสอดคล้องกับแนวทางการดำเนินธุรกิจ วันนี้เราเป็นบริษัทขนาดไม่ใหญ่มาก (Small) องค์กรจึงเปรียบเสมือนบ้านหลังที่สองของทีมงาน มีความรวดเร็วในการตัดสินใจ และมีค่านิยมหลักคือ **(SMART)**\n\n- **S — Synergy (การสร้างพลังร่วมและการทำงานเป็นทีม):** ความรู้สึกร่วมเป็นส่วนหนึ่งของทีมและบริษัท ความร่วมมือร่วมใจ ความสามัคคี การประสานและผนึกกำลังโดยผ่านกระบวนการทำงานเป็นทีม เพื่อขับเคลื่อนพันธกิจของบริษัทสู่เป้าหมายร่วมกัน\n- **M — Morality (ยึดมั่นในคุณธรรม):** ยึดมั่นในหลักความถูกต้อง ความดีงาม ความเสียสละ และจรรยาบรรณในการประกอบวิชาชีพ เพื่อสร้างความน่าเชื่อถือและความภาคภูมิใจในผลงานที่ส่งมอบ\n- **A — Accountability (มีความรับผิดชอบต่อผลการปฏิบัติงานตามหน้าที่):** เข้าใจถึงสิทธิและหน้าที่ มีความสำนึกและความรับผิดชอบต่อสังคม ใส่ใจปัญหาและมีแนวทางในการบริหารจัดการปัญหาอย่างมืออาชีพ เคารพในความคิดเห็นของผู้อื่น รวมทั้งการเปิดโอกาสและการพร้อมที่จะถูกตรวจสอบและประเมินผล\n- **R — Responsibility (เข้าใจในภาระหน้าที่ สิ่งที่ต้องรับผิดชอบ):** ปฏิบัติงานด้วยความสำนึกในหน้าที่อย่างเต็มความสามารถ จริงใจ ซื่อสัตย์และเข้าใจในสิ่งที่ต้องรับผิดชอบต่อตนเอง ทีมงาน และลูกค้า\n- **T — Transparency (ความโปร่งใสในการทำงาน):** มีการเปิดเผยข้อมูลอย่างโปร่งใส สามารถตรวจสอบได้ทุกขั้นตอน และมีระบบการทำงานที่ชัดเจนตามมาตรฐานสากล":
      "We have set our core business values so that the company reaches its goals in the right way and in line with how we do business. Today we are a company that is not too big (Small), so the company is like a second home for the team, with fast decisions, and our core values are **(SMART)**.\n\n- **S — Synergy (team spirit and teamwork):** A sense of belonging to the team and the company, cooperation, unity, and joining forces through teamwork to move the company's mission toward shared goals.\n- **M — Morality (integrity):** Holding to what is right and good, self-sacrifice and professional ethics, to build trust and pride in the work we deliver.\n- **A — Accountability (owning the results of our work):** Understanding rights and duties, being aware of our responsibility to society, caring about problems and handling them professionally, respecting the opinions of others, and being open to review and evaluation.\n- **R — Responsibility (understanding our duties):** Working with a full sense of duty, sincerity and honesty, and understanding what we are responsible for to ourselves, our team and our clients.\n- **T — Transparency (openness in our work):** Sharing information openly, being auditable at every step, and working with clear systems to international standards.",
    "ร่วมงานกับ บริษัท ไอเจนโก้ จำกัด (IGENCO)":
      "Join IGENCO Co., Ltd.",
    "บริษัท ไอเจนโก้ จำกัด ต้องการผู้ร่วมงานที่มีความสามารถและชอบความท้าทายในการทำงานและแสวงหาความก้าวหน้าเพื่อร่วมพัฒนาและเจริญเติบโตไปพร้อมกับบริษัท โดยผู้มีความสนใจสมัครงาน สามารถติดต่อส่ง e-mail มาที่ [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th) โดยไม่จำเป็นต้องเสียค่าใช้จ่ายในการเดินทางมาที่บริษัท ตำแหน่งดังต่อไปนี้":
      "IGENCO Co., Ltd. is looking for capable people who enjoy a challenge and want to grow along with the company. If you are interested, send your application by email to [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th). There is no need to travel to our office. Open positions:",
    "**หน้าที่ความรับผิดชอบ**\n1. รับผิดชอบต่อนโยบายของบริษัท ในการดำเนินการ Project management และ financial management\n2. รับผิดชอบต่องานที่สัญญาไว้กับลูกค้า ซึ่งเกี่ยวข้องกับ คุณภาพงานตาม scope และ เวลาที่กำหนดการส่งมอบ\n3. รับผิดชอบต่อการออกแบบ และ บริหารจัดการทีมงานในโครงการ ให้เกิดศักยภาพสูงสุด\n4. บริการจัดการโครงการโดยการใช้ข้อมูลต่างๆ มาประกอบการทำ Strategic Plan, Action Plan และ Implementation Plan\n5. บริหารและกำหนดงบประมาณ อัตรากำลัง ให้สอดคล้องกันตามแผนการดำเนินงานของโครงการภายใต้งบประมาณและคุณภาพงานตาม Scope\n6. ควบคุม ตรวจสอบ และติดตามการดำเนินงาน อย่างใกล้ชิดตามแผนการดำเนินงานของโครงการ\n7. บริหารจัดการความเปลี่ยนแปลงด้านความต้องการ และสภาพแวดล้อมในการดำเนินงาน\n8. ควบคุม ตรวจสอบ การดำเนินงานทุกขั้นตอนให้ได้สินค้าหรือบริการที่มีคุณภาพงานตาม scope และ เวลาที่กำหนดการส่งมอบ และลูกค้าได้รับความพึงพอใจ\n9. แก้ไขปัญหา รวมทั้งข้อขัดแย้งต่าง ๆ ของทีมงานและลูกค้า\n10. วิเคราะห์ความเสี่ยง พยากรณ์ความสำเร็จของงานด้วยการวิเคราะห์ข้อมูลที่เกิดขึ้นจริงเทียบกับแผน\n11. นำเสนอ ประเมินผล และสรุปผลการดำเนินงานโครงการ พร้อมทั้งแนวทางในการปรับปรุงงานให้ดีขึ้น ฯลฯ\n\n**คุณสมบัติของผู้สมัคร**\n1. จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง\n2. ประสบการณ์ในสายงานที่เกี่ยวข้อง ไม่น้อยกว่า 5 ปี\n3. ประสบการณ์ในการบริหารโครงการขนาดกลางขึ้นไป ไม่น้อยกว่า 2 ปี\n4. ความสามารถในการสร้างสัมพันธ์ที่ดีต่อผู้อื่นและทีมงาน\n5. มีความสามารถในการเป็นผู้นำ เพื่อนำและกำหนดทิศทางให้กับทีมงาน\n6. มีความสามารถในการวิเคราะห์สถานการณ์ต่างๆ\n7. มีความสามารถในการตัดสินใจเพื่อแก้ไขปัญหาให้ดีที่สุด\n8. มีความสามารถในการนำเสนอทางเลือกที่เหมาะสม ให้กับลูกค้า\n9. มีความรอบคอบ และชัดเจน ในการปฏิบัติหน้าที่\n10. มีความสามารถในการพัฒนาตนเองและผู้อื่น\n11. มีทักษะในการติดต่อสื่อสาร และประสานงานกับหน่วยงานทั้งภายในและภายนอก\n12. พูด อ่าน เขียน สื่อสารภาษาอังกฤษ ได้":
      "**Responsibilities**\n1. Carry out company policy on project management and financial management\n2. Deliver what was agreed with the client: work quality within scope and on the agreed delivery dates\n3. Design and manage the project team to reach its full potential\n4. Manage projects using available information to build the Strategic Plan, Action Plan and Implementation Plan\n5. Manage and set budget and headcount in line with the project plan, within budget and the quality required by the scope\n6. Control, review and closely follow progress against the project plan\n7. Manage changes in requirements and in the working environment\n8. Control and review every step so the product or service meets the scope, is delivered on time and satisfies the client\n9. Resolve problems and conflicts within the team and with clients\n10. Analyze risks and forecast project success by comparing actual data with the plan\n11. Present, evaluate and summarize project results, with ways to improve, etc.\n\n**Requirements**\n1. Bachelor's degree or higher in Computer Science, Computer Engineering or a related field\n2. At least 5 years of experience in a related field\n3. At least 2 years of experience managing medium-sized or larger projects\n4. Good at building relationships with others and the team\n5. Leadership skills to guide and set direction for the team\n6. Able to analyze situations\n7. Able to make decisions that best solve problems\n8. Able to present suitable options to clients\n9. Careful and clear at work\n10. Able to develop yourself and others\n11. Good communication and coordination skills with internal and external parties\n12. Able to speak, read and write English",
    "**หน้าที่ความรับผิดชอบ**\n1. รวบรวม และค้นหา ข้อมูลและความต้องการของลูกค้า เพื่อใช้ในการออกแบบระบบ\n2. ตกลงกับลูกค้า เพื่อหา Scope of work / Scope of Business Requirement\n3. ออกแบบ และ สร้างแบบจำลอง การทำงานของระบบในรูปแบบ Prototype เพื่อนำมาออกแบบระบบการทำงาน และฐานข้อมูลของระบบ\n4. จัดแสดง การทำงานของ Prototype ให้กับลูกค้าและทีมงาน\n5. แสดงผล หรือ ถ่ายทอดการออกแบบ ลงในรูปแบบเอกสารเพื่อส่งให้กับทีมงาน\n6. อบรมและถ่ายทอดการออกแบบให้ทีมพัฒนา เพื่อให้เกิดความเข้าใจในการทำงาน\n7. เสนอแผนการพัฒนาระบบ (Project Plan) ที่เหมาะสม เพื่อใช้ปฏิบัติงานภายในทีมงานที่เกี่ยวข้อง\n8. ควบคุม ดูแลการทำงานของทีมพัฒนา ให้ผลิตผลงานที่ถูกต้อง ตรงตามการออกแบบ และตรงตามเวลาที่กำหนด\n9. จัดการ ทดสอบการทำงานของระบบในรูปแบบ System test และ Integration test\n10. ดูแล การทดสอบระบบจากลูกค้าแบบ Quality Assurance\n11. ดูแล อบรม และถ่ายทอดการทำงานให้ลูกค้า เพื่อการทดสอบแบบ User Acceptance Test\n12. ดูแล การอบรมการใช้งานระบบให้กับลูกค้า (User and System Training)\n13. ดูแล การบำรุงรักษาระบบในช่วงของ Maintenance Period ตลอดจนการแก้ไขข้อผิดพลาดที่พบ\n14. จัดทำเอกสารที่เกี่ยวข้องกับการออกแบบระบบต่างๆ เช่น Requirement Specification, Data Dictionary, ER-Diagram, UML, Program Specification เป็นต้น\n15. ควบคุม ดูแล การติดตั้งระบบ (Deployment) พร้อมทั้งร่วมทดสอบระบบบน Production กับลูกค้า\n16. ดูแล และจัดการ Resource ที่มี ให้ทำงานที่เหมาะสม และ ทำงานร่วมกันได้อย่างราบรื่น รวมทั้งลดความขัดแย้งที่เกิดขึ้นภายในทีมงาน\n17. เป็นที่ปรึกษาการทำงานให้กับทีมงาน ดูแล และอบรม ความรู้ที่เกี่ยวข้องให้กับทีมงานได้\n18. หากชำนาญภาษา ASP.NET (C#) เขียนได้ทั้ง Windows / Web Application จะพิจารณา เป็นพิเศษ\n\n**คุณสมบัติของผู้สมัคร**\n1. เพศชาย/หญิง อายุไม่ต่ำกว่า 28 ปี\n2. จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง\n3. มีประสบการณ์ด้านการออกแบบและวิเคราะห์ระบบงาน ไม่ต่ำกว่า 3 ปี\n4. มีความเชี่ยวชาญการออกแบบระบบธุรกิจในระดับทั่วไป General Business\n5. มีความชำนาญในการรวบรวม และค้นหา ข้อมูลและความต้องการของลูกค้า เพื่อใช้ในการออกแบบระบบ\n6. มีความรู้การใช้งานฐานข้อมูล RDBMS เช่น MS SQL, Oracle\n7. มีความอดทนและความรับผิดชอบในการทำงานภายใต้ภาวะกดดันสูงได้\n8. มีความกระตือรือร้นในการเรียนรู้เทคนิคและเทคโนโลยีใหม่ ๆ ตลอดเวลา":
      "**Responsibilities**\n1. Gather and research client information and requirements for system design\n2. Agree the Scope of work / Scope of Business Requirement with the client\n3. Design and build a working prototype of the system, used to design the workflow and the database\n4. Demonstrate the prototype to the client and the team\n5. Document the design and hand it over to the team\n6. Train the development team on the design so they understand the work\n7. Propose a suitable Project Plan for the teams involved\n8. Supervise the development team so the work is correct, matches the design and is on time\n9. Organize System tests and Integration tests\n10. Look after client Quality Assurance testing\n11. Train and support the client for User Acceptance Test\n12. Run user and system training for the client (User and System Training)\n13. Look after system maintenance during the Maintenance Period and fix defects found\n14. Prepare design documents such as Requirement Specification, Data Dictionary, ER-Diagram, UML and Program Specification\n15. Supervise deployment and test the system on Production with the client\n16. Manage resources so people do suitable work and work together smoothly, and reduce conflict within the team\n17. Act as an advisor to the team and train them in the related knowledge\n18. Skill in ASP.NET (C#) for both Windows and web applications is a plus\n\n**Requirements**\n1. Any gender, aged 28 or over\n2. Bachelor's degree or higher in Computer Science, Computer Engineering or a related field\n3. At least 3 years of experience in system design and analysis\n4. Expertise in designing general business systems\n5. Skilled at gathering and researching client information and requirements for system design\n6. Knowledge of RDBMS databases such as MS SQL and Oracle\n7. Patient, responsible and able to work under high pressure\n8. Always eager to learn new techniques and technologies",
    "**หน้าที่ความรับผิดชอบ**\n1. พัฒนาระบบ (Develop and Program) ในเชิงสถาปัตยกรรม N-Tiers (PT - MT - DT)\n2. พัฒนา Software ด้วยหลักการ Algorithm, Validation, และ Debugging Concept\n3. ทำความเข้าใจระบบที่ Designer (SA, ASA, SI etc) ได้ออกแบบไว้\n4. ทดสอบระบบที่พัฒนาขึ้นด้วย Unit Testing\n5. ทำเอกสารที่เกี่ยวข้องได้ เช่น Test Case, Technical Specification, Technical Flow\n6. ประสานงาน/ แสดงผลงาน/ รายงานสถานะความคืบหน้าของงาน ต่อหัวหน้าทีมที่รับผิดชอบ\n\n**คุณสมบัติของผู้สมัคร**\n1. เพศชาย/หญิง อายุไม่เกิน 30 ปี\n2. จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง\n3. Programmer มีประสบการณ์ 0-2 ปีขึ้นไปในการพัฒนา Software\n4. Programmer Analyst มีประสบการณ์ 2 ปีขึ้นไปในการพัฒนา Software\n5. มีความรู้การใช้งานฐานข้อมูล RDBMS เช่น MS SQL, Oracle\n6. มีความอดทนและความรับผิดชอบในการทำงานภายใต้ภาวะกดดันสูงได้\n7. มีความกระตือรือร้นในการเรียนรู้เทคนิคและเทคโนโลยีใหม่ ๆ ตลอดเวลา\n8. หากชำนาญภาษา PHP, ASP.NET (C#) เขียนได้ทั้ง Windows / Web Application จะพิจารณา เป็นพิเศษ":
      "**Responsibilities**\n1. Develop and program systems in an N-Tier architecture (PT - MT - DT)\n2. Develop software using algorithm, validation and debugging concepts\n3. Understand the system as designed by the designers (SA, ASA, SI etc.)\n4. Test the systems you build with unit testing\n5. Write related documents such as Test Case, Technical Specification and Technical Flow\n6. Coordinate, demonstrate and report progress to your team lead\n\n**Requirements**\n1. Any gender, aged 30 or under\n2. Bachelor's degree or higher in Computer Science, Computer Engineering or a related field\n3. Programmer: 0-2 years or more of software development experience\n4. Programmer Analyst: 2 years or more of software development experience\n5. Knowledge of RDBMS databases such as MS SQL and Oracle\n6. Patient, responsible and able to work under high pressure\n7. Always eager to learn new techniques and technologies\n8. Skill in PHP or ASP.NET (C#) for both Windows and web applications is a plus",
    "**คุณสมบัติของผู้สมัคร / หน้าที่ความรับผิดชอบ**\n1. วุฒิการศึกษา ปวส.-ปริญญาตรี\n2. ประสบการณ์ 0-2 ปี\n3. มีความรู้ เกี่ยวกับคอมพิวเตอร์ และสามารถติดตั้ง Windows และแก้ปัญหาเบื้องต้นได้\n4. สามารถแก้ไขปัญหาเบื้องต้นเกี่ยวกับ Printer fax และอุปกรณ์ IT อื่นๆ\n5. มีความรู้ สามารถใช้ Microsoft Office, Windows Server, Software ต่างๆ\n6. มีความรู้พื้นฐาน Network จะพิจารณาเป็นพิเศษ\n7. มีความกระตือรือร้น คิดสร้างสรรค์ และมนุษยสัมพันธ์ดี ชอบเรียนรู้สิ่งใหม่ๆ":
      "**Requirements / Responsibilities**\n1. Vocational diploma (High Vocational Certificate) to bachelor's degree\n2. 0-2 years of experience\n3. Computer knowledge, able to install Windows and fix basic problems\n4. Able to fix basic problems with printers, fax machines and other IT equipment\n5. Able to use Microsoft Office, Windows Server and other software\n6. Basic network knowledge is a plus\n7. Enthusiastic, creative, good with people and keen to learn new things",
    "สวัสดิการที่พนักงานจะได้รับ":
      "Employee benefits",
    "- 1. การรักษาพยาบาล ประกันสุขภาพ ประกันชีวิต ประกันอุบัติเหตุ\n- 2. การตรวจสุขภาพประจำปี ฉีดวัคซีนป้องกันโรคที่อันตรายต่างๆ\n- 3. กิจกรรมส่งเสริมคุณภาพชีวิต งานปีใหม่, สัมมนาประจำปีของบริษัทฯ\n- 4. การฝึกอบรม/สัมมนา/พัฒนาความรู้\n- 5. ทุนการศึกษา (Scholarship)\n- 6. เงินช่วยเหลือเฉพาะกิจ (Special Contribution)\n- 7. กองทุนสำรองเลี้ยงชีพ\n- 8. โบนัส":
      "- 1. Medical care, health insurance, life insurance and accident insurance\n- 2. Annual health check and vaccinations against serious diseases\n- 3. Quality-of-life activities: New Year party and annual company seminar\n- 4. Training, seminars and skills development\n- 5. Scholarships\n- 6. Special contributions\n- 7. Provident fund\n- 8. Bonus",
    "ติดต่อสมัครงาน":
      "How to apply",
    "**ฝ่ายบุคคล:** คุณศิรประภา เพชรทิม\n**ที่อยู่:** บริษัท ไอเจนโก้ จำกัด เลขที่ 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210\n**Tel:** 0-2523-3559 | **Mobile:** 063-5254850\n**E-Mail:** [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th)":
      "**HR:** Siraprapa Phetthim\n**Address:** IGENCO Co., Ltd., 89/35 Ju Kiao Leng Building, 3rd floor, Vibhavadi Rangsit Road, Sanambin, Don Mueang, Bangkok 10210\n**Tel:** 0-2523-3559 | **Mobile:** 063-5254850\n**E-Mail:** [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th)",
    "เอกสารการคุ้มครองข้อมูลส่วนบุคคล (PDPA Documents)":
      "Personal data protection documents (PDPA Documents)",
    "บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่าน เพื่อให้ท่านมั่นใจว่าข้อมูลส่วนบุคคลของท่านจะได้รับความคุ้มครองตาม **พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)**\n\n- [นโยบายการคุ้มครองข้อมูลส่วนบุคคล (Privacy Policy) — PDF](https://igenco.co.th/attactment/pdpa/02-privacyPolicy.pdf)\n- [แบบคำร้องขอใช้สิทธิของเจ้าของข้อมูลส่วนบุคคล — PDF](https://igenco.co.th/attactment/pdpa/09-privacyPolicy.pdf)\n- [คำประกาศเกี่ยวกับความเป็นส่วนตัวในการใช้กล้องวงจรปิด (CCTV Privacy Notice) — PDF](https://igenco.co.th/attactment/pdpa/12-privacyPolicy.pdf)\n- [คำประกาศเกี่ยวกับความเป็นส่วนตัวสำหรับผู้สมัครงานและผู้ปฏิบัติงาน — PDF](https://igenco.co.th/attactment/pdpa/15-privacyPolicy.pdf)":
      "IGENCO Co., Ltd. takes the protection of your personal data seriously, so you can be confident that your data is protected under the **Personal Data Protection Act B.E. 2562 (2019) (PDPA)**. The documents below are in Thai.\n\n- [Privacy Policy — PDF](https://igenco.co.th/attactment/pdpa/02-privacyPolicy.pdf)\n- [Data subject request form — PDF](https://igenco.co.th/attactment/pdpa/09-privacyPolicy.pdf)\n- [CCTV Privacy Notice — PDF](https://igenco.co.th/attactment/pdpa/12-privacyPolicy.pdf)\n- [Privacy notice for job applicants and staff — PDF](https://igenco.co.th/attactment/pdpa/15-privacyPolicy.pdf)",
    "1. ข้อมูลส่วนบุคคลที่เราเก็บรวบรวม":
      "1. Personal data we collect",
    "บริษัทฯ อาจเก็บรวบรวมข้อมูลส่วนบุคคลของท่านเมื่อท่านใช้งานเว็บไซต์ ติดต่อสอบถาม หรือใช้บริการระบบของเรา ได้แก่:\n\n- **ข้อมูลการระบุตัวตน** เช่น ชื่อ-นามสกุล, ตำแหน่ง, ชื่อองค์กร หรือหน่วยงาน\n- **ข้อมูลการติดต่อ** เช่น หมายเลขโทรศัพท์, ที่อยู่อีเมล, ที่อยู่สถานที่ทำงาน\n- **ข้อมูลทางเทคนิค** เช่น IP Address, ชนิดเบราว์เซอร์, คุกกี้ และประวัติการเข้าชมเว็บไซต์":
      "We may collect your personal data when you use our website, contact us or use our systems, including:\n\n- **Identity data** such as name, job title, and organization or agency name\n- **Contact data** such as phone number, email address and work address\n- **Technical data** such as IP address, browser type, cookies and website browsing history",
    "2. วัตถุประสงค์ในการเก็บรวบรวมและใช้ข้อมูล":
      "2. Why we collect and use data",
    "- เพื่อการติดต่อประสานงาน ตอบข้อซักถาม และให้คำปรึกษาด้านระบบเทคโนโลยีสารสนเทศ\n- เพื่อจัดทำข้อเสนอโครงการ สัญญา และการส่งมอบงานบริการตามมาตรฐานสากล\n- เพื่อปรับปรุงประสิทธิภาพเว็บไซต์และความปลอดภัยของระบบสารสนเทศ\n- เพื่อปฏิบัติตามข้อกำหนดของกฎหมายและหน่วยงานกำกับดูแลที่เกี่ยวข้อง":
      "- To contact you, answer questions and advise on information technology systems\n- To prepare project proposals and contracts, and deliver services to international standards\n- To improve website performance and information system security\n- To comply with the law and the relevant regulators",
    "3. สิทธิของเจ้าของข้อมูลส่วนบุคคลและการติดต่อ":
      "3. Your rights as a data subject and how to contact us",
    "ท่านมีสิทธิขอเข้าถึง ขอรับสำเนา ขอแก้ไขให้ถูกต้อง ขอให้ลบหรือระงับการใช้ข้อมูลส่วนบุคคลของท่านได้ตามที่กฎหมาย PDPA กำหนด รวมถึงสามารถศึกษารายละเอียด [นโยบายการใช้คุกกี้ (Cookie Policy)](/cookie-policy) เพิ่มเติมได้\n\n**ติดต่อเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล:** บริษัท ไอเจนโก้ จำกัด โทร `0-2523-3559`":
      "You have the right to access, get a copy of, correct, delete or restrict the use of your personal data as the PDPA allows. You can also read our [Cookie Policy](/cookie-policy) for more details.\n\n**Contact our data protection officer:** IGENCO Co., Ltd., tel `0-2523-3559`",
    "ข้อมูลสำนักงานใหญ่ บริษัท ไอเจนโก้ จำกัด (IGENCO)":
      "Head office of IGENCO Co., Ltd.",
    "**ที่อยู่:** เลขที่ 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210\n**เบอร์โทรศัพท์:** 0-2523-3559 (ต่อ 2), 0-2523-3560 (ต่อ 1), 063-525-4850 (ฝ่ายขาย)\n**เลขประจำตัวผู้เสียภาษี:** 0115553003741\n**เวลาเปิดทำการ:** วันจันทร์ - วันศุกร์ เวลา 08:30 - 17:30 น. (แนะนำให้นัดหมายล่วงหน้าเพื่อเตรียมห้องประชุมและทีมผู้เชี่ยวชาญสาธิตระบบ)":
      "**Address:** 89/35 Ju Kiao Leng Building, 3rd floor, Vibhavadi Rangsit Road, Sanambin, Don Mueang, Bangkok 10210\n**Phone:** 0-2523-3559 (ext. 2), 0-2523-3560 (ext. 1), 063-525-4850 (sales)\n**Tax ID:** 0115553003741\n**Office hours:** Monday - Friday, 08:30 - 17:30 (please book ahead so we can prepare a meeting room and a specialist team to demo the system)",
    "แผนที่เส้นทางเข้าสู่อาคารจูเคี่ยวเล้ง บริษัท ไอเจนโก้ จำกัด":
      "Map to the Ju Kiao Leng Building, IGENCO Co., Ltd.",
    "แผนที่ภาพเส้นทางเข้าสู่อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต":
      "Route map to the Ju Kiao Leng Building, 3rd floor, Vibhavadi Rangsit Road",
    "แนวทางสังเกตการเดินทางเข้าสู่อาคาร (Step-by-Step)":
      "How to find the building (step by step)",
    "- **Step 01 · เดินทางบนถนนวิภาวดีรังสิต (ขาออก):** มุ่งหน้าไปทางสนามบินดอนเมือง / รังสิต สังเกตป้ายบอกทางสะพานกลับรถเข้าฐานทัพอากาศ\n- **Step 02 · ชิดซ้ายขึ้นสะพานกลับรถ:** ชิดซ้ายขึ้นสะพานกลับรถเข้าฐานทัพอากาศ (Air Force Base U-Turn Bridge)\n- **Step 03 · ผ่านประตูทางเข้าฐานทัพอากาศ / จุดกลับรถ:** เลี้ยวตามแนวเส้นทางลูกศร เข้าสู่แนวกลุ่มอาคารสำนักงาน\n- **Step 04 · ถึงอาคารจูเคี่ยวเล้ง ชั้น 3:** อาคารเลขที่ 89/35 ชั้น 3 สังเกตป้ายบริษัท ไอเจนโก้ จำกัด มีที่จอดรถสำหรับผู้มาติดต่อ":
      "- **Step 01 · Drive on Vibhavadi Rangsit Road (outbound):** Head toward Don Mueang Airport / Rangsit and look for the sign to the U-turn bridge into the Air Force Base.\n- **Step 02 · Keep left onto the U-turn bridge:** Keep left and take the Air Force Base U-Turn Bridge.\n- **Step 03 · Pass the Air Force Base entrance / U-turn point:** Follow the arrows into the office building area.\n- **Step 04 · Arrive at the Ju Kiao Leng Building, 3rd floor:** Building no. 89/35, 3rd floor. Look for the IGENCO Co., Ltd. sign. Visitor parking is available.",
    "คำแนะนำการเดินทางด้วยขนส่งสาธารณะและรถยนต์":
      "Getting here by public transport and car",
    "- **รถไฟฟ้าสายสีแดง (SRT Red Line):** ลงสถานีดอนเมือง (Don Mueang Station) ต่อรถสาธารณะตามแนวถนนวิภาวดีรังสิตเพียง 5 นาที\n- **ใกล้สนามบินนานาชาติดอนเมือง:** เดินทางสะดวก อยู่ใกล้ท่าอากาศยานดอนเมือง เหมาะสำหรับการประสานงานและการเดินทางจากต่างจังหวัด\n- **รถโดยสารประจำทาง (ขสมก.):** สาย 29, 59, 95ก, 504, 510, 555 หรือรถตู้สายรังสิต-จตุจักร วิ่งผ่านหน้าอาคาร\n- **รถยนต์ส่วนบุคคล:** เดินทางบนถนนวิภาวดีรังสิต (ฝั่งขาออก มุ่งหน้าดอนเมือง/รังสิต) มีลานจอดรถรองรับผู้มาติดต่อภายในอาคาร":
      "- **SRT Red Line:** Get off at Don Mueang Station, then take public transport along Vibhavadi Rangsit Road for just 5 minutes.\n- **Near Don Mueang International Airport:** Easy to reach and close to Don Mueang Airport, convenient for visitors from other provinces.\n- **City buses (BMTA):** Lines 29, 59, 95ก, 504, 510, 555, or the Rangsit-Chatuchak vans, pass in front of the building.\n- **By car:** Drive on Vibhavadi Rangsit Road (outbound toward Don Mueang / Rangsit). Visitor parking is available in the building.",
  },
  zh: {
    "CONSULTATION & INQUIRY // ติดต่อสอบถาม":
      "CONSULTATION & INQUIRY // 联系咨询",
    "ติดต่อสอบถามหรือ":
      "联系我们或",
    "ขอคำปรึกษา":
      "获取咨询",
    "ยินดีให้คำปรึกษาด้านการวางระบบสารสนเทศระดับองค์กร การพัฒนาซอฟต์แวร์ตามสั่ง และการนำเทคโนโลยีดิจิทัลมาเพิ่มประสิทธิภาพการทำงาน สามารถกรอกแบบฟอร์มด้านล่าง หรือติดต่อโดยตรงผ่านช่องทางต่าง ๆ ได้ทันที":
      "我们乐于为您提供企业级信息系统规划、定制软件开发以及运用数字技术提升工作效率等方面的咨询。您可以填写下方表单，或通过以下任一渠道直接与我们联系。",
    "ช่องทางการติดต่อโดยตรง":
      "直接联系渠道",
    "เบอร์โทรศัพท์สำนักงาน":
      "办公室电话",
    "ชั้น 2":
      "2 楼",
    "ชั้น 3":
      "3 楼",
    "สายด่วน":
      "热线",
    "อีเมลสำหรับติดต่อ":
      "联系邮箱",
    "เวลาทำการสำหรับติดต่อ:":
      "工作时间：",
    "วันจันทร์ - วันศุกร์ เวลา 08:30 - 17:30 น. (หยุดวันเสาร์-อาทิตย์ และวันหยุดนักขัตฤกษ์)":
      "周一至周五 08:30 - 17:30（周六、周日及法定节假日休息）",
    "ตำแหน่งที่ตั้งและแผนที่สำนักงาน":
      "办公地点与地图",
    "อาคารจูเคี่ยวเล้ง ชั้น 3 ใกล้สนามบินดอนเมือง":
      "Ju Kiao Leng 大厦 3 楼，靠近廊曼机场",
    "89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210":
      "曼谷廊曼区 Sanambin 分区 Vibhavadi Rangsit 路 89/35 号 Ju Kiao Leng 大厦 3 楼，邮编 10210",
    "มาตรฐานวิศวกรรมซอฟต์แวร์สากล **ISO/IEC 29110:2011**":
      "国际软件工程标准 **ISO/IEC 29110:2011**",
    "ที่ปรึกษาขึ้นทะเบียนกระทรวงการคลัง (ประเภทนิติบุคคล 4232 ระดับ 2)":
      "泰国财政部注册顾问（法人类别 4232，二级）",
    "ได้รับการส่งเสริมการลงทุนจากสำนักงาน **BOI**":
      "获 **BOI** 投资促进",
    "กรอกแบบฟอร์มขอรับคำปรึกษา":
      "填写咨询申请表",
    "กรุณากรอกข้อมูลของท่านเพื่อให้ทีมผู้เชี่ยวชาญเตรียมข้อมูลและติดต่อกลับได้อย่างตรงจุด":
      "请填写您的信息，以便我们的专家团队提前准备并有针对性地回复您。",
    "ปรึกษาเรื่องทั่วไป / สนใจนำระบบไปใช้ในองค์กร":
      "一般咨询 / 有意在本单位使用系统",
    "Regist.ai (ระบบบริหารการลงทะเบียนอัจฉริยะ)":
      "Regist.ai（智能注册管理系统）",
    "HR.ai (ระบบบริหารทรัพยากรมนุษย์อัจฉริยะ)":
      "HR.ai（智能人力资源管理系统）",
    "iGenQ (ระบบบริหารคิวอัจฉริยะแบบ New Normal)":
      "iGenQ（新常态智能排队管理系统）",
    "Software OnDemand (บริการพัฒนาซอฟต์แวร์ตามสั่ง)":
      "Software OnDemand（定制软件开发服务）",
    "OutSource Service (บริการจัดหาทีมงานไอที)":
      "OutSource Service（IT 人员外包服务）",
    "iMme Application (แอปพลิเคชันระบบสั่งซื้อสินค้า)":
      "iMme Application（商品订购应用）",
    "i-RealEstate (ระบบบริหารอสังหาริมทรัพย์)":
      "i-RealEstate（房地产管理系统）",
    "iPOS (ระบบบริหารจุดขายหน้าร้าน)":
      "iPOS（门店收银管理系统）",
    "iSmartFlow (ระบบงานสารบรรณอิเล็กทรอนิกส์)":
      "iSmartFlow（电子公文系统）",
    "i-FinSoft (ระบบการเงินและบัญชี)":
      "i-FinSoft（财务会计系统）",
    "อื่นๆ / ขอใบเสนอราคา":
      "其他 / 索取报价",
    "ติดต่อสอบถามหรือ ขอคำปรึกษา - บริษัท ไอเจนโก้ จำกัด (IGENCO)":
      "联系我们或获取咨询 - IGENCO 有限公司",
    "ติดต่อสอบถามข้อมูลระบบซอฟต์แวร์ หรือขอรับคำปรึกษาด้านการพัฒนาระบบสารสนเทศองค์กรจากทีมผู้เชี่ยวชาญ บริษัท ไอเจนโก้ จำกัด มาตรฐานสากล ISO/IEC 29110 โทร 0-2523-3559":
      "咨询软件系统信息，或向 IGENCO 有限公司专家团队获取企业信息系统开发建议。ISO/IEC 29110 国际标准认证。电话 0-2523-3559",
    "หัวคอลัมน์":
      "列标题",
    "01 · การจัดตั้งและขอบเขตการให้บริการ":
      "01 · 公司成立与服务范围",
    "**บริษัท ไอเจนโก้ จำกัด หรือ IGENCO** จัดตั้งเมื่อวันที่ **15 มีนาคม 2553** โดยประกอบธุรกิจบริการให้คำปรึกษา พัฒนาระบบคอมพิวเตอร์และงานเครือข่ายด้านเทคโนโลยีสารสนเทศให้กับสถาบันและองค์กรต่าง ๆ ทั้งในภาคราชการ รัฐวิสาหกิจ สถาบันการศึกษา และภาคเอกชน\n\nขอบเขตการบริการครอบคลุมตั้งแต่การให้คำปรึกษา (IT Consultant), การพัฒนา (Software Development), การวางระบบคอมพิวเตอร์และเครือข่ายสารสนเทศ (IT Infrastructure) และแอพพลิเคชั่นทางธุรกิจ (Business Application)\n\nมุ่งเน้นการบริหารองค์กรภายใต้นโยบายการทำงานอย่างใกล้ชิดกับลูกค้า ใส่ใจทุกขั้นตอนของการพัฒนาระบบ เพื่อส่งมอบงานและบริการให้ลูกค้าอย่างเหนือความประทับใจ ควบคู่กับการพัฒนาผลิตภัณฑ์นวัตกรรมภายใต้แบรนด์ **\"IGENCO\"** ซึ่งเป็นระบบ Web Application ที่ได้รับการการันตีคุณภาพและความไว้วางใจอย่างต่อเนื่อง":
      "**IGENCO 有限公司**成立于 **2010 年 3 月 15 日**，为政府机关、国有企业、教育机构及私营企业等各类机构提供咨询、计算机系统开发及信息技术网络服务。\n\n服务范围涵盖 IT 咨询 (IT Consultant)、软件开发 (Software Development)、计算机与信息网络系统部署 (IT Infrastructure) 以及业务应用 (Business Application)。\n\n公司秉持与客户紧密合作的经营方针，用心对待系统开发的每一个环节，力求交付超越期望的成果与服务；同时以 **\"IGENCO\"** 品牌研发创新产品，这些 Web 应用系统的品质与可靠性持续获得认可。",
    "ภาพผู้บริหารและทีมงาน บริษัท ไอเจนโก้ จำกัด (IGENCO)":
      "IGENCO 有限公司管理层与团队",
    "ภาพกิจกรรมผู้บริหารและทีมงาน บริษัท ไอเจนโก้ จำกัด ณ สถานสงเคราะห์เด็กอ่อนปากเกร็ด ในวาระก้าวสู่ปีที่ 9 อย่างมั่นคง":
      "IGENCO 有限公司管理层与团队在 Pakkred 婴儿福利院开展活动，迎接公司稳步迈入第 9 年",
    "02 · ความเชี่ยวชาญของทีมงานและพันธมิตรระดับประเทศ":
      "02 · 团队专长与国家级合作伙伴",
    "ก่อตั้งจากการรวมตัวของทีมงานบุคลากรด้าน IT ที่มีความเชี่ยวชาญในการออกแบบและพัฒนาโปรแกรมระบบงาน การวิเคราะห์โครงสร้างระบบ การจัดการฐานข้อมูล รวมถึงการเป็นที่ปรึกษาโครงการเทคโนโลยีสารสนเทศทั้งในภาครัฐและเอกชนกว่า **100 ราย** ด้วยประสบการณ์มากกว่า **20 ปี**\n\nปัจจุบันบริษัทฯ เข้าร่วมกิจกรรมกับหน่วยงานหลักที่สนับสนุนการพัฒนาซอฟต์แวร์ของประเทศ ได้แก่ **สำนักงานส่งเสริมเศรษฐกิจดิจิทัล (depa)**, **เขตอุตสาหกรรมซอฟต์แวร์แห่งประเทศไทย (Software Park Thailand)**, **สมาคมอุตสาหกรรมซอฟแวร์ไทย (ATSI)** ตลอดจนพันธมิตรทางการค้า เพื่อยกระดับศักยภาพการพัฒนาและการบริการอย่างต่อเนื่อง":
      "公司由一支 IT 专业团队创立，团队擅长业务系统软件的设计与开发、系统架构分析和数据库管理，并曾为 **100 多家**政府与私营机构担任信息技术项目顾问，拥有 **20 年以上**的经验。\n\n目前，公司积极参与国家主要软件发展支持机构的活动，包括**泰国数字经济促进局 (depa)**、**泰国软件园 (Software Park Thailand)**、**泰国软件产业协会 (ATSI)** 以及各贸易合作伙伴，持续提升开发与服务能力。",
    "03 · มาตรฐานสากลและการรับรองจากภาครัฐ":
      "03 · 国际标准与政府认证",
    "บริษัทฯ ได้รับการส่งเสริมการลงทุนจาก **BOI** ในการประกอบธุรกิจพัฒนาระบบเทคโนโลยีสารสนเทศด้านซอฟต์แวร์ และได้รับการขึ้นทะเบียนที่ปรึกษาจากสำนักบริหารหนี้สาธารณะ กระทรวงการคลัง ประเภทนิติบุคคล **4232 ระดับ 2** สาขาเทคโนโลยีสารสนเทศและการสื่อสาร\n\nและเพื่อให้เกิดความมั่นใจสูงสุดในผลิตภัณฑ์และบริการ IGENCO ได้ผ่านการรับรองมาตรฐานด้าน Software Project Management และ Software Implementation Process ตามระบบบริหารคุณภาพ **ISO/IEC 29110** ในฐานะบริษัทเทคโนโลยีสัญชาติไทยอย่างแท้จริง":
      "公司获 **BOI** 对其软件信息技术系统开发业务的投资促进，并在泰国财政部公共债务管理办公室注册为信息与通信技术领域顾问（法人类别 **4232，二级**）。\n\n为让客户对产品与服务充满信心，IGENCO 已通过 **ISO/IEC 29110** 质量管理体系中软件项目管理 (Software Project Management) 与软件实施流程 (Software Implementation Process) 的认证，是一家真正的泰国本土科技企业。",
    "วิสัยทัศน์ (VISION)":
      "愿景 (VISION)",
    "**\"เป็นผู้นำในด้านพัฒนาและให้บริการด้วยระบบเทคโนโลยีสารสนเทศด้วยบริการที่เป็นเลิศตามมาตรฐานสากล ภายใต้บรรษัทภิบาล\"**\n\nบริษัท ไอเจนโก้ จำกัด ยึดมั่นในวิสัยทัศน์การเป็นผู้นำด้านเทคโนโลยีสารสนเทศ ที่ไม่เพียงมุ่งเน้นการสร้างสรรค์นวัตกรรมซอฟต์แวร์ที่ทันสมัยเท่านั้น แต่ยังให้ความสำคัญสูงสุดกับคุณภาพการบริการที่เป็นเลิศตามกรอบมาตรฐานสากล พร้อมทั้งดำเนินธุรกิจด้วยความซื่อสัตย์ โปร่งใส และมีธรรมาภิบาลในทุกมิติ":
      "**\"以卓越的国际标准服务，在良好公司治理下，成为信息技术系统开发与服务领域的领导者。\"**\n\nIGENCO 有限公司坚守成为信息技术领域领导者的愿景：不仅致力于打造现代化的软件创新，更将符合国际标准的卓越服务品质放在首位，并在各个方面以诚信、透明和良好治理的方式经营企业。",
    "ภาพสัญลักษณ์วิสัยทัศน์ นโยบายบริษัท ไอเจนโก้ จำกัด":
      "IGENCO 有限公司愿景示意图",
    "พันธกิจ 4 ประการแห่งการส่งมอบคุณค่า (MISSION)":
      "创造价值的 4 项使命 (MISSION)",
    "- **01. ให้บริการทางด้านการวิเคราะห์ ออกแบบ พัฒนาระบบงานคอมพิวเตอร์ด้วยเทคโนโลยีสารสนเทศที่ทันสมัย** — มุ่งมั่นสร้างสรรค์โซลูชันระบบงานที่ตอบสนองความต้องการในยุคดิจิทัล ด้วยสถาปัตยกรรมซอฟต์แวร์ที่ทันสมัย แม่นยำ และปลอดภัยสูง\n- **02. ปฏิบัติงานตามหลักวิชาการ ใช้ความรู้และประสบการณ์ที่เชี่ยวชาญของบุคลากรอย่างมืออาชีพ** — ดำเนินงานบนรากฐานของวิศวกรรมซอฟต์แวร์ที่ได้มาตรฐานสากล ผสานความเชี่ยวชาญของทีมงานที่มีประสบการณ์ในสายงาน IT มายาวนานกว่า 20 ปี\n- **03. ส่งมอบงานที่มีคุณภาพ สอดคล้องกับความต้องการของลูกค้า** — ยึดถือความพึงพอใจและความสำเร็จขององค์กรลูกค้าเป็นหัวใจสำคัญ ใส่ใจในทุกขั้นตอนเพื่อส่งมอบผลงานที่สร้างประโยชน์และคุณค่าอย่างแท้จริง\n- **04. ดำเนินกิจการด้วยความซื่อสัตย์และโปร่งใส โดยยึดหลักบรรษัทภิบาล** — ยึดมั่นในการกำกับดูแลกิจการที่ดี มีจริยธรรม โปร่งใส ตรวจสอบได้ เพื่อสร้างความมั่นคง ยั่งยืน และความไว้วางใจระยะยาวต่อผู้มีส่วนได้ส่วนเสียทุกฝ่าย":
      "- **01. 运用现代信息技术提供计算机系统的分析、设计与开发服务** — 以现代、精准、高安全性的软件架构，打造满足数字时代需求的解决方案。\n- **02. 遵循专业原则，以专业人员的知识与经验开展工作** — 以符合国际标准的软件工程为基础，结合在 IT 领域拥有 20 多年经验的团队专长。\n- **03. 交付符合客户需求的高质量成果** — 以客户机构的满意与成功为核心，用心对待每个环节，交付真正有益、有价值的成果。\n- **04. 秉持公司治理原则，诚信透明经营** — 坚持良好的公司治理，讲求道德、透明、可问责，与所有利益相关方建立稳定、可持续的长期信任。",
    "ปรัชญาการทำงานที่มุ่งเน้นลูกค้าและคุณภาพที่เหนือความประทับใจ":
      "以客户为中心、品质超越期望的工作理念",
    "- **การทำงานอย่างใกล้ชิดกับลูกค้า (Close Client Collaboration)** — ใส่ใจในทุกขั้นตอนและแนวทางการพัฒนาระบบ เพื่อให้มั่นใจว่างบประมาณและโซลูชันที่ได้จะตอบสนองเป้าหมายและความต้องการของลูกค้าอย่างแท้จริง\n- **ผลิตภัณฑ์คุณภาพแบรนด์ IGENCO (Proprietary Innovation)** — วิจัยและพัฒนาผลิตภัณฑ์ระบบงานคอมพิวเตอร์ที่ได้มาตรฐาน เพื่อเป็นทางเลือกที่มีประสิทธิภาพในรูปแบบ Web Application คุณภาพสูง\n- **ความต่อเนื่องและยั่งยืนตามมาตรฐานสากล (Sustainability & Governance)** — ควบคุมคุณภาพตามมาตรฐาน ISO/IEC 29110 พร้อมดำเนินงานด้วยความซื่อสัตย์ โปร่งใส และสร้างความไว้วางใจระยะยาว":
      "- **与客户紧密合作 (Close Client Collaboration)** — 用心对待系统开发的每个环节与方案，确保预算与解决方案真正满足客户的目标与需求。\n- **IGENCO 品牌优质产品 (Proprietary Innovation)** — 研发符合标准的业务软件，以高质量 Web 应用的形式提供高效选择。\n- **按国际标准持续发展 (Sustainability & Governance)** — 依据 ISO/IEC 29110 标准管控质量，以诚信透明的方式运营，建立长期信任。",
    "องค์กรที่เกิดขึ้นมาพร้อมกับ \"การรองรับการเปลี่ยนแปลง\"":
      "一家因\"拥抱变化\"而生的企业",
    "โลกแห่งเทคโนโลยีสมัยใหม่มักจะมาพร้อมกับความเปลี่ยนแปลงใหม่ ๆ เสมอ **ไอเจนโก้** จึงเป็นบริษัทฯ ที่เกิดขึ้นมาพร้อมกับความเปลี่ยนแปลง และเหตุผลหลักที่กำหนดความเป็นตัวตนของไอเจนโก้อยู่บนหลักการ **“รองรับการเปลี่ยนแปลง”**\n\nและด้วยความที่กลุ่มผู้ก่อตั้งเป็น **Technical Guys** ในวงการไอทีมานาน และกล้าที่จะเปลี่ยนทัศนคติในการทำงานจากการยึดติดกับความสำเร็จจากรูปแบบบริษัทไอทีใหญ่ ปรับเปลี่ยนมาเป็นซอฟต์แวร์เฮาส์ขนาดกลาง เปลี่ยนกระบวนการคิด จากการใช้กรอบใหญ่มากำหนดวิธีการปฏิบัติงาน มาเป็นแนวทางใหม่ซึ่งเน้นตอบสนองต่อการเปลี่ยนแปลงทั้งทางด้านเทคโนโลยีและความต้องการของลูกค้า\n\nและเพื่อให้ตอบสนองต่อโลกไอทีสมัยใหม่ เราจึงต้องการรักษาให้บริษัทคงอยู่ในแนวคิด **“Small & Smart”**\n\n- **SMALL (บ้านหลังที่สอง & ความคล่องตัว)** — เป็นบริษัทขนาดไม่ใหญ่มาก เปรียบเสมือนบ้านหลังที่สองของทีมงาน มีความรวดเร็วในการตัดสินใจ และสามารถตอบสนองต่อการเปลี่ยนแปลงได้ในทันท่วงที\n- **SMART (ค่านิยมหลักขององค์กร)** — ความสมาร์ทขององค์กร ไม่ใช่แค่ใครคนใดคนหนึ่ง แต่คือความสมาร์ทของชาวไอเจนโก้ทุกคน ผ่านการสร้างพลังร่วม คุณธรรม ความรับผิดชอบ และความโปร่งใส":
      "现代科技世界总是伴随着新的变化。**IGENCO** 正是一家伴随变化而诞生的公司，定义我们身份的核心理念就是**\"拥抱变化\"**。\n\n公司创始团队是在 IT 行业深耕多年的 **Technical Guys**，他们勇于改变工作观念：不再固守大型 IT 公司的成功模式，而是转型为中型软件公司；思维方式也从用宏大框架规定工作方法，转向注重响应技术与客户需求变化的新路径。\n\n为了适应现代 IT 世界，我们希望公司始终坚持 **\"Small & Smart\"** 的理念。\n\n- **SMALL（第二个家 & 灵活高效）** — 公司规模适中，就像团队的第二个家，决策迅速，能够及时应对变化。\n- **SMART（企业核心价值观）** — 企业的聪明不在于某一个人，而在于每一位 IGENCO 成员，体现在协作、诚信、责任与透明之中。",
    "ค่านิยม 5 เสาหลัก (S - M - A - R - T)":
      "五大核心价值观 (S - M - A - R - T)",
    "บริษัทฯ ได้กำหนดค่านิยมหลักของธุรกิจ (Core Value) เพื่อให้บริษัทบรรลุเป้าหมาย ด้วยความถูกต้องและสอดคล้องกับแนวทางการดำเนินธุรกิจ วันนี้เราเป็นบริษัทขนาดไม่ใหญ่มาก (Small) องค์กรจึงเปรียบเสมือนบ้านหลังที่สองของทีมงาน มีความรวดเร็วในการตัดสินใจ และมีค่านิยมหลักคือ **(SMART)**\n\n- **S — Synergy (การสร้างพลังร่วมและการทำงานเป็นทีม):** ความรู้สึกร่วมเป็นส่วนหนึ่งของทีมและบริษัท ความร่วมมือร่วมใจ ความสามัคคี การประสานและผนึกกำลังโดยผ่านกระบวนการทำงานเป็นทีม เพื่อขับเคลื่อนพันธกิจของบริษัทสู่เป้าหมายร่วมกัน\n- **M — Morality (ยึดมั่นในคุณธรรม):** ยึดมั่นในหลักความถูกต้อง ความดีงาม ความเสียสละ และจรรยาบรรณในการประกอบวิชาชีพ เพื่อสร้างความน่าเชื่อถือและความภาคภูมิใจในผลงานที่ส่งมอบ\n- **A — Accountability (มีความรับผิดชอบต่อผลการปฏิบัติงานตามหน้าที่):** เข้าใจถึงสิทธิและหน้าที่ มีความสำนึกและความรับผิดชอบต่อสังคม ใส่ใจปัญหาและมีแนวทางในการบริหารจัดการปัญหาอย่างมืออาชีพ เคารพในความคิดเห็นของผู้อื่น รวมทั้งการเปิดโอกาสและการพร้อมที่จะถูกตรวจสอบและประเมินผล\n- **R — Responsibility (เข้าใจในภาระหน้าที่ สิ่งที่ต้องรับผิดชอบ):** ปฏิบัติงานด้วยความสำนึกในหน้าที่อย่างเต็มความสามารถ จริงใจ ซื่อสัตย์และเข้าใจในสิ่งที่ต้องรับผิดชอบต่อตนเอง ทีมงาน และลูกค้า\n- **T — Transparency (ความโปร่งใสในการทำงาน):** มีการเปิดเผยข้อมูลอย่างโปร่งใส สามารถตรวจสอบได้ทุกขั้นตอน และมีระบบการทำงานที่ชัดเจนตามมาตรฐานสากล":
      "为使公司以正确且符合经营方针的方式实现目标，公司确立了核心商业价值观 (Core Value)。如今我们是一家规模适中的公司 (Small)，企业就像团队的第二个家，决策迅速，核心价值观为 **(SMART)**。\n\n- **S — Synergy（协作与团队精神）：** 对团队与公司的归属感，同心协力、团结一致，通过团队合作整合力量，推动公司使命实现共同目标。\n- **M — Morality（坚守道德）：** 坚持正确与良善、乐于奉献并恪守职业道德，为所交付的成果赢得信任与自豪。\n- **A — Accountability（对工作成果负责）：** 明确权利与义务，具有社会责任感，关注问题并以专业方式处理，尊重他人意见，并乐于接受监督与评估。\n- **R — Responsibility（明确职责所在）：** 以高度的责任感全力以赴、真诚正直地工作，清楚自己对自身、团队和客户应负的责任。\n- **T — Transparency（工作透明）：** 公开透明地披露信息，每个环节均可审查，并按照国际标准建立清晰的工作体系。",
    "ร่วมงานกับ บริษัท ไอเจนโก้ จำกัด (IGENCO)":
      "加入 IGENCO 有限公司",
    "บริษัท ไอเจนโก้ จำกัด ต้องการผู้ร่วมงานที่มีความสามารถและชอบความท้าทายในการทำงานและแสวงหาความก้าวหน้าเพื่อร่วมพัฒนาและเจริญเติบโตไปพร้อมกับบริษัท โดยผู้มีความสนใจสมัครงาน สามารถติดต่อส่ง e-mail มาที่ [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th) โดยไม่จำเป็นต้องเสียค่าใช้จ่ายในการเดินทางมาที่บริษัท ตำแหน่งดังต่อไปนี้":
      "IGENCO 有限公司诚邀有能力、热爱挑战并追求进步的人才加入，与公司共同发展成长。有意者请将求职邮件发送至 [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th)，无需专程前往公司。招聘职位如下：",
    "**หน้าที่ความรับผิดชอบ**\n1. รับผิดชอบต่อนโยบายของบริษัท ในการดำเนินการ Project management และ financial management\n2. รับผิดชอบต่องานที่สัญญาไว้กับลูกค้า ซึ่งเกี่ยวข้องกับ คุณภาพงานตาม scope และ เวลาที่กำหนดการส่งมอบ\n3. รับผิดชอบต่อการออกแบบ และ บริหารจัดการทีมงานในโครงการ ให้เกิดศักยภาพสูงสุด\n4. บริการจัดการโครงการโดยการใช้ข้อมูลต่างๆ มาประกอบการทำ Strategic Plan, Action Plan และ Implementation Plan\n5. บริหารและกำหนดงบประมาณ อัตรากำลัง ให้สอดคล้องกันตามแผนการดำเนินงานของโครงการภายใต้งบประมาณและคุณภาพงานตาม Scope\n6. ควบคุม ตรวจสอบ และติดตามการดำเนินงาน อย่างใกล้ชิดตามแผนการดำเนินงานของโครงการ\n7. บริหารจัดการความเปลี่ยนแปลงด้านความต้องการ และสภาพแวดล้อมในการดำเนินงาน\n8. ควบคุม ตรวจสอบ การดำเนินงานทุกขั้นตอนให้ได้สินค้าหรือบริการที่มีคุณภาพงานตาม scope และ เวลาที่กำหนดการส่งมอบ และลูกค้าได้รับความพึงพอใจ\n9. แก้ไขปัญหา รวมทั้งข้อขัดแย้งต่าง ๆ ของทีมงานและลูกค้า\n10. วิเคราะห์ความเสี่ยง พยากรณ์ความสำเร็จของงานด้วยการวิเคราะห์ข้อมูลที่เกิดขึ้นจริงเทียบกับแผน\n11. นำเสนอ ประเมินผล และสรุปผลการดำเนินงานโครงการ พร้อมทั้งแนวทางในการปรับปรุงงานให้ดีขึ้น ฯลฯ\n\n**คุณสมบัติของผู้สมัคร**\n1. จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง\n2. ประสบการณ์ในสายงานที่เกี่ยวข้อง ไม่น้อยกว่า 5 ปี\n3. ประสบการณ์ในการบริหารโครงการขนาดกลางขึ้นไป ไม่น้อยกว่า 2 ปี\n4. ความสามารถในการสร้างสัมพันธ์ที่ดีต่อผู้อื่นและทีมงาน\n5. มีความสามารถในการเป็นผู้นำ เพื่อนำและกำหนดทิศทางให้กับทีมงาน\n6. มีความสามารถในการวิเคราะห์สถานการณ์ต่างๆ\n7. มีความสามารถในการตัดสินใจเพื่อแก้ไขปัญหาให้ดีที่สุด\n8. มีความสามารถในการนำเสนอทางเลือกที่เหมาะสม ให้กับลูกค้า\n9. มีความรอบคอบ และชัดเจน ในการปฏิบัติหน้าที่\n10. มีความสามารถในการพัฒนาตนเองและผู้อื่น\n11. มีทักษะในการติดต่อสื่อสาร และประสานงานกับหน่วยงานทั้งภายในและภายนอก\n12. พูด อ่าน เขียน สื่อสารภาษาอังกฤษ ได้":
      "**岗位职责**\n1. 负责执行公司在项目管理 (Project management) 与财务管理 (financial management) 方面的方针\n2. 对与客户约定的工作负责，包括按范围 (scope) 保证质量并在规定时间交付\n3. 负责项目团队的规划与管理，使其发挥最大潜力\n4. 运用各类信息进行项目管理，制定 Strategic Plan、Action Plan 及 Implementation Plan\n5. 依据项目计划管理并确定预算与人员编制，确保在预算内并按范围保证质量\n6. 依据项目计划密切控制、检查并跟进工作进展\n7. 管理需求变更及工作环境的变化\n8. 控制并检查各个环节，确保产品或服务按范围保证质量、按时交付并令客户满意\n9. 解决团队内部及与客户之间的问题和冲突\n10. 通过对比实际数据与计划分析风险、预测项目成效\n11. 汇报、评估并总结项目成果，提出改进方案等\n\n**任职要求**\n1. 计算机科学、计算机工程或相关专业本科及以上学历\n2. 相关领域工作经验不少于 5 年\n3. 中型及以上项目管理经验不少于 2 年\n4. 善于与他人及团队建立良好关系\n5. 具备领导能力，能够带领团队并确定方向\n6. 具备分析各种情况的能力\n7. 具备做出最佳决策以解决问题的能力\n8. 能够为客户提出合适的方案\n9. 工作细致、条理清晰\n10. 具备自我提升及培养他人的能力\n11. 具备良好的沟通能力，能与内外部单位协调配合\n12. 能够用英语进行听说读写交流",
    "**หน้าที่ความรับผิดชอบ**\n1. รวบรวม และค้นหา ข้อมูลและความต้องการของลูกค้า เพื่อใช้ในการออกแบบระบบ\n2. ตกลงกับลูกค้า เพื่อหา Scope of work / Scope of Business Requirement\n3. ออกแบบ และ สร้างแบบจำลอง การทำงานของระบบในรูปแบบ Prototype เพื่อนำมาออกแบบระบบการทำงาน และฐานข้อมูลของระบบ\n4. จัดแสดง การทำงานของ Prototype ให้กับลูกค้าและทีมงาน\n5. แสดงผล หรือ ถ่ายทอดการออกแบบ ลงในรูปแบบเอกสารเพื่อส่งให้กับทีมงาน\n6. อบรมและถ่ายทอดการออกแบบให้ทีมพัฒนา เพื่อให้เกิดความเข้าใจในการทำงาน\n7. เสนอแผนการพัฒนาระบบ (Project Plan) ที่เหมาะสม เพื่อใช้ปฏิบัติงานภายในทีมงานที่เกี่ยวข้อง\n8. ควบคุม ดูแลการทำงานของทีมพัฒนา ให้ผลิตผลงานที่ถูกต้อง ตรงตามการออกแบบ และตรงตามเวลาที่กำหนด\n9. จัดการ ทดสอบการทำงานของระบบในรูปแบบ System test และ Integration test\n10. ดูแล การทดสอบระบบจากลูกค้าแบบ Quality Assurance\n11. ดูแล อบรม และถ่ายทอดการทำงานให้ลูกค้า เพื่อการทดสอบแบบ User Acceptance Test\n12. ดูแล การอบรมการใช้งานระบบให้กับลูกค้า (User and System Training)\n13. ดูแล การบำรุงรักษาระบบในช่วงของ Maintenance Period ตลอดจนการแก้ไขข้อผิดพลาดที่พบ\n14. จัดทำเอกสารที่เกี่ยวข้องกับการออกแบบระบบต่างๆ เช่น Requirement Specification, Data Dictionary, ER-Diagram, UML, Program Specification เป็นต้น\n15. ควบคุม ดูแล การติดตั้งระบบ (Deployment) พร้อมทั้งร่วมทดสอบระบบบน Production กับลูกค้า\n16. ดูแล และจัดการ Resource ที่มี ให้ทำงานที่เหมาะสม และ ทำงานร่วมกันได้อย่างราบรื่น รวมทั้งลดความขัดแย้งที่เกิดขึ้นภายในทีมงาน\n17. เป็นที่ปรึกษาการทำงานให้กับทีมงาน ดูแล และอบรม ความรู้ที่เกี่ยวข้องให้กับทีมงานได้\n18. หากชำนาญภาษา ASP.NET (C#) เขียนได้ทั้ง Windows / Web Application จะพิจารณา เป็นพิเศษ\n\n**คุณสมบัติของผู้สมัคร**\n1. เพศชาย/หญิง อายุไม่ต่ำกว่า 28 ปี\n2. จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง\n3. มีประสบการณ์ด้านการออกแบบและวิเคราะห์ระบบงาน ไม่ต่ำกว่า 3 ปี\n4. มีความเชี่ยวชาญการออกแบบระบบธุรกิจในระดับทั่วไป General Business\n5. มีความชำนาญในการรวบรวม และค้นหา ข้อมูลและความต้องการของลูกค้า เพื่อใช้ในการออกแบบระบบ\n6. มีความรู้การใช้งานฐานข้อมูล RDBMS เช่น MS SQL, Oracle\n7. มีความอดทนและความรับผิดชอบในการทำงานภายใต้ภาวะกดดันสูงได้\n8. มีความกระตือรือร้นในการเรียนรู้เทคนิคและเทคโนโลยีใหม่ ๆ ตลอดเวลา":
      "**岗位职责**\n1. 收集并研究客户信息与需求，用于系统设计\n2. 与客户确定 Scope of work / Scope of Business Requirement\n3. 设计并构建系统原型 (Prototype)，用于设计工作流程与系统数据库\n4. 向客户和团队演示原型的运行\n5. 将设计成果整理成文档并交付团队\n6. 向开发团队培训并讲解设计，使其理解工作内容\n7. 提出合适的系统开发计划 (Project Plan)，供相关团队执行\n8. 监督开发团队，确保成果正确、符合设计并按时完成\n9. 组织 System test 与 Integration test\n10. 负责客户的质量保证 (Quality Assurance) 测试\n11. 为客户提供培训与支持，开展 User Acceptance Test\n12. 负责为客户进行系统使用培训 (User and System Training)\n13. 负责维护期 (Maintenance Period) 的系统维护及缺陷修复\n14. 编写系统设计相关文档，如 Requirement Specification、Data Dictionary、ER-Diagram、UML、Program Specification 等\n15. 监督系统部署 (Deployment)，并与客户共同在 Production 环境中测试系统\n16. 管理现有资源，合理分配工作并确保团队顺畅协作，减少团队内部冲突\n17. 担任团队的工作顾问，负责培训相关知识\n18. 精通 ASP.NET (C#)、能开发 Windows / Web 应用者优先\n\n**任职要求**\n1. 男女不限，年龄 28 岁以上\n2. 计算机科学、计算机工程或相关专业本科及以上学历\n3. 系统设计与分析经验不少于 3 年\n4. 精通一般业务系统 (General Business) 设计\n5. 擅长收集并研究客户信息与需求，用于系统设计\n6. 熟悉 RDBMS 数据库，如 MS SQL、Oracle\n7. 有耐心、有责任心，能在高压下工作\n8. 始终积极学习新技术与新方法",
    "**หน้าที่ความรับผิดชอบ**\n1. พัฒนาระบบ (Develop and Program) ในเชิงสถาปัตยกรรม N-Tiers (PT - MT - DT)\n2. พัฒนา Software ด้วยหลักการ Algorithm, Validation, และ Debugging Concept\n3. ทำความเข้าใจระบบที่ Designer (SA, ASA, SI etc) ได้ออกแบบไว้\n4. ทดสอบระบบที่พัฒนาขึ้นด้วย Unit Testing\n5. ทำเอกสารที่เกี่ยวข้องได้ เช่น Test Case, Technical Specification, Technical Flow\n6. ประสานงาน/ แสดงผลงาน/ รายงานสถานะความคืบหน้าของงาน ต่อหัวหน้าทีมที่รับผิดชอบ\n\n**คุณสมบัติของผู้สมัคร**\n1. เพศชาย/หญิง อายุไม่เกิน 30 ปี\n2. จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง\n3. Programmer มีประสบการณ์ 0-2 ปีขึ้นไปในการพัฒนา Software\n4. Programmer Analyst มีประสบการณ์ 2 ปีขึ้นไปในการพัฒนา Software\n5. มีความรู้การใช้งานฐานข้อมูล RDBMS เช่น MS SQL, Oracle\n6. มีความอดทนและความรับผิดชอบในการทำงานภายใต้ภาวะกดดันสูงได้\n7. มีความกระตือรือร้นในการเรียนรู้เทคนิคและเทคโนโลยีใหม่ ๆ ตลอดเวลา\n8. หากชำนาญภาษา PHP, ASP.NET (C#) เขียนได้ทั้ง Windows / Web Application จะพิจารณา เป็นพิเศษ":
      "**岗位职责**\n1. 基于 N-Tiers 架构 (PT - MT - DT) 进行系统开发与编程\n2. 运用 Algorithm、Validation 与 Debugging 理念开发软件\n3. 理解设计人员 (SA、ASA、SI 等) 所设计的系统\n4. 通过 Unit Testing 测试所开发的系统\n5. 编写相关文档，如 Test Case、Technical Specification、Technical Flow\n6. 向负责的团队主管协调、展示成果并汇报工作进度\n\n**任职要求**\n1. 男女不限，年龄 30 岁以下\n2. 计算机科学、计算机工程或相关专业本科及以上学历\n3. Programmer：具备 0-2 年及以上软件开发经验\n4. Programmer Analyst：具备 2 年及以上软件开发经验\n5. 熟悉 RDBMS 数据库，如 MS SQL、Oracle\n6. 有耐心、有责任心，能在高压下工作\n7. 始终积极学习新技术与新方法\n8. 精通 PHP、ASP.NET (C#)、能开发 Windows / Web 应用者优先",
    "**คุณสมบัติของผู้สมัคร / หน้าที่ความรับผิดชอบ**\n1. วุฒิการศึกษา ปวส.-ปริญญาตรี\n2. ประสบการณ์ 0-2 ปี\n3. มีความรู้ เกี่ยวกับคอมพิวเตอร์ และสามารถติดตั้ง Windows และแก้ปัญหาเบื้องต้นได้\n4. สามารถแก้ไขปัญหาเบื้องต้นเกี่ยวกับ Printer fax และอุปกรณ์ IT อื่นๆ\n5. มีความรู้ สามารถใช้ Microsoft Office, Windows Server, Software ต่างๆ\n6. มีความรู้พื้นฐาน Network จะพิจารณาเป็นพิเศษ\n7. มีความกระตือรือร้น คิดสร้างสรรค์ และมนุษยสัมพันธ์ดี ชอบเรียนรู้สิ่งใหม่ๆ":
      "**任职要求 / 岗位职责**\n1. 高级职业文凭至本科学历\n2. 0-2 年工作经验\n3. 具备计算机知识，能够安装 Windows 并解决基本问题\n4. 能够解决打印机、传真机及其他 IT 设备的基本问题\n5. 熟悉 Microsoft Office、Windows Server 及各类软件\n6. 具备网络基础知识者优先\n7. 积极主动、富有创意、人际关系良好，乐于学习新事物",
    "สวัสดิการที่พนักงานจะได้รับ":
      "员工福利",
    "- 1. การรักษาพยาบาล ประกันสุขภาพ ประกันชีวิต ประกันอุบัติเหตุ\n- 2. การตรวจสุขภาพประจำปี ฉีดวัคซีนป้องกันโรคที่อันตรายต่างๆ\n- 3. กิจกรรมส่งเสริมคุณภาพชีวิต งานปีใหม่, สัมมนาประจำปีของบริษัทฯ\n- 4. การฝึกอบรม/สัมมนา/พัฒนาความรู้\n- 5. ทุนการศึกษา (Scholarship)\n- 6. เงินช่วยเหลือเฉพาะกิจ (Special Contribution)\n- 7. กองทุนสำรองเลี้ยงชีพ\n- 8. โบนัส":
      "- 1. 医疗保障、健康保险、人寿保险、意外保险\n- 2. 年度体检及各类重大疾病疫苗接种\n- 3. 生活品质提升活动：新年聚会、公司年度研讨会\n- 4. 培训、研讨会与知识提升\n- 5. 教育资助 (Scholarship)\n- 6. 专项补助 (Special Contribution)\n- 7. 公积金\n- 8. 奖金",
    "ติดต่อสมัครงาน":
      "求职联系方式",
    "**ฝ่ายบุคคล:** คุณศิรประภา เพชรทิม\n**ที่อยู่:** บริษัท ไอเจนโก้ จำกัด เลขที่ 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210\n**Tel:** 0-2523-3559 | **Mobile:** 063-5254850\n**E-Mail:** [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th)":
      "**人事部：** Siraprapa Phetthim\n**地址：** IGENCO 有限公司，曼谷廊曼区 Sanambin 分区 Vibhavadi Rangsit 路 89/35 号 Ju Kiao Leng 大厦 3 楼，邮编 10210\n**Tel:** 0-2523-3559 | **Mobile:** 063-5254850\n**E-Mail:** [siraprapa@igenco.co.th](mailto:siraprapa@igenco.co.th)",
    "เอกสารการคุ้มครองข้อมูลส่วนบุคคล (PDPA Documents)":
      "个人数据保护文件 (PDPA Documents)",
    "บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่าน เพื่อให้ท่านมั่นใจว่าข้อมูลส่วนบุคคลของท่านจะได้รับความคุ้มครองตาม **พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)**\n\n- [นโยบายการคุ้มครองข้อมูลส่วนบุคคล (Privacy Policy) — PDF](https://igenco.co.th/attactment/pdpa/02-privacyPolicy.pdf)\n- [แบบคำร้องขอใช้สิทธิของเจ้าของข้อมูลส่วนบุคคล — PDF](https://igenco.co.th/attactment/pdpa/09-privacyPolicy.pdf)\n- [คำประกาศเกี่ยวกับความเป็นส่วนตัวในการใช้กล้องวงจรปิด (CCTV Privacy Notice) — PDF](https://igenco.co.th/attactment/pdpa/12-privacyPolicy.pdf)\n- [คำประกาศเกี่ยวกับความเป็นส่วนตัวสำหรับผู้สมัครงานและผู้ปฏิบัติงาน — PDF](https://igenco.co.th/attactment/pdpa/15-privacyPolicy.pdf)":
      "IGENCO 有限公司高度重视对您个人数据的保护，确保您的个人数据依据**《2019 年个人数据保护法》(PDPA)** 获得保护。以下文件为泰文版本。\n\n- [个人数据保护政策 (Privacy Policy) — PDF](https://igenco.co.th/attactment/pdpa/02-privacyPolicy.pdf)\n- [个人数据主体权利申请表 — PDF](https://igenco.co.th/attactment/pdpa/09-privacyPolicy.pdf)\n- [闭路电视隐私声明 (CCTV Privacy Notice) — PDF](https://igenco.co.th/attactment/pdpa/12-privacyPolicy.pdf)\n- [求职者及员工隐私声明 — PDF](https://igenco.co.th/attactment/pdpa/15-privacyPolicy.pdf)",
    "1. ข้อมูลส่วนบุคคลที่เราเก็บรวบรวม":
      "1. 我们收集的个人数据",
    "บริษัทฯ อาจเก็บรวบรวมข้อมูลส่วนบุคคลของท่านเมื่อท่านใช้งานเว็บไซต์ ติดต่อสอบถาม หรือใช้บริการระบบของเรา ได้แก่:\n\n- **ข้อมูลการระบุตัวตน** เช่น ชื่อ-นามสกุล, ตำแหน่ง, ชื่อองค์กร หรือหน่วยงาน\n- **ข้อมูลการติดต่อ** เช่น หมายเลขโทรศัพท์, ที่อยู่อีเมล, ที่อยู่สถานที่ทำงาน\n- **ข้อมูลทางเทคนิค** เช่น IP Address, ชนิดเบราว์เซอร์, คุกกี้ และประวัติการเข้าชมเว็บไซต์":
      "当您使用我们的网站、联系咨询或使用我们的系统服务时，本公司可能会收集您的个人数据，包括：\n\n- **身份识别信息**，如姓名、职位、机构或单位名称\n- **联系信息**，如电话号码、电子邮箱、工作地址\n- **技术信息**，如 IP 地址、浏览器类型、Cookie 及网站浏览记录",
    "2. วัตถุประสงค์ในการเก็บรวบรวมและใช้ข้อมูล":
      "2. 收集与使用数据的目的",
    "- เพื่อการติดต่อประสานงาน ตอบข้อซักถาม และให้คำปรึกษาด้านระบบเทคโนโลยีสารสนเทศ\n- เพื่อจัดทำข้อเสนอโครงการ สัญญา และการส่งมอบงานบริการตามมาตรฐานสากล\n- เพื่อปรับปรุงประสิทธิภาพเว็บไซต์และความปลอดภัยของระบบสารสนเทศ\n- เพื่อปฏิบัติตามข้อกำหนดของกฎหมายและหน่วยงานกำกับดูแลที่เกี่ยวข้อง":
      "- 用于联络协调、答复咨询并提供信息技术系统方面的建议\n- 用于编制项目方案、合同，并按国际标准交付服务\n- 用于提升网站性能及信息系统安全\n- 用于遵守法律及相关监管机构的规定",
    "3. สิทธิของเจ้าของข้อมูลส่วนบุคคลและการติดต่อ":
      "3. 数据主体的权利与联系方式",
    "ท่านมีสิทธิขอเข้าถึง ขอรับสำเนา ขอแก้ไขให้ถูกต้อง ขอให้ลบหรือระงับการใช้ข้อมูลส่วนบุคคลของท่านได้ตามที่กฎหมาย PDPA กำหนด รวมถึงสามารถศึกษารายละเอียด [นโยบายการใช้คุกกี้ (Cookie Policy)](/cookie-policy) เพิ่มเติมได้\n\n**ติดต่อเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล:** บริษัท ไอเจนโก้ จำกัด โทร `0-2523-3559`":
      "您有权依据 PDPA 的规定要求访问、获取副本、更正、删除或限制使用您的个人数据，也可进一步阅读我们的 [Cookie 政策 (Cookie Policy)](/cookie-policy)。\n\n**联系个人数据保护专员：** IGENCO 有限公司，电话 `0-2523-3559`",
    "ข้อมูลสำนักงานใหญ่ บริษัท ไอเจนโก้ จำกัด (IGENCO)":
      "IGENCO 有限公司总部信息",
    "**ที่อยู่:** เลขที่ 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210\n**เบอร์โทรศัพท์:** 0-2523-3559 (ต่อ 2), 0-2523-3560 (ต่อ 1), 063-525-4850 (ฝ่ายขาย)\n**เลขประจำตัวผู้เสียภาษี:** 0115553003741\n**เวลาเปิดทำการ:** วันจันทร์ - วันศุกร์ เวลา 08:30 - 17:30 น. (แนะนำให้นัดหมายล่วงหน้าเพื่อเตรียมห้องประชุมและทีมผู้เชี่ยวชาญสาธิตระบบ)":
      "**地址：** 曼谷廊曼区 Sanambin 分区 Vibhavadi Rangsit 路 89/35 号 Ju Kiao Leng 大厦 3 楼，邮编 10210\n**电话：** 0-2523-3559（转 2）、0-2523-3560（转 1）、063-525-4850（销售部）\n**纳税人识别号：** 0115553003741\n**营业时间：** 周一至周五 08:30 - 17:30（建议提前预约，以便我们准备会议室及专家团队进行系统演示）",
    "แผนที่เส้นทางเข้าสู่อาคารจูเคี่ยวเล้ง บริษัท ไอเจนโก้ จำกัด":
      "前往 IGENCO 有限公司 Ju Kiao Leng 大厦的路线图",
    "แผนที่ภาพเส้นทางเข้าสู่อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต":
      "前往 Vibhavadi Rangsit 路 Ju Kiao Leng 大厦 3 楼的路线图",
    "แนวทางสังเกตการเดินทางเข้าสู่อาคาร (Step-by-Step)":
      "前往大厦的路线指引 (Step-by-Step)",
    "- **Step 01 · เดินทางบนถนนวิภาวดีรังสิต (ขาออก):** มุ่งหน้าไปทางสนามบินดอนเมือง / รังสิต สังเกตป้ายบอกทางสะพานกลับรถเข้าฐานทัพอากาศ\n- **Step 02 · ชิดซ้ายขึ้นสะพานกลับรถ:** ชิดซ้ายขึ้นสะพานกลับรถเข้าฐานทัพอากาศ (Air Force Base U-Turn Bridge)\n- **Step 03 · ผ่านประตูทางเข้าฐานทัพอากาศ / จุดกลับรถ:** เลี้ยวตามแนวเส้นทางลูกศร เข้าสู่แนวกลุ่มอาคารสำนักงาน\n- **Step 04 · ถึงอาคารจูเคี่ยวเล้ง ชั้น 3:** อาคารเลขที่ 89/35 ชั้น 3 สังเกตป้ายบริษัท ไอเจนโก้ จำกัด มีที่จอดรถสำหรับผู้มาติดต่อ":
      "- **Step 01 · 沿 Vibhavadi Rangsit 路（出城方向）行驶：** 朝廊曼机场 / Rangsit 方向前进，留意通往空军基地掉头桥的指示牌。\n- **Step 02 · 靠左驶上掉头桥：** 靠左驶上通往空军基地的掉头桥 (Air Force Base U-Turn Bridge)。\n- **Step 03 · 经过空军基地入口 / 掉头点：** 按箭头方向转弯，进入办公楼区域。\n- **Step 04 · 抵达 Ju Kiao Leng 大厦 3 楼：** 门牌号 89/35，3 楼，留意 IGENCO 有限公司的标识，设有访客停车位。",
    "คำแนะนำการเดินทางด้วยขนส่งสาธารณะและรถยนต์":
      "公共交通与自驾出行建议",
    "- **รถไฟฟ้าสายสีแดง (SRT Red Line):** ลงสถานีดอนเมือง (Don Mueang Station) ต่อรถสาธารณะตามแนวถนนวิภาวดีรังสิตเพียง 5 นาที\n- **ใกล้สนามบินนานาชาติดอนเมือง:** เดินทางสะดวก อยู่ใกล้ท่าอากาศยานดอนเมือง เหมาะสำหรับการประสานงานและการเดินทางจากต่างจังหวัด\n- **รถโดยสารประจำทาง (ขสมก.):** สาย 29, 59, 95ก, 504, 510, 555 หรือรถตู้สายรังสิต-จตุจักร วิ่งผ่านหน้าอาคาร\n- **รถยนต์ส่วนบุคคล:** เดินทางบนถนนวิภาวดีรังสิต (ฝั่งขาออก มุ่งหน้าดอนเมือง/รังสิต) มีลานจอดรถรองรับผู้มาติดต่อภายในอาคาร":
      "- **红线轻轨 (SRT Red Line)：** 在廊曼站 (Don Mueang Station) 下车，沿 Vibhavadi Rangsit 路换乘公共交通仅需 5 分钟。\n- **靠近廊曼国际机场：** 交通便利，邻近廊曼机场，方便外府来访及业务往来。\n- **公交车 (BMTA)：** 29、59、95ก、504、510、555 路，或 Rangsit-Chatuchak 线面包车，途经大厦门前。\n- **自驾：** 沿 Vibhavadi Rangsit 路（出城方向，前往廊曼 / Rangsit）行驶，大厦内设有访客停车场。",
  }
}

/** Deep-copy `value`, swapping every string that equals a Thai default for its translation. */
export function translatePageDefaults<T>(value: T, locale: string | null | undefined): T {
  if (locale !== 'en' && locale !== 'zh') return value
  const dict = DICTIONARY[locale]
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return Object.prototype.hasOwnProperty.call(dict, v) ? dict[v] : v
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') {
      const out: Record<string, unknown> = {}
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) out[k] = walk(x)
      return out
    }
    return v
  }
  return walk(value) as T
}
