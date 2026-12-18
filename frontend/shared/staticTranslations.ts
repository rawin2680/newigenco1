// Built-in EN/ZH translations for Thai text that ships in the code or sits in the database
// without its own translation. Key = the Thai source text (trimmed).
// A translation saved in the admin (content translations) always wins over these.
// NOTE: the zh (Simplified Chinese) texts are a DRAFT and need a native-speaker review.
export type StaticTranslation = { en: string; zh: string }

export const staticTranslations: Record<string, StaticTranslation> = {
 "IGENCO | บริษัท ไอเจนโก้ จำกัด — ซอฟต์แวร์องค์กรและโซลูชันดิจิทัล": {
  "en": "IGENCO | IGENCO Co., Ltd. — Enterprise Software & Digital Solutions",
  "zh": "IGENCO | IGENCO 有限公司 — 企业软件与数字化解决方案"
 },
 "การท่องเที่ยวแห่งประเทศไทย (ททท.)": {
  "en": "Tourism Authority of Thailand (TAT)",
  "zh": "泰国国家旅游局 (TAT)"
 },
 "Regist.ai (ระบบบริหารการลงทะเบียนอัจฉริยะ)": {
  "en": "Regist.ai (Intelligent Registration Management System)",
  "zh": "Regist.ai（智能注册管理系统）"
 },
 "iGenQ (ระบบบริหารคิวอัจฉริยะ)": {
  "en": "iGenQ (Intelligent Queue Management System)",
  "zh": "iGenQ（智能排队管理系统）"
 },
 "HR.ai (ระบบบริหารทรัพยากรมนุษย์อัจฉริยะ)": {
  "en": "HR.ai (Intelligent Human Resource Management System)",
  "zh": "HR.ai（智能人力资源管理系统）"
 },
 "iPOS (ระบบบริหารจุดขายและการจัดการร้านค้า)": {
  "en": "iPOS (Point of Sale & Store Management System)",
  "zh": "iPOS（销售终端与门店管理系统）"
 },
 "i-RealEstate (ระบบบริหารธุรกิจอสังหาริมทรัพย์)": {
  "en": "i-RealEstate (Real Estate Business Management System)",
  "zh": "i-RealEstate（房地产业务管理系统）"
 },
 "iMme Application (บันทึกงานแต่ง)": {
  "en": "iMme Application (Wedding Journal)",
  "zh": "iMme Application（婚礼记录）"
 },
 "OutSource Service (บริการจัดหาทีมงานไอที)": {
  "en": "OutSource Service (IT Team Outsourcing Service)",
  "zh": "OutSource Service（IT 团队外包服务）"
 },
 "Software OnDemand (บริการพัฒนาซอฟต์แวร์ตามสั่ง)": {
  "en": "Software OnDemand (Custom Software Development Service)",
  "zh": "Software OnDemand（定制软件开发服务）"
 },
 "บริษัท ไอเจนโก้ จำกัด (IGENCO.Co.,Ltd) มุ่งมั่นส่งมอบระบบซอฟต์แวร์บริหารจัดการระดับองค์กร โครงสร้างฐานข้อมูลความปลอดภัยสูง และนวัตกรรมดิจิทัลที่ขับเคลื่อนธุรกิจสู่ความสำเร็จ": {
  "en": "IGENCO Co., Ltd. is committed to delivering enterprise management software, highly secure database architecture and digital innovation that drives businesses to success.",
  "zh": "IGENCO 有限公司致力于提供企业级管理软件、高安全性的数据库架构以及推动企业走向成功的数字化创新。"
 },
 "เลขประจำตัวผู้เสียภาษี : 0115553003741": {
  "en": "Tax ID: 0115553003741",
  "zh": "纳税人识别号：0115553003741"
 },
 "NAVIGATION // เมนูหลัก": {
  "en": "NAVIGATION // MAIN MENU",
  "zh": "NAVIGATION // 主菜单"
 },
 "หน้าแรก": {
  "en": "Home",
  "zh": "首页"
 },
 "ผลิตภัณฑ์": {
  "en": "Products",
  "zh": "产品"
 },
 "ข่าวสาร": {
  "en": "News",
  "zh": "新闻"
 },
 "ติดต่อเรา": {
  "en": "Contact Us",
  "zh": "联系我们"
 },
 "เมนูอื่นๆ": {
  "en": "More",
  "zh": "更多"
 },
 "เกี่ยวกับเรา": {
  "en": "About Us",
  "zh": "关于我们"
 },
 "กลุ่มผู้ใช้ผลิตภัณฑ์": {
  "en": "Product User Groups",
  "zh": "产品用户群体"
 },
 "ตำแหน่งที่ตั้งสำนักงาน": {
  "en": "Office Location",
  "zh": "办公地点"
 },
 "สมัครงาน": {
  "en": "Careers",
  "zh": "招聘"
 },
 "นโยบายความเป็นส่วนตัว": {
  "en": "Privacy Policy",
  "zh": "隐私政策"
 },
 "SOLUTIONS // ผลิตภัณฑ์": {
  "en": "SOLUTIONS // PRODUCTS",
  "zh": "SOLUTIONS // 产品"
 },
 "ดูผลิตภัณฑ์ทั้งหมด (11 ระบบ)": {
  "en": "View all products (11 systems)",
  "zh": "查看全部产品（11 个系统）"
 },
 "HEADQUARTERS // ที่ตั้งสำนักงาน": {
  "en": "HEADQUARTERS // OFFICE LOCATION",
  "zh": "HEADQUARTERS // 办公地点"
 },
 "89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210": {
  "en": "89/35 Jukiawleng Building, 3rd Floor, Vibhavadi Rangsit Road, Sanambin, Don Mueang, Bangkok 10210",
  "zh": "曼谷市廊曼区 Sanambin 街道 Vibhavadi Rangsit 路 89/35 号 Jukiawleng 大厦 3 楼，邮编 10210"
 },
 "เบอร์โทรทั้งหมด & แผนที่สำนักงาน": {
  "en": "All phone numbers & office map",
  "zh": "全部电话号码与办公地图"
 },
 "0-2523-3559 (ชั้น 2)": {
  "en": "0-2523-3559 (2nd floor)",
  "zh": "0-2523-3559（2 楼）"
 },
 "0-2523-3560 (ชั้น 3)": {
  "en": "0-2523-3560 (3rd floor)",
  "zh": "0-2523-3560（3 楼）"
 },
 "06-3525-4850 (สายด่วน)": {
  "en": "06-3525-4850 (hotline)",
  "zh": "06-3525-4850（热线）"
 },
 "ดูตำแหน่งที่ตั้งและแผนที่สำนักงาน": {
  "en": "View office location and map",
  "zh": "查看办公地点与地图"
 },
 "© 2026 บริษัท ไอเจนโก้ จำกัด (IGENCO.Co.,Ltd) — ALL RIGHTS RESERVED": {
  "en": "© 2026 IGENCO Co., Ltd. — ALL RIGHTS RESERVED",
  "zh": "© 2026 IGENCO 有限公司 — ALL RIGHTS RESERVED"
 },
 "กลับขึ้นด้านบน": {
  "en": "Back to top",
  "zh": "返回顶部"
 },
 "เลือกภาษา": {
  "en": "Select language",
  "zh": "选择语言"
 },
 "มหาวิทยาลัยเซนต์จอห์น": {
  "en": "St. John's University",
  "zh": "圣约翰大学"
 },
 "มหาวิทยาลัยราชภัฏเพชรบูรณ์": {
  "en": "Phetchabun Rajabhat University",
  "zh": "碧差汶皇家大学"
 },
 "เชียงใหม่ไนท์ซาฟารี": {
  "en": "Chiang Mai Night Safari",
  "zh": "清迈夜间野生动物园"
 },
 "ก่อนหน้า": {
  "en": "Previous",
  "zh": "上一个"
 },
 "ถัดไป": {
  "en": "Next",
  "zh": "下一个"
 },
 "ข่าวชุดก่อนหน้า": {
  "en": "Previous news set",
  "zh": "上一组新闻"
 },
 "ข่าวชุดถัดไป": {
  "en": "Next news set",
  "zh": "下一组新闻"
 },
 "ข่าวก่อนหน้า": {
  "en": "Previous news",
  "zh": "上一条新闻"
 },
 "ข่าวถัดไป": {
  "en": "Next news",
  "zh": "下一条新闻"
 },
 "คัดลอกอีเมล": {
  "en": "Copy email",
  "zh": "复制邮箱"
 },
 "โทร 0-2523-3559 (ชั้น 2)": {
  "en": "Call 0-2523-3559 (2nd floor)",
  "zh": "致电 0-2523-3559（2 楼）"
 },
 "โทร 0-2523-3560 (ชั้น 3)": {
  "en": "Call 0-2523-3560 (3rd floor)",
  "zh": "致电 0-2523-3560（3 楼）"
 },
 "โทร 06-3525-4850 (สายด่วน)": {
  "en": "Call 06-3525-4850 (hotline)",
  "zh": "致电 06-3525-4850（热线）"
 },
 "คัดลอกเบอร์โทรติดต่อทั้งหมด": {
  "en": "Copy all contact phone numbers",
  "zh": "复制全部联系电话"
 },
 "ลากเพื่อดูทุกระบบ": {
  "en": "Drag to see all systems",
  "zh": "拖动查看所有系统"
 },
 "แตะการ์ดเพื่อดูรายละเอียด": {
  "en": "Tap a card for details",
  "zh": "点击卡片查看详情"
 },
 "แถบเลื่อน": {
  "en": "Scroll bar",
  "zh": "滚动条"
 },
 "รวมทั้งหมด (4)": {
  "en": "Total (4)",
  "zh": "共计 (4)"
 },
 "ลากเพื่อดูข่าวทั้งหมด": {
  "en": "Drag to see all news",
  "zh": "拖动查看所有新闻"
 },
 "แตะการ์ดเพื่ออ่านข่าว": {
  "en": "Tap a card to read the news",
  "zh": "点击卡片阅读新闻"
 },
 "มุมมองข่าว": {
  "en": "News view",
  "zh": "新闻视图"
 },
 "ประวัติความเป็นมา (Heritage & Journey) - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Our History (Heritage & Journey) - IGENCO Co., Ltd.",
  "zh": "公司历程 (Heritage & Journey) - IGENCO 有限公司"
 },
 "ผู้ให้บริการที่ปรึกษา ออกแบบและพัฒนาระบบคอมพิวเตอร์ เครือข่ายสารสนเทศ และ Web Application คุณภาพสูง มุ่งมั่นส่งมอบผลงานที่เหนือความประทับใจ": {
  "en": "A consultant that designs and develops high-quality computer systems, information networks and web applications, committed to delivering results beyond expectations.",
  "zh": "提供咨询、设计与开发高品质计算机系统、信息网络及 Web 应用的服务商，致力于交付超出预期的成果。"
 },
 "15 มี.ค. 2553": {
  "en": "15 Mar 2010",
  "zh": "2010年3月15日"
 },
 "วันจัดตั้งบริษัท IGENCO": {
  "en": "IGENCO founding date",
  "zh": "IGENCO 成立日期"
 },
 "20+ ปี": {
  "en": "20+ years",
  "zh": "20 年以上"
 },
 "ประสบการณ์ทีมงานในสายงาน IT": {
  "en": "IT experience of our team",
  "zh": "团队在 IT 领域的经验"
 },
 "100+ องค์กร": {
  "en": "100+ organizations",
  "zh": "100 多家机构"
 },
 "ภาครัฐ รัฐวิสาหกิจ และเอกชน": {
  "en": "Government, state enterprises and private sector",
  "zh": "政府机构、国有企业和私营企业"
 },
 "ที่ปรึกษาระดับ 2 กระทรวงการคลัง": {
  "en": "Level 2 consultant to the Ministry of Finance",
  "zh": "财政部二级顾问"
 },
 "ประวัติความเป็นมา": {
  "en": "Our History",
  "zh": "公司历程"
 },
 "นโยบายบริษัท": {
  "en": "Company Policy",
  "zh": "公司政策"
 },
 "ค่านิยมและวัฒนธรรมองค์กร": {
  "en": "Core values and corporate culture",
  "zh": "企业价值观与文化"
 },
 "แผนผังการบริหาร": {
  "en": "Management Structure",
  "zh": "管理架构"
 },
 "การคุ้มครองข้อมูลส่วนบุคคล": {
  "en": "Personal Data Protection",
  "zh": "个人数据保护"
 },
 "ก่อตั้งและขอบเขตการให้บริการ": {
  "en": "Foundation and scope of services",
  "zh": "成立与服务范围"
 },
 "บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "IGENCO Co., Ltd.",
  "zh": "IGENCO 有限公司"
 },
 "จัดตั้งเมื่อวันที่": {
  "en": "Established on",
  "zh": "成立于"
 },
 "15 มีนาคม 2553": {
  "en": "15 March 2010",
  "zh": "2010年3月15日"
 },
 "ให้บริการที่ปรึกษา พัฒนาระบบคอมพิวเตอร์ และวางระบบเครือข่ายสารสนเทศแก่สถาบันและองค์กรชั้นนำ ทั้งภาคราชการ รัฐวิสาหกิจ สถาบันการศึกษา และภาคเอกชน": {
  "en": "Provides consulting, computer system development and information network installation to leading institutions and organizations in government, state enterprises, education and the private sector.",
  "zh": "为政府部门、国有企业、教育机构及私营领域的知名机构与组织提供咨询、计算机系统开发和信息网络建设服务。"
 },
 "ให้คำปรึกษาและวิเคราะห์โครงสร้างระบบสารสนเทศ": {
  "en": "Consulting and analysis of information system structures",
  "zh": "信息系统架构咨询与分析"
 },
 "ออกแบบและพัฒนาซอฟต์แวร์และ Web Application": {
  "en": "Design and development of software and web applications",
  "zh": "软件与 Web 应用的设计与开发"
 },
 "วางระบบคอมพิวเตอร์และเครือข่ายสารสนเทศ": {
  "en": "Installation of computer systems and information networks",
  "zh": "计算机系统与信息网络建设"
 },
 "พัฒนาแอปพลิเคชันทางธุรกิจเฉพาะองค์กร": {
  "en": "Development of business applications tailored to each organization",
  "zh": "为各机构定制开发业务应用"
 },
 "ภาพกิจกรรมผู้บริหารและทีมงาน บริษัท ไอเจนโก้ จำกัด ณ สถานสงเคราะห์เด็กอ่อนปากเกร็ด ในวาระก้าวสู่ปีที่ 9 อย่างมั่นคง": {
  "en": "Photos of the executives and team of IGENCO Co., Ltd. at the Pak Kret Infant Home, marking a steady entry into the company's 9th year.",
  "zh": "IGENCO 有限公司管理层与团队在巴真他尼 Pak Kret 婴儿福利院的活动照片，纪念公司稳步迈入第 9 个年头。"
 },
 "นโยบายการทำงานและนวัตกรรมแบรนด์ IGENCO": {
  "en": "Working policy and brand innovation at IGENCO",
  "zh": "IGENCO 的工作方针与品牌创新"
 },
 "บริษัทฯ มุ่งเน้นการบริหารองค์กรภายใต้นโยบายการทำงานอย่างใกล้ชิดกับลูกค้า ใส่ใจทุกขั้นตอนของกระบวนการพัฒนาระบบ เพื่อส่งมอบงานระบบและบริการให้ลูกค้าอย่างเหนือความประทับใจ ควบคู่กับการพัฒนาผลิตภัณฑ์นวัตกรรมภายใต้แบรนด์": {
  "en": "The company manages the organization under a policy of working closely with customers, caring about every step of system development to deliver systems and services beyond expectations, together with developing innovative products under its own brand.",
  "zh": "公司奉行与客户紧密合作的管理方针，关注系统开发的每个环节，交付超出预期的系统与服务，同时开发自有品牌的创新产品。"
 },
 "การทำงานใกล้ชิดลูกค้า:": {
  "en": "Working closely with customers:",
  "zh": "与客户紧密合作："
 },
 "ดูแลตั้งแต่การวิเคราะห์ความต้องการจนถึงหลังส่งมอบระบบ": {
  "en": "Support from requirements analysis through after-delivery",
  "zh": "从需求分析到交付后全程支持"
 },
 "ผลิตภัณฑ์แบรนด์ IGENCO:": {
  "en": "IGENCO brand products:",
  "zh": "IGENCO 品牌产品："
 },
 "พัฒนาระบบ Web Application ที่ได้รับการการันตีคุณภาพและความไว้วางใจอย่างต่อเนื่อง": {
  "en": "Develops web application systems with continuously assured quality and trust",
  "zh": "开发持续获得质量保证与信赖的 Web 应用系统"
 },
 "ความเชี่ยวชาญของทีมงานและพันธมิตรระดับประเทศ": {
  "en": "Expertise of our team and national partners",
  "zh": "团队专业能力与全国合作伙伴"
 },
 "ก่อตั้งจากการรวมตัวของทีมบุคลากรด้าน IT ผู้เชี่ยวชาญการออกแบบและพัฒนาโปรแกรม วิเคราะห์โครงสร้างระบบ จัดการฐานข้อมูล และที่ปรึกษาโครงการ IT ทั้งในภาครัฐและเอกชนกว่า": {
  "en": "Founded by a group of IT professionals specializing in program design and development, system structure analysis, database management and IT project consulting in both the public and private sectors for more than",
  "zh": "由一群 IT 专业人士共同创立，擅长程序设计与开发、系统架构分析、数据库管理，并长期为政府及私营领域提供 IT 项目咨询，累计服务超过"
 },
 "100 ราย": {
  "en": "100 organizations",
  "zh": "100 家机构"
 },
 "ด้วยประสบการณ์มากกว่า": {
  "en": "with experience of more than",
  "zh": "拥有超过"
 },
 "20 ปี": {
  "en": "20 years",
  "zh": "20 年的经验"
 },
 "สำนักงานส่งเสริมเศรษฐกิจดิจิทัล": {
  "en": "Digital Economy Promotion Agency",
  "zh": "数字经济促进局"
 },
 "เขตอุตสาหกรรมซอฟต์แวร์แห่งประเทศไทย": {
  "en": "Software Park Thailand",
  "zh": "泰国软件园"
 },
 "สมาคมอุตสาหกรรมซอฟต์แวร์ไทย และพันธมิตรทางการค้า": {
  "en": "Thai Software Industry Association and business partners",
  "zh": "泰国软件产业协会及商业合作伙伴"
 },
 "การรับรองจากภาครัฐและมาตรฐานสากล": {
  "en": "Government certification and international standards",
  "zh": "政府认证与国际标准"
 },
 "ยืนยันความน่าเชื่อถือและคุณภาพการดำเนินงานในฐานะบริษัทเทคโนโลยีสัญชาติไทยอย่างแท้จริง ผ่านการส่งเสริมและรับรองมาตรฐานอย่างเป็นทางการ": {
  "en": "Confirms the credibility and operating quality of a truly Thai technology company through official promotion and standards certification.",
  "zh": "通过官方扶持与标准认证，证明我们作为本土科技公司的可信度与运营质量。"
 },
 "ส่งเสริมการลงทุน (BOI):": {
  "en": "Board of Investment (BOI) promotion:",
  "zh": "投资促进委员会 (BOI) 扶持："
 },
 "ได้รับการส่งเสริมการลงทุนในกิจการพัฒนาระบบซอฟต์แวร์และเทคโนโลยีสารสนเทศ": {
  "en": "Granted investment promotion for software system development and information technology",
  "zh": "获得软件系统开发与信息技术业务的投资扶持"
 },
 "ที่ปรึกษากระทรวงการคลัง:": {
  "en": "Ministry of Finance consultant:",
  "zh": "财政部顾问："
 },
 "ขึ้นทะเบียนที่ปรึกษาจาก สบน. ประเภทนิติบุคคล": {
  "en": "Registered as a consultant with the Public Debt Management Office (juristic person category)",
  "zh": "已在公共债务管理办公室 (PDMO) 注册为法人类顾问"
 },
 "4232 ระดับ 2": {
  "en": "4232 Level 2",
  "zh": "4232 二级"
 },
 "สาขา ICT": {
  "en": "ICT field",
  "zh": "ICT 领域"
 },
 "มาตรฐาน ISO/IEC 29110:": {
  "en": "ISO/IEC 29110 standard:",
  "zh": "ISO/IEC 29110 标准："
 },
 "ผ่านการรับรองด้าน Software Project Management และ Software Implementation Process": {
  "en": "Certified in Software Project Management and Software Implementation Process",
  "zh": "通过软件项目管理与软件实施流程认证"
 },
 "ความไว้วางใจและคุณค่าที่ส่งมอบสู่องค์กร": {
  "en": "Trust and value delivered to organizations",
  "zh": "赢得组织信任并创造价值"
 },
 "ด้วยความเอาใจใส่ต่อการพัฒนาระบบและบริการ ปัจจุบันบริษัทฯ ได้รับความไว้วางใจจากองค์กรขนาดใหญ่ทั้งภาครัฐและเอกชน ให้เป็นผู้พัฒนาและติดตั้งระบบงานสารสนเทศภายในองค์กร": {
  "en": "Through care in developing systems and services, the company is now trusted by large government and private organizations to develop and install their internal information systems.",
  "zh": "凭借对系统与服务开发的用心，公司现已获得大型政府与私营机构的信任，负责开发并部署其内部信息系统。"
 },
 "ลดระยะเวลาปฏิบัติงาน:": {
  "en": "Reduce operating time:",
  "zh": "缩短作业时间："
 },
 "ระบบตอบสนองความต้องการและช่วยลดขั้นตอนการทำงานของผู้ใช้งานจริง": {
  "en": "Systems meet real users' needs and reduce work steps",
  "zh": "系统贴合真实用户需求并减少工作环节"
 },
 "บูรณาการข้อมูลเพื่อการบริหาร:": {
  "en": "Integrate data for management:",
  "zh": "整合管理数据："
 },
 "เชื่อมโยงข้อมูลองค์กรสำหรับวางแผนพัฒนาองค์กรและศักยภาพบุคลากรอย่างมีประสิทธิภาพ": {
  "en": "Connects organizational data for effective organizational planning and workforce capability development",
  "zh": "连接组织数据，高效支持组织规划与人员能力发展"
 },
 "CORPORATE TRUST · ความไว้วางใจจากลูกค้า": {
  "en": "CORPORATE TRUST · Customer trust",
  "zh": "CORPORATE TRUST · 客户信任"
 },
 "\"ด้วยความใส่ใจในทุกขั้นตอนของการพัฒนาและบริการ IGENCO จึงได้รับความไว้วางใจจากองค์กรขนาดใหญ่ทั้งภาครัฐและเอกชน ให้พัฒนาระบบสารสนเทศที่ช่วยลดขั้นตอนการทำงาน บูรณาการข้อมูล และยกระดับประสิทธิภาพการบริหารองค์กรอย่างยั่งยืน\"": {
  "en": "\"With care at every stage of development and service, IGENCO has earned the trust of large government and private organizations to develop information systems that reduce work steps, integrate data and sustainably raise management efficiency.\"",
  "zh": "“凭借对开发与服务每个环节的用心，IGENCO 赢得了大型政府和私营机构的信任，为其开发信息系统，简化工作流程、整合数据，并持续提升管理效率。”"
 },
 "iGenCo Co., Ltd. (IGENCO) · ส่งมอบความสำเร็จและบูรณาการข้อมูลเพื่อการบริหาร": {
  "en": "iGenCo Co., Ltd. (IGENCO) · Delivering success and integrating data for management",
  "zh": "iGenCo Co., Ltd. (IGENCO) · 交付成功，整合管理数据"
 },
 "สนใจข้อมูลเพิ่มเติมหรือต้องการคำปรึกษา?": {
  "en": "Want more information or a consultation?",
  "zh": "想了解更多信息或获取咨询？"
 },
 "เมนูเกี่ยวกับเรา": {
  "en": "About us menu",
  "zh": "关于我们菜单"
 },
 "ภาพผู้บริหารและทีมงาน บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Photo of the executives and team of IGENCO Co., Ltd.",
  "zh": "IGENCO 有限公司管理层与团队照片"
 },
 "นโยบายบริษัท วิสัยทัศน์และพันธกิจ - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Company Policy, Vision and Mission - IGENCO Co., Ltd.",
  "zh": "公司政策、愿景与使命 - IGENCO 有限公司"
 },
 "CORPORATE POLICY · นโยบายและเจตนารมณ์องค์กร": {
  "en": "CORPORATE POLICY · Corporate policy and intent",
  "zh": "CORPORATE POLICY · 企业政策与宗旨"
 },
 "เจตนารมณ์ วิสัยทัศน์ และพันธกิจในการขับเคลื่อนวิศวกรรมซอฟต์แวร์ไทยสู่ความเป็นเลิศตามมาตรฐานสากล ภายใต้หลักบรรษัทภิบาล": {
  "en": "The intent, vision and mission to drive Thai software engineering toward excellence at international standards under corporate governance.",
  "zh": "以公司治理为基础，推动泰国软件工程迈向国际标准卓越水平的宗旨、愿景与使命。"
 },
 "ผู้นำด้านระบบเทคโนโลยีสารสนเทศ": {
  "en": "Leader in information technology systems",
  "zh": "信息技术系统的领导者"
 },
 "4 พันธกิจ": {
  "en": "4 missions",
  "zh": "4 项使命"
 },
 "ส่งมอบคุณค่าและโซลูชันทันสมัย": {
  "en": "Deliver value and modern solutions",
  "zh": "交付价值与现代化解决方案"
 },
 "ควบคุมคุณภาพตามมาตรฐานสากล": {
  "en": "Quality control to international standards",
  "zh": "按国际标准进行质量控制"
 },
 "ธรรมาภิบาล": {
  "en": "Good governance",
  "zh": "良好治理"
 },
 "ซื่อสัตย์ โปร่งใส ตรวจสอบได้": {
  "en": "Honest, transparent and accountable",
  "zh": "诚信、透明、可问责"
 },
 "วิสัยทัศน์ (VISION)": {
  "en": "Vision (VISION)",
  "zh": "愿景 (VISION)"
 },
 "\"เป็นผู้นำในด้านพัฒนาและให้บริการด้วยระบบเทคโนโลยีสารสนเทศด้วยบริการที่เป็นเลิศตามมาตรฐานสากล ภายใต้บรรษัทภิบาล\"": {
  "en": "\"To be a leader in developing and providing information technology systems with service excellence at international standards under corporate governance.\"",
  "zh": "“成为信息技术系统开发与服务领域的领导者，在公司治理下提供符合国际标准的卓越服务。”"
 },
 "บริษัท ไอเจนโก้ จำกัด ยึดมั่นในวิสัยทัศน์การเป็นผู้นำด้านเทคโนโลยีสารสนเทศ ที่ไม่เพียงมุ่งเน้นการสร้างสรรค์นวัตกรรมซอฟต์แวร์ที่ทันสมัยเท่านั้น แต่ยังให้ความสำคัญสูงสุดกับคุณภาพการบริการที่เป็นเลิศตามกรอบมาตรฐานสากล พร้อมทั้งดำเนินธุรกิจด้วยความซื่อสัตย์ โปร่งใส และมีธรรมาภิบาลในทุกมิติ": {
  "en": "IGENCO Co., Ltd. holds firmly to the vision of being a leader in information technology, focusing not only on creating modern software innovation but also on service quality of the highest standard within international frameworks, while conducting business with honesty, transparency and good governance in every dimension.",
  "zh": "IGENCO 有限公司坚持成为信息技术领导者的愿景，不仅专注于创造现代化的软件创新，更将国际标准框架下的卓越服务质量放在首位，并在各个层面以诚信、透明和良好治理开展业务。"
 },
 "พันธกิจ 4 ประการแห่งการส่งมอบคุณค่า (MISSION)": {
  "en": "The 4 missions of delivering value (MISSION)",
  "zh": "交付价值的四大使命 (MISSION)"
 },
 "01. ให้บริการทางด้านการวิเคราะห์ ออกแบบ พัฒนาระบบงานคอมพิวเตอร์ด้วยเทคโนโลยีสารสนเทศที่ทันสมัย": {
  "en": "01. Provide analysis, design and development of computer systems using modern information technology",
  "zh": "01. 运用现代信息技术，提供计算机系统的分析、设计与开发服务"
 },
 "— มุ่งมั่นสร้างสรรค์โซลูชันระบบงานที่ตอบสนองความต้องการในยุคดิจิทัล ด้วยสถาปัตยกรรมซอฟต์แวร์ที่ทันสมัย แม่นยำ และปลอดภัยสูง": {
  "en": "— Committed to creating system solutions that meet the needs of the digital era with modern, accurate and highly secure software architecture.",
  "zh": "— 致力于以现代、精准且高度安全的软件架构，打造满足数字时代需求的系统解决方案。"
 },
 "02. ปฏิบัติงานตามหลักวิชาการ ใช้ความรู้และประสบการณ์ที่เชี่ยวชาญของบุคลากรอย่างมืออาชีพ": {
  "en": "02. Work according to academic principles, using the knowledge and expert experience of our people professionally",
  "zh": "02. 遵循专业原则开展工作，以专业态度运用团队的知识与丰富经验"
 },
 "— ดำเนินงานบนรากฐานของวิศวกรรมซอฟต์แวร์ที่ได้มาตรฐานสากล ผสานความเชี่ยวชาญของทีมงานที่มีประสบการณ์ในสายงาน IT มายาวนานกว่า 20 ปี": {
  "en": "— Operates on a foundation of internationally standard software engineering, combining the expertise of a team with more than 20 years of IT experience.",
  "zh": "— 以国际标准的软件工程为基础，结合拥有 20 多年 IT 经验的团队的专业能力开展工作。"
 },
 "03. ส่งมอบงานที่มีคุณภาพ สอดคล้องกับความต้องการของลูกค้า": {
  "en": "03. Deliver quality work that meets customers' needs",
  "zh": "03. 交付符合客户需求的高质量成果"
 },
 "— ยึดถือความพึงพอใจและความสำเร็จขององค์กรลูกค้าเป็นหัวใจสำคัญ ใส่ใจในทุกขั้นตอนเพื่อส่งมอบผลงานที่สร้างประโยชน์และคุณค่าอย่างแท้จริง": {
  "en": "— Puts customer satisfaction and success at the heart of everything, caring about every step to deliver work that creates genuine benefit and value.",
  "zh": "— 以客户满意与成功为核心，关注每一个环节，交付真正创造效益与价值的成果。"
 },
 "04. ดำเนินกิจการด้วยความซื่อสัตย์และโปร่งใส โดยยึดหลักบรรษัทภิบาล": {
  "en": "04. Conduct business with honesty and transparency based on corporate governance",
  "zh": "04. 以公司治理为原则，诚信、透明地经营业务"
 },
 "— ยึดมั่นในการกำกับดูแลกิจการที่ดี มีจริยธรรม โปร่งใส ตรวจสอบได้ เพื่อสร้างความมั่นคง ยั่งยืน และความไว้วางใจระยะยาวต่อผู้มีส่วนได้ส่วนเสียทุกฝ่าย": {
  "en": "— Adheres to good, ethical, transparent and accountable governance to build stability, sustainability and long-term trust among all stakeholders.",
  "zh": "— 坚持良好、合乎道德、透明且可问责的治理，为所有利益相关方建立稳定、可持续的长期信任。"
 },
 "ปรัชญาการทำงานที่มุ่งเน้นลูกค้าและคุณภาพที่เหนือความประทับใจ": {
  "en": "A working philosophy focused on customers and quality beyond expectations",
  "zh": "以客户为中心、品质超出预期的工作理念"
 },
 "การทำงานอย่างใกล้ชิดกับลูกค้า (Close Client Collaboration)": {
  "en": "Close Client Collaboration",
  "zh": "与客户紧密合作 (Close Client Collaboration)"
 },
 "— ใส่ใจในทุกขั้นตอนและแนวทางการพัฒนาระบบ เพื่อให้มั่นใจว่างบประมาณและโซลูชันที่ได้จะตอบสนองเป้าหมายและความต้องการของลูกค้าอย่างแท้จริง": {
  "en": "— Care in every step and approach of system development to ensure the budget and solutions truly meet the customer's goals and needs.",
  "zh": "— 关注系统开发的每个步骤与方法，确保预算与解决方案真正满足客户的目标与需求。"
 },
 "ผลิตภัณฑ์คุณภาพแบรนด์ IGENCO (Proprietary Innovation)": {
  "en": "Quality IGENCO brand products (Proprietary Innovation)",
  "zh": "IGENCO 品牌优质产品 (Proprietary Innovation)"
 },
 "— วิจัยและพัฒนาผลิตภัณฑ์ระบบงานคอมพิวเตอร์ที่ได้มาตรฐาน เพื่อเป็นทางเลือกที่มีประสิทธิภาพในรูปแบบ Web Application คุณภาพสูง": {
  "en": "— Researches and develops standard computer system products as an effective alternative in the form of high-quality web applications.",
  "zh": "— 研发符合标准的计算机系统产品，以高品质 Web 应用的形式提供高效的替代方案。"
 },
 "ความต่อเนื่องและยั่งยืนตามมาตรฐานสากล (Sustainability & Governance)": {
  "en": "Continuity and sustainability at international standards (Sustainability & Governance)",
  "zh": "符合国际标准的持续性与可持续发展 (Sustainability & Governance)"
 },
 "— ควบคุมคุณภาพตามมาตรฐาน ISO/IEC 29110 พร้อมดำเนินงานด้วยความซื่อสัตย์ โปร่งใส และสร้างความไว้วางใจระยะยาว": {
  "en": "— Controls quality to ISO/IEC 29110 while operating with honesty, transparency and long-term trust.",
  "zh": "— 按 ISO/IEC 29110 标准控制质量，并以诚信、透明和长期信任开展业务。"
 },
 "ภาพสัญลักษณ์วิสัยทัศน์ นโยบายบริษัท ไอเจนโก้ จำกัด": {
  "en": "Symbol image of the vision and policy of IGENCO Co., Ltd.",
  "zh": "IGENCO 有限公司愿景与政策标志图"
 },
 "ค่านิยมและวัฒนธรรมองค์กร (Small & Smart) - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Values & Corporate Culture (Small & Smart) - IGENCO Co., Ltd.",
  "zh": "价值观与企业文化 (Small & Smart) - IGENCO 有限公司"
 },
 "CULTURE & CORE VALUES · ค่านิยมและวัฒนธรรมองค์กร": {
  "en": "CULTURE & CORE VALUES · Values and corporate culture",
  "zh": "CULTURE & CORE VALUES · 价值观与企业文化"
 },
 "แนวคิด Small & SMART": {
  "en": "The Small & SMART concept",
  "zh": "Small & SMART 理念"
 },
 "หล่อหลอมด้วยวิถีคิดแบบ \"Technical Guys\" บนหลักการรองรับการเปลี่ยนแปลง และค่านิยมหลัก SMART เพื่อการเติบโตอย่างมั่นคง": {
  "en": "Shaped by a \"Technical Guys\" mindset, the principle of embracing change and the core SMART values for steady growth.",
  "zh": "以“Technical Guys”思维、拥抱变化的原则以及 SMART 核心价值观为基础，实现稳健成长。"
 },
 "รองรับการเปลี่ยนแปลงทางเทคโนโลยี": {
  "en": "Embracing technological change",
  "zh": "拥抱技术变革"
 },
 "บ้านหลังที่สอง & ความคล่องตัว": {
  "en": "A second home & agility",
  "zh": "第二个家与灵活敏捷"
 },
 "ค่านิยมหลัก 5 เสาหลักขององค์กร": {
  "en": "5 core pillars of our values",
  "zh": "企业价值观的 5 大支柱"
 },
 "พลังร่วม คุณธรรม และความโปร่งใส": {
  "en": "Synergy, morality and transparency",
  "zh": "协同、道德与透明"
 },
 "องค์กรที่เกิดขึ้นมาพร้อมกับ \"การรองรับการเปลี่ยนแปลง\"": {
  "en": "An organization born with \"the ability to embrace change\"",
  "zh": "天生具备“拥抱变化”能力的组织"
 },
 "โลกแห่งเทคโนโลยีสมัยใหม่มักจะมาพร้อมกับความเปลี่ยนแปลงใหม่ ๆ เสมอ": {
  "en": "The world of modern technology always comes with new changes",
  "zh": "现代科技的世界总是伴随着新的变化"
 },
 "ไอเจนโก้": {
  "en": "IGENCO",
  "zh": "IGENCO"
 },
 "จึงเป็นบริษัทฯ ที่เกิดขึ้นมาพร้อมกับความเปลี่ยนแปลง และเหตุผลหลักที่กำหนดความเป็นตัวตนของไอเจนโก้อยู่บนหลักการ": {
  "en": "is therefore a company born together with change, and the main reason defining its identity is the principle of",
  "zh": "因此，我们是一家伴随变化而生的公司，塑造公司特质的核心原则是"
 },
 "“รองรับการเปลี่ยนแปลง”": {
  "en": "\"embracing change\"",
  "zh": "“拥抱变化”"
 },
 "และด้วยความที่กลุ่มผู้ก่อตั้งเป็น": {
  "en": "And because the founding group has been",
  "zh": "而且由于创始团队"
 },
 "ในวงการไอทีมานาน และกล้าที่จะเปลี่ยนทัศนคติในการทำงานจากการยึดติดกับความสำเร็จจากรูปแบบบริษัทไอทีใหญ่ ปรับเปลี่ยนมาเป็นซอฟต์แวร์เฮาส์ขนาดกลาง เปลี่ยนกระบวนการคิด จากการใช้กรอบใหญ่มากำหนดวิธีการปฏิบัติงาน มาเป็นแนวทางใหม่ซึ่งเน้นตอบสนองต่อการเปลี่ยนแปลงทั้งทางด้านเทคโนโลยีและความต้องการของลูกค้า": {
  "en": "in the IT industry for a long time, and dared to change their working attitude from clinging to the success of a large IT company model to becoming a mid-sized software house, changing their thinking from letting a big framework dictate how work is done to a new approach that responds to both technological change and customer needs.",
  "zh": "长期从事 IT 行业，并敢于转变工作观念，从依赖大型 IT 公司模式的成功，转型为中型软件公司；改变思维方式，从由大框架决定工作方法，转向注重响应技术变化与客户需求的新方式。"
 },
 "และเพื่อให้ตอบสนองต่อโลกไอทีสมัยใหม่ เราจึงต้องการรักษาให้บริษัทคงอยู่ในแนวคิด": {
  "en": "And to respond to the modern IT world, we want to keep the company within the concept of",
  "zh": "为了适应现代 IT 世界，我们希望公司始终保持以下理念"
 },
 "SMALL (บ้านหลังที่สอง & ความคล่องตัว)": {
  "en": "SMALL (second home & agility)",
  "zh": "SMALL（第二个家与灵活敏捷）"
 },
 "— เป็นบริษัทขนาดไม่ใหญ่มาก เปรียบเสมือนบ้านหลังที่สองของทีมงาน มีความรวดเร็วในการตัดสินใจ และสามารถตอบสนองต่อการเปลี่ยนแปลงได้ในทันท่วงที": {
  "en": "— A company that is not very large, like a second home for the team, with quick decision-making and the ability to respond to change in good time.",
  "zh": "— 公司规模不大，像团队的第二个家，决策迅速，能够及时应对变化。"
 },
 "SMART (ค่านิยมหลักขององค์กร)": {
  "en": "SMART (core corporate values)",
  "zh": "SMART（企业核心价值观）"
 },
 "— ความสมาร์ทขององค์กร ไม่ใช่แค่ใครคนใดคนหนึ่ง แต่คือความสมาร์ทของชาวไอเจนโก้ทุกคน ผ่านการสร้างพลังร่วม คุณธรรม ความรับผิดชอบ และความโปร่งใส": {
  "en": "— The organization's smartness is not any single person's, but the smartness of every IGENCO member, built through synergy, morality, responsibility and transparency.",
  "zh": "— 企业的“智慧”不属于某一个人，而是每位 IGENCO 成员的智慧，来自协同、道德、责任与透明。"
 },
 "ค่านิยม 5 เสาหลัก (S - M - A - R - T)": {
  "en": "5 core values (S - M - A - R - T)",
  "zh": "5 大核心价值观 (S - M - A - R - T)"
 },
 "บริษัทฯ ได้กำหนดค่านิยมหลักของธุรกิจ (Core Value) เพื่อให้บริษัทบรรลุเป้าหมาย ด้วยความถูกต้องและสอดคล้องกับแนวทางการดำเนินธุรกิจ วันนี้เราเป็นบริษัทขนาดไม่ใหญ่มาก (Small) องค์กรจึงเปรียบเสมือนบ้านหลังที่สองของทีมงาน มีความรวดเร็วในการตัดสินใจ และมีค่านิยมหลักคือ": {
  "en": "The company has defined its core values to help it reach its goals with integrity and in line with its business approach. Today we are a small company (Small), like a second home for the team, with quick decision-making and the following core values:",
  "zh": "公司制定了核心价值观，以确保以正直并符合经营方针的方式实现目标。如今我们是一家规模不大 (Small) 的公司，如同团队的第二个家，决策迅速，核心价值观如下："
 },
 "S — Synergy (การสร้างพลังร่วมและการทำงานเป็นทีม):": {
  "en": "S — Synergy (collective power and teamwork):",
  "zh": "S — Synergy（协同合力与团队合作）："
 },
 "ความรู้สึกร่วมเป็นส่วนหนึ่งของทีมและบริษัท ความร่วมมือร่วมใจ ความสามัคคี การประสานและผนึกกำลังโดยผ่านกระบวนการทำงานเป็นทีม เพื่อขับเคลื่อนพันธกิจของบริษัทสู่เป้าหมายร่วมกัน": {
  "en": "A sense of being part of the team and the company, cooperation, unity, coordination and combined strength through teamwork, driving the company's mission toward common goals.",
  "zh": "作为团队与公司一员的归属感，通过团队合作实现协作、团结、协调与合力，共同推动公司使命走向目标。"
 },
 "M — Morality (ยึดมั่นในคุณธรรม):": {
  "en": "M — Morality (upholding morality):",
  "zh": "M — Morality（坚守道德）："
 },
 "ยึดมั่นในหลักความถูกต้อง ความดีงาม ความเสียสละ และจรรยาบรรณในการประกอบวิชาชีพ เพื่อสร้างความน่าเชื่อถือและความภาคภูมิใจในผลงานที่ส่งมอบ": {
  "en": "Upholds integrity, goodness, selflessness and professional ethics to build credibility and pride in the work delivered.",
  "zh": "坚持正直、善良、无私与职业道德，使交付的成果值得信赖并引以为豪。"
 },
 "A — Accountability (มีความรับผิดชอบต่อผลการปฏิบัติงานตามหน้าที่):": {
  "en": "A — Accountability (accountable for performance of duties):",
  "zh": "A — Accountability（对职责履行负责）："
 },
 "เข้าใจถึงสิทธิและหน้าที่ มีความสำนึกและความรับผิดชอบต่อสังคม ใส่ใจปัญหาและมีแนวทางในการบริหารจัดการปัญหาอย่างมืออาชีพ เคารพในความคิดเห็นของผู้อื่น รวมทั้งการเปิดโอกาสและการพร้อมที่จะถูกตรวจสอบและประเมินผล": {
  "en": "Understands rights and duties, has social awareness and responsibility, cares about problems and manages them professionally, respects others' opinions, and is open and ready to be reviewed and evaluated.",
  "zh": "了解权利与义务，具有社会意识与责任感，关注问题并以专业方式处理，尊重他人意见，并愿意接受审查与评估。"
 },
 "R — Responsibility (เข้าใจในภาระหน้าที่ สิ่งที่ต้องรับผิดชอบ):": {
  "en": "R — Responsibility (understanding one's duties and what one must be responsible for):",
  "zh": "R — Responsibility（明确职责与应承担的责任）："
 },
 "ปฏิบัติงานด้วยความสำนึกในหน้าที่อย่างเต็มความสามารถ จริงใจ ซื่อสัตย์และเข้าใจในสิ่งที่ต้องรับผิดชอบต่อตนเอง ทีมงาน และลูกค้า": {
  "en": "Performs duties conscientiously with full ability, sincerity and honesty, and understands what one is responsible for toward oneself, the team and customers.",
  "zh": "以责任心全力履行职责，真诚、诚实，并明确自己对自身、团队和客户应承担的责任。"
 },
 "T — Transparency (ความโปร่งใสในการทำงาน):": {
  "en": "T — Transparency (transparency in work):",
  "zh": "T — Transparency（工作透明）："
 },
 "มีการเปิดเผยข้อมูลอย่างโปร่งใส สามารถตรวจสอบได้ทุกขั้นตอน และมีระบบการทำงานที่ชัดเจนตามมาตรฐานสากล": {
  "en": "Discloses information transparently, can be audited at every step, and has clear working systems in line with international standards.",
  "zh": "信息公开透明，每个环节均可审查，并具备符合国际标准的清晰工作体系。"
 },
 "แผนผังการบริหาร (Interactive Org Chart) - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Management Structure (Interactive Org Chart) - IGENCO Co., Ltd.",
  "zh": "管理架构 (Interactive Org Chart) - IGENCO 有限公司"
 },
 "ORGANIZATION CHART · แผนผังการบริหาร": {
  "en": "ORGANIZATION CHART · Management structure",
  "zh": "ORGANIZATION CHART · 管理架构"
 },
 "คลิกเลือกตำแหน่งหรือฝ่ายงานที่ต้องการเพื่อดูบทบาทหน้าที่และความรับผิดชอบของแต่ละสายงานภายใต้มาตรฐาน ISO/IEC 29110": {
  "en": "Click a position or department to see the roles and responsibilities of each line of work under the ISO/IEC 29110 standard.",
  "zh": "点击职位或部门，查看各业务线在 ISO/IEC 29110 标准下的职责与分工。"
 },
 "ผู้บริหารสูงสุดและกำหนดยุทธศาสตร์": {
  "en": "Top executive and strategy setting",
  "zh": "最高管理层与战略制定"
 },
 "3 สายงาน": {
  "en": "3 divisions",
  "zh": "3 大业务线"
 },
 "บริหาร · การขายและการตลาด · สารสนเทศ": {
  "en": "Administration · Sales & Marketing · Information Technology",
  "zh": "行政 · 销售与市场 · 信息技术"
 },
 "11 ฝ่าย": {
  "en": "11 departments",
  "zh": "11 个部门"
 },
 "ทีมผู้เชี่ยวชาญเฉพาะด้านครบวงจร": {
  "en": "A full range of specialist teams",
  "zh": "涵盖各专业领域的完整团队"
 },
 "มาตรฐานวิศวกรรมซอฟต์แวร์สากล": {
  "en": "International software engineering standards",
  "zh": "国际软件工程标准"
 },
 "ทั้งหมด (3 สายงาน)": {
  "en": "All (3 divisions)",
  "zh": "全部（3 条业务线）"
 },
 "สายบริหาร": {
  "en": "Administration Division",
  "zh": "行政线"
 },
 "สายการขายและการตลาด": {
  "en": "Sales & Marketing Division",
  "zh": "销售与市场线"
 },
 "สายสารสนเทศ": {
  "en": "Information Technology Division",
  "zh": "信息技术线"
 },
 "ผังโครงสร้าง": {
  "en": "Structure chart",
  "zh": "架构图"
 },
 "มุมมองการ์ด": {
  "en": "Card view",
  "zh": "卡片视图"
 },
 "กางทั้งหมด": {
  "en": "Expand all",
  "zh": "全部展开"
 },
 "ย่อทั้งหมด": {
  "en": "Collapse all",
  "zh": "全部收起"
 },
 "กรรมการผู้จัดการบริษัท": {
  "en": "Managing Director",
  "zh": "总经理"
 },
 "รองกรรมการสายบริหาร": {
  "en": "Deputy Managing Director, Administration",
  "zh": "行政副总经理"
 },
 "4 ฝ่ายงาน": {
  "en": "4 departments",
  "zh": "4 个部门"
 },
 "ซ่อนฝ่าย": {
  "en": "Hide departments",
  "zh": "收起部门"
 },
 "ฝ่ายบุคคล": {
  "en": "Human Resources Department",
  "zh": "人事部"
 },
 "ฝ่ายผู้จัดการทั่วไป": {
  "en": "General Manager Department",
  "zh": "总经理办公室"
 },
 "ฝ่ายจัดซื้อ - คลัง": {
  "en": "Procurement & Warehouse Department",
  "zh": "采购与仓储部"
 },
 "ฝ่ายบัญชี - การเงิน": {
  "en": "Accounting & Finance Department",
  "zh": "会计与财务部"
 },
 "รองกรรมการสายการขายและการตลาด": {
  "en": "Deputy Managing Director, Sales & Marketing",
  "zh": "销售与市场副总经理"
 },
 "3 ฝ่ายงาน": {
  "en": "3 departments",
  "zh": "3 个部门"
 },
 "ฝ่ายการตลาด": {
  "en": "Marketing Department",
  "zh": "市场部"
 },
 "ฝ่ายการขาย": {
  "en": "Sales Department",
  "zh": "销售部"
 },
 "ฝ่ายส่งเสริมการขาย": {
  "en": "Sales Promotion Department",
  "zh": "促销部"
 },
 "รองกรรมการสายสารสนเทศ": {
  "en": "Deputy Managing Director, Information Technology",
  "zh": "信息技术副总经理"
 },
 "ระบบงานธุรกิจระดับองค์กร": {
  "en": "Enterprise-level business systems",
  "zh": "企业级业务系统"
 },
 "นวัตกรรมซอฟต์แวร์ประยุกต์": {
  "en": "Applied software innovation",
  "zh": "应用软件创新"
 },
 "การตลาดดิจิทัลและออนไลน์": {
  "en": "Digital and online marketing",
  "zh": "数字与在线营销"
 },
 "ฮาร์ดแวร์และความปลอดภัย": {
  "en": "Hardware and security",
  "zh": "硬件与安全"
 },
 "กำหนดทิศทางยุทธศาสตร์ นโยบายคุณภาพ การลงทุน และการกำกับดูแลการดำเนินงานให้เป็นไปตามหลักธรรมาภิบาลและมาตรฐานสากล": {
  "en": "Sets strategic direction, quality policy and investment, and oversees operations in line with good governance and international standards.",
  "zh": "制定战略方向、质量政策与投资决策，并按照良好治理与国际标准监督运营。"
 },
 "บทบาทและความรับผิดชอบหลัก:": {
  "en": "Key roles and responsibilities:",
  "zh": "主要职责："
 },
 "กำหนดยุทธศาสตร์และเป้าหมายการดำเนินธุรกิจระยะยาว": {
  "en": "Set long-term business strategy and goals",
  "zh": "制定长期经营战略与目标"
 },
 "ควบคุมนโยบายคุณภาพตามมาตรฐานสากล ISO/IEC 29110": {
  "en": "Oversee quality policy under the ISO/IEC 29110 international standard",
  "zh": "按照 ISO/IEC 29110 国际标准管控质量政策"
 },
 "ประสานงานพันธมิตรภาครัฐและเอกชนระดับประเทศ (BOI, depa, Software Park)": {
  "en": "Coordinate with national public and private partners (BOI, depa, Software Park)",
  "zh": "协调全国范围的政府与私营合作伙伴 (BOI, depa, Software Park)"
 },
 "กำกับดูแลการบริหารจัดการองค์กรภายใต้หลักธรรมาภิบาล": {
  "en": "Oversee organizational management under good governance",
  "zh": "在良好治理原则下监督组织管理"
 },
 "ค้นหาฝ่าย, ตำแหน่ง, หน้าที่...": {
  "en": "Search departments, positions, duties...",
  "zh": "搜索部门、职位、职责…"
 },
 "สมัครงาน (Interactive Careers) - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Careers (Interactive Careers) - IGENCO Co., Ltd.",
  "zh": "招聘信息 (Interactive Careers) - IGENCO 有限公司"
 },
 "CAREERS AT IGENCO · สมัครงานและร่วมงานกับเรา": {
  "en": "CAREERS AT IGENCO · Apply and work with us",
  "zh": "CAREERS AT IGENCO · 应聘并加入我们"
 },
 "คลิกเลือกตำแหน่งงานที่สนใจเพื่อดูหน้าที่ความรับผิดชอบและคุณสมบัติ หรือส่ง Resume ทาง E-mail: siraprapa@igenco.co.th": {
  "en": "Click a position you are interested in to see its duties and qualifications, or send your résumé by e-mail to siraprapa@igenco.co.th",
  "zh": "点击感兴趣的职位查看职责与任职要求，或将简历发送至邮箱 siraprapa@igenco.co.th"
 },
 "4 ตำแหน่ง": {
  "en": "4 positions",
  "zh": "4 个职位"
 },
 "8 สวัสดิการ": {
  "en": "8 benefits",
  "zh": "8 项福利"
 },
 "ประกัน กองทุนสำรองฯ ทุนศึกษา โบนัส": {
  "en": "Insurance, provident fund, study grants, bonus",
  "zh": "保险、公积金、学习资助、奖金"
 },
 "ออนไลน์ 100%": {
  "en": "100% online",
  "zh": "100% 在线"
 },
 "ส่ง Resume ทาง E-mail ไม่ต้องเดินทาง": {
  "en": "Send your résumé by e-mail, no travel needed",
  "zh": "通过邮件发送简历，无需亲自前往"
 },
 "ฝ่ายบุคคล: คุณศิรประภา เพชรทิม": {
  "en": "HR: Ms. Siraprapa Phetthim",
  "zh": "人事部：Siraprapa Phetthim 女士"
 },
 "ทั้งหมด": {
  "en": "All",
  "zh": "全部"
 },
 "ตำแหน่งงานที่เปิดรับ": {
  "en": "Open positions",
  "zh": "招聘职位"
 },
 "สวัสดิการ": {
  "en": "Benefits",
  "zh": "福利"
 },
 "ข้อมูลติดต่อสมัครงาน": {
  "en": "Application contact information",
  "zh": "应聘联系方式"
 },
 "มุมมองรายการ": {
  "en": "List view",
  "zh": "列表视图"
 },
 "ร่วมงานกับ บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Work with IGENCO Co., Ltd.",
  "zh": "加入 IGENCO 有限公司"
 },
 "บริษัท ไอเจนโก้ จำกัด ต้องการผู้ร่วมงานที่มีความสามารถและชอบความท้าทายในการทำงานและแสวงหาความก้าวหน้าเพื่อร่วมพัฒนาและเจริญเติบโตไปพร้อมกับบริษัท โดยผู้มีความสนใจสมัครงาน สามารถติดต่อส่ง e-mail มาที่ siraprapa@igenco.co.th โดยไม่จำเป็นต้องเสียค่าใช้จ่ายในการเดินทางมาที่บริษัท ตำแหน่งดังต่อไปนี้": {
  "en": "IGENCO Co., Ltd. is looking for capable colleagues who enjoy challenging work and seek progress, to grow and develop together with the company. Interested applicants can send an e-mail to siraprapa@igenco.co.th without any travel cost to the company. The following positions are open:",
  "zh": "IGENCO 有限公司诚邀有能力、喜欢挑战并追求进步的伙伴，与公司共同成长。有意应聘者可将邮件发送至 siraprapa@igenco.co.th，无需承担前往公司的差旅费用。现开放以下职位："
 },
 "หน้าที่ความรับผิดชอบ": {
  "en": "Duties and responsibilities",
  "zh": "工作职责"
 },
 "คุณสมบัติของผู้สมัคร / หน้าที่ความรับผิดชอบ": {
  "en": "Applicant qualifications / duties and responsibilities",
  "zh": "应聘者资格 / 工作职责"
 },
 "สวัสดิการที่พนักงานจะได้รับ": {
  "en": "Benefits employees receive",
  "zh": "员工福利"
 },
 "- 1. การรักษาพยาบาล ประกันสุขภาพ ประกันชีวิต ประกันอุบัติเหตุ": {
  "en": "- 1. Medical treatment, health insurance, life insurance, accident insurance",
  "zh": "- 1. 医疗保障、健康保险、人寿保险、意外保险"
 },
 "ติดต่อสมัครงาน": {
  "en": "Apply for a job",
  "zh": "应聘职位"
 },
 "APPLY NOW // สมัครงานออนไลน์": {
  "en": "APPLY NOW // Apply online",
  "zh": "APPLY NOW // 在线应聘"
 },
 "ส่ง Resume ทาง E-mail": {
  "en": "Send your résumé by e-mail",
  "zh": "通过邮件发送简历"
 },
 "โทร: 0-2523-3559 / 063-5254850": {
  "en": "Tel: 0-2523-3559 / 063-5254850",
  "zh": "电话：0-2523-3559 / 063-5254850"
 },
 "ค้นหาตำแหน่ง, ทักษะ, สวัสดิการ...": {
  "en": "Search positions, skills, benefits...",
  "zh": "搜索职位、技能、福利…"
 },
 "การคุ้มครองข้อมูลส่วนบุคคล (PDPA) - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Personal Data Protection (PDPA) - IGENCO Co., Ltd.",
  "zh": "个人数据保护 (PDPA) - IGENCO 有限公司"
 },
 "PDPA & PRIVACY · การคุ้มครองข้อมูลส่วนบุคคล": {
  "en": "PDPA & PRIVACY · Personal data protection",
  "zh": "PDPA & PRIVACY · 个人数据保护"
 },
 "บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่านตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562": {
  "en": "IGENCO Co., Ltd. places great importance on protecting your personal data under the Personal Data Protection Act B.E. 2562 (2019).",
  "zh": "IGENCO 有限公司高度重视依据泰国《个人数据保护法》(佛历 2562 年/2019 年) 保护您的个人数据。"
 },
 "คุ้มครองข้อมูลตามกฎหมายไทย": {
  "en": "Data protection under Thai law",
  "zh": "依据泰国法律保护数据"
 },
 "มาตรฐานความปลอดภัยข้อมูลองค์กร": {
  "en": "Enterprise data security standards",
  "zh": "企业数据安全标准"
 },
 "4 เอกสาร": {
  "en": "4 documents",
  "zh": "4 份文件"
 },
 "ประกาศและแบบคำร้องขอใช้สิทธิ": {
  "en": "Notices and data subject rights request form",
  "zh": "公告与数据主体权利请求表"
 },
 "โปร่งใส": {
  "en": "Transparent",
  "zh": "透明"
 },
 "เคารพสิทธิเจ้าของข้อมูลทุกขั้นตอน": {
  "en": "Respecting data subjects' rights at every step",
  "zh": "在每个环节尊重数据主体权利"
 },
 "นโยบายการคุ้มครองข้อมูลส่วนบุคคล": {
  "en": "Personal Data Protection Policy",
  "zh": "个人数据保护政策"
 },
 "แบบคำร้องขอใช้สิทธิของเจ้าของข้อมูล": {
  "en": "Data subject rights request form",
  "zh": "数据主体权利请求表"
 },
 "คำประกาศความเป็นส่วนตัวกล้องวงจรปิด": {
  "en": "CCTV privacy notice",
  "zh": "闭路电视 (CCTV) 隐私声明"
 },
 "ประกาศความเป็นส่วนตัวผู้สมัครงาน": {
  "en": "Job applicant privacy notice",
  "zh": "求职者隐私声明"
 },
 "เอกสารการคุ้มครองข้อมูลส่วนบุคคล (PDPA Documents)": {
  "en": "Personal Data Protection documents (PDPA Documents)",
  "zh": "个人数据保护文件 (PDPA Documents)"
 },
 "บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่าน เพื่อให้ท่านมั่นใจว่าข้อมูลส่วนบุคคลของท่านจะได้รับความคุ้มครองตาม": {
  "en": "IGENCO Co., Ltd. places great importance on protecting your personal data, to assure you that your personal data is protected under the",
  "zh": "IGENCO 有限公司高度重视保护您的个人数据，确保您的个人数据受以下法律保护："
 },
 "พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)": {
  "en": "Personal Data Protection Act B.E. 2562 (2019) (PDPA)",
  "zh": "《个人数据保护法》佛历 2562 年 (2019 年) (PDPA)"
 },
 "นโยบายการคุ้มครองข้อมูลส่วนบุคคล (Privacy Policy) — PDF": {
  "en": "Personal Data Protection Policy (Privacy Policy) — PDF",
  "zh": "个人数据保护政策 (Privacy Policy) — PDF"
 },
 "แบบคำร้องขอใช้สิทธิของเจ้าของข้อมูลส่วนบุคคล — PDF": {
  "en": "Data subject rights request form — PDF",
  "zh": "个人数据主体权利请求表 — PDF"
 },
 "คำประกาศเกี่ยวกับความเป็นส่วนตัวในการใช้กล้องวงจรปิด (CCTV Privacy Notice) — PDF": {
  "en": "Privacy notice for the use of CCTV (CCTV Privacy Notice) — PDF",
  "zh": "闭路电视使用隐私声明 (CCTV Privacy Notice) — PDF"
 },
 "คำประกาศเกี่ยวกับความเป็นส่วนตัวสำหรับผู้สมัครงานและผู้ปฏิบัติงาน — PDF": {
  "en": "Privacy notice for job applicants and workers — PDF",
  "zh": "求职者及工作人员隐私声明 — PDF"
 },
 "ข้อมูลส่วนบุคคลที่เราเก็บรวบรวม": {
  "en": "Personal data we collect",
  "zh": "我们收集的个人数据"
 },
 "บริษัทฯ อาจเก็บรวบรวมข้อมูลส่วนบุคคลของท่านเมื่อท่านใช้งานเว็บไซต์ ติดต่อสอบถาม หรือใช้บริการระบบของเรา ได้แก่:": {
  "en": "The company may collect your personal data when you use the website, make enquiries or use our systems, including:",
  "zh": "当您使用网站、咨询或使用我们的系统时，公司可能收集您的个人数据，包括："
 },
 "ข้อมูลการระบุตัวตน": {
  "en": "Identification data",
  "zh": "身份识别信息"
 },
 "เช่น ชื่อ-นามสกุล, ตำแหน่ง, ชื่อองค์กร หรือหน่วยงาน": {
  "en": "e.g. full name, position, organization or agency name",
  "zh": "例如姓名、职位、机构或部门名称"
 },
 "ข้อมูลการติดต่อ": {
  "en": "Contact data",
  "zh": "联系信息"
 },
 "เช่น หมายเลขโทรศัพท์, ที่อยู่อีเมล, ที่อยู่สถานที่ทำงาน": {
  "en": "e.g. phone number, e-mail address, workplace address",
  "zh": "例如电话号码、电子邮箱、工作地址"
 },
 "ข้อมูลทางเทคนิค": {
  "en": "Technical data",
  "zh": "技术数据"
 },
 "เช่น IP Address, ชนิดเบราว์เซอร์, คุกกี้ และประวัติการเข้าชมเว็บไซต์": {
  "en": "e.g. IP address, browser type, cookies and website browsing history",
  "zh": "例如 IP 地址、浏览器类型、Cookie 以及网站浏览记录"
 },
 "วัตถุประสงค์ในการเก็บรวบรวมและใช้ข้อมูล": {
  "en": "Purposes of collecting and using data",
  "zh": "收集和使用数据的目的"
 },
 "เพื่อการติดต่อประสานงาน ตอบข้อซักถาม และให้คำปรึกษาด้านระบบเทคโนโลยีสารสนเทศ": {
  "en": "To coordinate, answer enquiries and provide consulting on information technology systems",
  "zh": "用于沟通协调、解答咨询以及提供信息技术系统咨询"
 },
 "เพื่อจัดทำข้อเสนอโครงการ สัญญา และการส่งมอบงานบริการตามมาตรฐานสากล": {
  "en": "To prepare project proposals, contracts and deliver services to international standards",
  "zh": "用于编制项目方案、合同并按国际标准交付服务"
 },
 "เพื่อปรับปรุงประสิทธิภาพเว็บไซต์และความปลอดภัยของระบบสารสนเทศ": {
  "en": "To improve website performance and the security of information systems",
  "zh": "用于提升网站性能和信息系统安全"
 },
 "เพื่อปฏิบัติตามข้อกำหนดของกฎหมายและหน่วยงานกำกับดูแลที่เกี่ยวข้อง": {
  "en": "To comply with the requirements of law and relevant regulatory authorities",
  "zh": "用于遵守法律及相关监管机构的要求"
 },
 "สิทธิของเจ้าของข้อมูลส่วนบุคคลและการติดต่อ": {
  "en": "Data subject rights and contact",
  "zh": "数据主体权利与联系方式"
 },
 "ท่านมีสิทธิขอเข้าถึง ขอรับสำเนา ขอแก้ไขให้ถูกต้อง ขอให้ลบหรือระงับการใช้ข้อมูลส่วนบุคคลของท่านได้ตามที่กฎหมาย PDPA กำหนด รวมถึงสามารถศึกษารายละเอียด": {
  "en": "You have the right to request access, obtain a copy, request correction, or request deletion or suspension of use of your personal data as provided by the PDPA, and you can also read more details in the",
  "zh": "您有权依据 PDPA 要求访问、获取副本、更正、删除或暂停使用您的个人数据，您还可以查阅"
 },
 "นโยบายการใช้คุกกี้ (Cookie Policy)": {
  "en": "Cookie Policy",
  "zh": "Cookie 政策"
 },
 "เพิ่มเติมได้": {
  "en": "for more information",
  "zh": "了解更多详情"
 },
 "ติดต่อเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล:": {
  "en": "Contact the Data Protection Officer:",
  "zh": "联系数据保护官："
 },
 "บริษัท ไอเจนโก้ จำกัด โทร `0-2523-3559`": {
  "en": "IGENCO Co., Ltd. Tel `0-2523-3559`",
  "zh": "IGENCO 有限公司 电话 `0-2523-3559`"
 },
 "(ชั้น 2)": {
  "en": "(2nd floor)",
  "zh": "（2 楼）"
 },
 "โทร": {
  "en": "Tel",
  "zh": "电话"
 },
 "(ชั้น 3)": {
  "en": "(3rd floor)",
  "zh": "（3 楼）"
 },
 "(สายด่วน)": {
  "en": "(hotline)",
  "zh": "（热线）"
 },
 "ที่ปรึกษาขึ้นทะเบียนกระทรวงการคลัง (ประเภทนิติบุคคล 4232 ระดับ 2)": {
  "en": "Consultant registered with the Ministry of Finance (juristic person, 4232, Level 2)",
  "zh": "财政部注册顾问（法人类别 4232，二级）"
 },
 "ได้รับการส่งเสริมการลงทุนจากสำนักงาน": {
  "en": "Granted investment promotion by the",
  "zh": "获得以下机构的投资扶持："
 },
 "ปรึกษาเรื่องทั่วไป / สนใจนำระบบไปใช้ในองค์กร": {
  "en": "General enquiry / interested in using our systems in your organization",
  "zh": "一般咨询 / 有意在贵机构使用我们的系统"
 },
 "iGenQ (ระบบบริหารคิวอัจฉริยะแบบ New Normal)": {
  "en": "iGenQ (New Normal intelligent queue management system)",
  "zh": "iGenQ（新常态智能排队管理系统）"
 },
 "iMme Application (แอปพลิเคชันระบบสั่งซื้อสินค้า)": {
  "en": "iMme Application (product ordering application)",
  "zh": "iMme Application（商品订购应用）"
 },
 "i-RealEstate (ระบบบริหารอสังหาริมทรัพย์)": {
  "en": "i-RealEstate (real estate management system)",
  "zh": "i-RealEstate（房地产管理系统）"
 },
 "iPOS (ระบบบริหารจุดขายหน้าร้าน)": {
  "en": "iPOS (in-store point-of-sale management system)",
  "zh": "iPOS（门店销售终端管理系统）"
 },
 "iSmartFlow (ระบบงานสารบรรณอิเล็กทรอนิกส์)": {
  "en": "iSmartFlow (electronic document management system)",
  "zh": "iSmartFlow（电子公文管理系统）"
 },
 "อื่นๆ / ขอใบเสนอราคา": {
  "en": "Other / request a quotation",
  "zh": "其他 / 申请报价"
 },
 "คัดลอกเบอร์โทร 0-2523-3559": {
  "en": "Copy phone number 0-2523-3559",
  "zh": "复制电话号码 0-2523-3559"
 },
 "คัดลอกเบอร์โทร 0-2523-3560": {
  "en": "Copy phone number 0-2523-3560",
  "zh": "复制电话号码 0-2523-3560"
 },
 "คัดลอกเบอร์โทร 06-3525-4850": {
  "en": "Copy phone number 06-3525-4850",
  "zh": "复制电话号码 06-3525-4850"
 },
 "คัดลอกอีเมล support@igenco.co.th": {
  "en": "Copy e-mail support@igenco.co.th",
  "zh": "复制邮箱 support@igenco.co.th"
 },
 "08X-XXX-XXXX หรือ 02-XXX-XXXX": {
  "en": "08X-XXX-XXXX or 02-XXX-XXXX",
  "zh": "08X-XXX-XXXX 或 02-XXX-XXXX"
 },
 "HEADQUARTERS & LOCATION // ตำแหน่งที่ตั้งสำนักงาน": {
  "en": "HEADQUARTERS & LOCATION // Office location",
  "zh": "HEADQUARTERS & LOCATION // 办公地点"
 },
 "ตำแหน่งที่ตั้ง": {
  "en": "Location",
  "zh": "地点"
 },
 "สำนักงานใหญ่": {
  "en": "Head office",
  "zh": "总部"
 },
 "สำนักงานใหญ่ บริษัท ไอเจนโก้ จำกัด (IGENCO) ตั้งอยู่บนถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร ใกล้สนามบินดอนเมือง และสะพานกลับรถเข้าฐานทัพอากาศ": {
  "en": "The head office of IGENCO Co., Ltd. is on Vibhavadi Rangsit Road, Sanambin, Don Mueang, Bangkok, near Don Mueang Airport and the Air Force Base U-turn bridge.",
  "zh": "IGENCO 有限公司总部位于曼谷廊曼区 Sanambin 街道 Vibhavadi Rangsit 路，靠近廊曼机场和空军基地掉头桥。"
 },
 "ข้อมูลสำนักงานใหญ่": {
  "en": "Head office information",
  "zh": "总部信息"
 },
 "แผนที่": {
  "en": "Map",
  "zh": "地图"
 },
 "ดาวเทียม": {
  "en": "Satellite",
  "zh": "卫星"
 },
 "ขยาย": {
  "en": "Expand",
  "zh": "放大"
 },
 "ติดต่อด่วนและนำทาง": {
  "en": "Quick contact and directions",
  "zh": "快速联系与导航"
 },
 "ข้อมูลสำนักงานใหญ่ บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Head office information of IGENCO Co., Ltd.",
  "zh": "IGENCO 有限公司总部信息"
 },
 "ที่อยู่:": {
  "en": "Address:",
  "zh": "地址："
 },
 "เลขที่ 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210": {
  "en": "89/35 Jukiawleng Building, 3rd Floor, Vibhavadi Rangsit Road, Sanambin, Don Mueang, Bangkok 10210",
  "zh": "曼谷市廊曼区 Sanambin 街道 Vibhavadi Rangsit 路 89/35 号 Jukiawleng 大厦 3 楼，邮编 10210"
 },
 "เบอร์โทรศัพท์:": {
  "en": "Phone:",
  "zh": "电话："
 },
 "0-2523-3559 (ต่อ 2), 0-2523-3560 (ต่อ 1), 063-525-4850 (ฝ่ายขาย)": {
  "en": "0-2523-3559 (ext. 2), 0-2523-3560 (ext. 1), 063-525-4850 (Sales)",
  "zh": "0-2523-3559（分机 2）、0-2523-3560（分机 1）、063-525-4850（销售部）"
 },
 "เลขประจำตัวผู้เสียภาษี:": {
  "en": "Tax ID:",
  "zh": "纳税人识别号："
 },
 "เวลาเปิดทำการ:": {
  "en": "Opening hours:",
  "zh": "营业时间："
 },
 "วันจันทร์ - วันศุกร์ เวลา 08:30 - 17:30 น. (แนะนำให้นัดหมายล่วงหน้าเพื่อเตรียมห้องประชุมและทีมผู้เชี่ยวชาญสาธิตระบบ)": {
  "en": "Monday - Friday, 08:30 - 17:30 (we recommend booking ahead so we can prepare a meeting room and a team of experts to demonstrate the systems)",
  "zh": "周一至周五 08:30 - 17:30（建议提前预约，以便我们准备会议室及专家团队进行系统演示）"
 },
 "แผนที่ภาพเส้นทางเข้าสู่อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต": {
  "en": "Map showing the route into Jukiawleng Building, 3rd floor, Vibhavadi Rangsit Road",
  "zh": "前往 Vibhavadi Rangsit 路 Jukiawleng 大厦 3 楼的路线地图"
 },
 "แนวทางสังเกตการเดินทางเข้าสู่อาคาร (Step-by-Step)": {
  "en": "Guide to finding the building (Step-by-Step)",
  "zh": "到达大楼指引 (Step-by-Step)"
 },
 "Step 01 · เดินทางบนถนนวิภาวดีรังสิต (ขาออก):": {
  "en": "Step 01 · Travel on Vibhavadi Rangsit Road (outbound):",
  "zh": "Step 01 · 沿 Vibhavadi Rangsit 路行驶（出城方向）："
 },
 "มุ่งหน้าไปทางสนามบินดอนเมือง / รังสิต สังเกตป้ายบอกทางสะพานกลับรถเข้าฐานทัพอากาศ": {
  "en": "Head toward Don Mueang Airport / Rangsit and look for the sign to the Air Force Base U-turn bridge.",
  "zh": "朝廊曼机场 / 兰实方向行驶，留意前往空军基地掉头桥的指示牌。"
 },
 "Step 02 · ชิดซ้ายขึ้นสะพานกลับรถ:": {
  "en": "Step 02 · Keep left onto the U-turn bridge:",
  "zh": "Step 02 · 靠左驶上掉头桥："
 },
 "ชิดซ้ายขึ้นสะพานกลับรถเข้าฐานทัพอากาศ (Air Force Base U-Turn Bridge)": {
  "en": "Keep left onto the Air Force Base U-turn bridge",
  "zh": "靠左驶上空军基地掉头桥 (Air Force Base U-Turn Bridge)"
 },
 "Step 03 · ผ่านประตูทางเข้าฐานทัพอากาศ / จุดกลับรถ:": {
  "en": "Step 03 · Pass the Air Force Base gate / U-turn point:",
  "zh": "Step 03 · 经过空军基地大门 / 掉头点："
 },
 "เลี้ยวตามแนวเส้นทางลูกศร เข้าสู่แนวกลุ่มอาคารสำนักงาน": {
  "en": "Turn following the arrows into the office building area",
  "zh": "按箭头方向转弯，进入办公楼区域"
 },
 "Step 04 · ถึงอาคารจูเคี่ยวเล้ง ชั้น 3:": {
  "en": "Step 04 · Arrive at Jukiawleng Building, 3rd floor:",
  "zh": "Step 04 · 抵达 Jukiawleng 大厦 3 楼："
 },
 "อาคารเลขที่ 89/35 ชั้น 3 สังเกตป้ายบริษัท ไอเจนโก้ จำกัด มีที่จอดรถสำหรับผู้มาติดต่อ": {
  "en": "Building no. 89/35, 3rd floor. Look for the IGENCO Co., Ltd. sign; parking is available for visitors.",
  "zh": "89/35 号楼 3 楼，请留意 IGENCO 有限公司的招牌，设有访客停车位。"
 },
 "คำแนะนำการเดินทางด้วยขนส่งสาธารณะและรถยนต์": {
  "en": "Travel advice by public transport and by car",
  "zh": "公共交通与自驾出行建议"
 },
 "รถไฟฟ้าสายสีแดง (SRT Red Line):": {
  "en": "SRT Red Line:",
  "zh": "泰国国铁红线 (SRT Red Line)："
 },
 "ลงสถานีดอนเมือง (Don Mueang Station) ต่อรถสาธารณะตามแนวถนนวิภาวดีรังสิตเพียง 5 นาที": {
  "en": "Get off at Don Mueang Station, then take public transport along Vibhavadi Rangsit Road for only 5 minutes.",
  "zh": "在廊曼站下车，再沿 Vibhavadi Rangsit 路乘公共交通仅需 5 分钟。"
 },
 "ใกล้สนามบินนานาชาติดอนเมือง:": {
  "en": "Near Don Mueang International Airport:",
  "zh": "靠近廊曼国际机场："
 },
 "เดินทางสะดวก อยู่ใกล้ท่าอากาศยานดอนเมือง เหมาะสำหรับการประสานงานและการเดินทางจากต่างจังหวัด": {
  "en": "Convenient to reach, close to Don Mueang Airport, suitable for coordination and for travelers from other provinces.",
  "zh": "交通便利，靠近廊曼机场，适合业务协调及外府来访人员。"
 },
 "รถโดยสารประจำทาง (ขสมก.):": {
  "en": "Public bus (BMTA):",
  "zh": "公交车 (BMTA)："
 },
 "สาย 29, 59, 95ก, 504, 510, 555 หรือรถตู้สายรังสิต-จตุจักร วิ่งผ่านหน้าอาคาร": {
  "en": "Routes 29, 59, 95A, 504, 510, 555 or the Rangsit–Chatuchak van pass in front of the building.",
  "zh": "29、59、95A、504、510、555 路公交或兰实—乍都乍面包车经过大楼门口。"
 },
 "รถยนต์ส่วนบุคคล:": {
  "en": "Private car:",
  "zh": "自驾："
 },
 "เดินทางบนถนนวิภาวดีรังสิต (ฝั่งขาออก มุ่งหน้าดอนเมือง/รังสิต) มีลานจอดรถรองรับผู้มาติดต่อภายในอาคาร": {
  "en": "Travel on Vibhavadi Rangsit Road (outbound, toward Don Mueang/Rangsit). Parking is available for visitors inside the building.",
  "zh": "沿 Vibhavadi Rangsit 路行驶（出城方向，朝廊曼/兰实）。大楼内设有访客停车场。"
 },
 "แกลเลอรีภาพข่าว": {
  "en": "News photo gallery",
  "zh": "新闻图片库"
 },
 "แผนที่เส้นทางเข้าสู่อาคารจูเคี่ยวเล้ง บริษัท ไอเจนโก้ จำกัด": {
  "en": "Map showing the route to Jukiawleng Building, IGENCO Co., Ltd.",
  "zh": "前往 IGENCO 有限公司 Jukiawleng 大厦的路线地图"
 },
 "นโยบายการใช้คุกกี้ (Cookie Policy) - IGENCO": {
  "en": "Cookie Policy - IGENCO",
  "zh": "Cookie 政策 (Cookie Policy) - IGENCO"
 },
 "COOKIE POLICY // นโยบายการใช้คุกกี้": {
  "en": "COOKIE POLICY // Cookie policy",
  "zh": "COOKIE POLICY // Cookie 政策"
 },
 "เว็บไซต์ของบริษัท ไอเจนโก้ จำกัด มีการใช้คุกกี้ (Cookies) เพื่อพัฒนาประสบการณ์การใช้งานและปรับปรุงประสิทธิภาพการให้บริการเว็บไซต์ของท่าน": {
  "en": "The website of IGENCO Co., Ltd. uses cookies to improve your experience and the performance of our website services.",
  "zh": "IGENCO 有限公司网站使用 Cookie，以改善您的使用体验并提升网站服务性能。"
 },
 "1. คุกกี้คืออะไร?": {
  "en": "1. What are cookies?",
  "zh": "1. 什么是 Cookie？"
 },
 "คุกกี้ (Cookies) คือไฟล์ข้อความขนาดเล็กที่ถูกจัดเก็บไว้ในคอมพิวเตอร์หรืออุปกรณ์สื่อสารของท่านเมื่อท่านเข้าชมเว็บไซต์ คุกกี้จะช่วยให้เว็บไซต์จดจำการตั้งค่า ความชอบส่วนบุคคล (เช่น ภาษา โหมดแสดงผลมืด/สว่าง) และช่วยให้ท่านใช้งานเว็บไซต์ได้อย่างราบรื่น": {
  "en": "Cookies are small text files stored on your computer or communication device when you visit a website. They help the website remember settings and personal preferences (such as language and dark/light display mode) and let you use the website smoothly.",
  "zh": "Cookie 是您访问网站时存储在计算机或通信设备上的小型文本文件。它们帮助网站记住设置和个人偏好（例如语言、深色/浅色显示模式），让您顺畅地使用网站。"
 },
 "2. ประเภทของคุกกี้ที่เราใช้": {
  "en": "2. Types of cookies we use",
  "zh": "2. 我们使用的 Cookie 类型"
 },
 "คุกกี้ที่จำเป็นสำหรับการทำงานของเว็บไซต์ (Strictly Necessary Cookies)": {
  "en": "Strictly Necessary Cookies",
  "zh": "网站运行必需的 Cookie (Strictly Necessary Cookies)"
 },
 "จำเป็นสำหรับการทำงานพื้นฐานของเว็บไซต์ เช่น การเลือกธีมมืด/สว่าง และการนำทางระบบรักษาความปลอดภัย": {
  "en": "Required for the basic functions of the website, such as choosing dark/light theme and security system navigation.",
  "zh": "网站基本功能所必需，例如选择深色/浅色主题以及安全系统导航。"
 },
 "คุกกี้เพื่อการวิเคราะห์และวัดผล (Analytical & Performance Cookies)": {
  "en": "Analytical & Performance Cookies",
  "zh": "分析与性能 Cookie (Analytical & Performance Cookies)"
 },
 "ช่วยให้เราเข้าใจการโต้ตอบของผู้ใช้งาน การเข้าถึงหน้าบทความข่าวสาร เพื่อนำมาปรับปรุงความเร็วและประสิทธิภาพของเว็บไซต์": {
  "en": "Help us understand how users interact and access news articles, so we can improve the speed and performance of the website.",
  "zh": "帮助我们了解用户的互动方式及新闻文章的访问情况，以提升网站的速度与性能。"
 },
 "3. การจัดการและการตั้งค่าคุกกี้": {
  "en": "3. Managing and setting cookies",
  "zh": "3. Cookie 的管理与设置"
 },
 "ท่านสามารถเลือกเปิดหรือปิดการใช้งานคุกกี้บางประเภทได้ผ่านการตั้งค่าในเบราว์เซอร์ของท่าน ทั้งนี้ การปิดคุกกี้ที่จำเป็นอาจส่งผลต่อการทำงานบางส่วนของเว็บไซต์": {
  "en": "You can turn some types of cookies on or off in your browser settings. Turning off necessary cookies may affect parts of the website.",
  "zh": "您可以在浏览器设置中开启或关闭部分类型的 Cookie。关闭必要 Cookie 可能影响网站部分功能。"
 },
 "สอบถามข้อมูลเพิ่มเติม: บริษัท ไอเจนโก้ จำกัด (IGENCO.Co.,Ltd) | อีเมล: sales@igenco.co.th | โทร: 0-2523-3559, 063-5254850": {
  "en": "For more information: IGENCO Co., Ltd. | Email: sales@igenco.co.th | Tel: 0-2523-3559, 063-5254850",
  "zh": "如需更多信息：IGENCO 有限公司 | 邮箱：sales@igenco.co.th | 电话：0-2523-3559、063-5254850"
 },
 "นโยบายความเป็นส่วนตัว (Privacy Policy) - IGENCO": {
  "en": "Privacy Policy - IGENCO",
  "zh": "隐私政策 (Privacy Policy) - IGENCO"
 },
 "บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่าน เพื่อให้ท่านมั่นใจว่าข้อมูลส่วนบุคคลของท่านจะได้รับความคุ้มครองตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)": {
  "en": "IGENCO Co., Ltd. places great importance on protecting your personal data, to assure you that it is protected under the Personal Data Protection Act B.E. 2562 (2019) (PDPA).",
  "zh": "IGENCO 有限公司高度重视保护您的个人数据，确保您的个人数据受《个人数据保护法》佛历 2562 年 (2019 年) (PDPA) 保护。"
 },
 "เอกสารความเป็นส่วนตัว": {
  "en": "Privacy documents",
  "zh": "隐私文件"
 },
 "เปิด PDF": {
  "en": "Open PDF",
  "zh": "打开 PDF"
 },
 "แบบคำร้องขอใช้สิทธิของเจ้าของข้อมูลส่วนบุคคล": {
  "en": "Data subject rights request form",
  "zh": "个人数据主体权利请求表"
 },
 "คำประกาศเกี่ยวกับความเป็นส่วนตัวในการใช้กล้องวงจรปิด": {
  "en": "Privacy notice for the use of CCTV",
  "zh": "闭路电视使用隐私声明"
 },
 "คำประกาศเกี่ยวกับความเป็นส่วนตัวสำหรับผู้สมัครงานและผู้ปฏิบัติงาน": {
  "en": "Privacy notice for job applicants and workers",
  "zh": "求职者及工作人员隐私声明"
 },
 "ข้อมูลการคุ้มครองข้อมูลส่วนบุคคลบนเว็บไซต์": {
  "en": "Personal data protection information on the website",
  "zh": "网站个人数据保护信息"
 },
 "1. ข้อมูลส่วนบุคคลที่เราเก็บรวบรวม": {
  "en": "1. Personal data we collect",
  "zh": "1. 我们收集的个人数据"
 },
 "ข้อมูลการระบุตัวตน เช่น ชื่อ-นามสกุล, ตำแหน่ง, ชื่อองค์กร หรือหน่วยงาน": {
  "en": "Identification data, e.g. full name, position, organization or agency name",
  "zh": "身份识别信息，例如姓名、职位、机构或部门名称"
 },
 "ข้อมูลการติดต่อ เช่น หมายเลขโทรศัพท์, ที่อยู่อีเมล, ที่อยู่สถานที่ทำงาน": {
  "en": "Contact data, e.g. phone number, e-mail address, workplace address",
  "zh": "联系信息，例如电话号码、电子邮箱、工作地址"
 },
 "ข้อมูลทางเทคนิค เช่น IP Address, ชนิดเบราว์เซอร์, คุกกี้ และประวัติการเข้าชมเว็บไซต์": {
  "en": "Technical data, e.g. IP address, browser type, cookies and website browsing history",
  "zh": "技术数据，例如 IP 地址、浏览器类型、Cookie 以及网站浏览记录"
 },
 "2. วัตถุประสงค์ในการเก็บรวบรวมและใช้ข้อมูล": {
  "en": "2. Purposes of collecting and using data",
  "zh": "2. 收集和使用数据的目的"
 },
 "เพื่อตอบสนองต่อคำขอสอบถามข้อมูล บริการให้คำปรึกษา หรือการสาธิตระบบงาน": {
  "en": "To respond to enquiries, provide consulting services or demonstrate systems",
  "zh": "用于回复咨询、提供咨询服务或进行系统演示"
 },
 "เพื่อพัฒนา ประเมิน และปรับปรุงประสิทธิภาพของผลิตภัณฑ์และบริการภายใต้แบรนด์ IGENCO": {
  "en": "To develop, evaluate and improve the performance of products and services under the IGENCO brand",
  "zh": "用于开发、评估并改进 IGENCO 品牌产品与服务的性能"
 },
 "เพื่อการปฏิบัติตามกฎหมาย กฎระเบียบ หรือคำสั่งของหน่วยงานที่มีอำนาจตามกฎหมาย": {
  "en": "To comply with laws, regulations or orders of legally authorized authorities",
  "zh": "用于遵守法律、法规或有权机关的命令"
 },
 "3. มาตรการรักษาความปลอดภัยของข้อมูล": {
  "en": "3. Data security measures",
  "zh": "3. 数据安全措施"
 },
 "บริษัท ไอเจนโก้ จำกัด ได้รับการรับรองมาตรฐานวิศวกรรมซอฟต์แวร์ระดับสากล": {
  "en": "IGENCO Co., Ltd. is certified to international software engineering standards.",
  "zh": "IGENCO 有限公司已通过国际软件工程标准认证。"
 },
 "เราจึงใช้มาตรการรักษาความมั่นคงปลอดภัยทั้งทางกายภาพและทางเทคโนโลยีที่ได้มาตรฐานสากล เช่น การเข้ารหัสข้อมูล (Encryption), การควบคุมสิทธิ์การเข้าถึง (Access Control), และการตรวจสอบความปลอดภัยอย่างสม่ำเสมอ": {
  "en": "We therefore apply physical and technological security measures to international standards, such as encryption, access control and regular security audits.",
  "zh": "因此我们采用符合国际标准的物理与技术安全措施，例如数据加密 (Encryption)、访问权限控制 (Access Control) 以及定期安全审计。"
 },
 "4. สิทธิของเจ้าของข้อมูลส่วนบุคคล": {
  "en": "4. Rights of data subjects",
  "zh": "4. 个人数据主体的权利"
 },
 "ท่านมีสิทธิในการขอเข้าถึง ขอรับสำเนา ขอแก้ไข ขอระงับการใช้ หรือขอให้ลบข้อมูลส่วนบุคคลของท่านตามที่กฎหมาย PDPA กำหนด โดยสามารถติดต่อเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO) ของบริษัทฯ ได้ตลอดเวลา": {
  "en": "You have the right to request access, obtain a copy, request correction, request suspension of use, or request deletion of your personal data as provided by the PDPA, and you may contact the company's Data Protection Officer (DPO) at any time.",
  "zh": "您有权依据 PDPA 要求访问、获取副本、更正、暂停使用或删除您的个人数据，并可随时联系公司的数据保护官 (DPO)。"
 },
 "ติดต่อ: บริษัท ไอเจนโก้ จำกัด (IGENCO.Co.,Ltd) | อีเมล: sales@igenco.co.th | โทร: 0-2523-3559, 063-5254850": {
  "en": "Contact: IGENCO Co., Ltd. | Email: sales@igenco.co.th | Tel: 0-2523-3559, 063-5254850",
  "zh": "联系方式：IGENCO 有限公司 | 邮箱：sales@igenco.co.th | 电话：0-2523-3559、063-5254850"
 },
 "เส้นทางนำทาง": {
  "en": "Breadcrumb",
  "zh": "导航路径"
 },
 "เปิดเอกสาร PDF: นโยบายการคุ้มครองข้อมูลส่วนบุคคล (แท็บใหม่)": {
  "en": "Open PDF: Personal Data Protection Policy (new tab)",
  "zh": "打开 PDF：个人数据保护政策（新标签页）"
 },
 "เปิดเอกสาร PDF: แบบคำร้องขอใช้สิทธิของเจ้าของข้อมูลส่วนบุคคล (แท็บใหม่)": {
  "en": "Open PDF: Data subject rights request form (new tab)",
  "zh": "打开 PDF：个人数据主体权利请求表（新标签页）"
 },
 "เปิดเอกสาร PDF: คำประกาศเกี่ยวกับความเป็นส่วนตัวในการใช้กล้องวงจรปิด (แท็บใหม่)": {
  "en": "Open PDF: Privacy notice for the use of CCTV (new tab)",
  "zh": "打开 PDF：闭路电视使用隐私声明（新标签页）"
 },
 "เปิดเอกสาร PDF: คำประกาศเกี่ยวกับความเป็นส่วนตัวสำหรับผู้สมัครงานและผู้ปฏิบัติงาน (แท็บใหม่)": {
  "en": "Open PDF: Privacy notice for job applicants and workers (new tab)",
  "zh": "打开 PDF：求职者及工作人员隐私声明（新标签页）"
 },
 "ระบบบริหารสำนักงานอิเล็กทรอนิกส์": {
  "en": "Electronic Office Management System",
  "zh": "电子办公管理系统"
 },
 "1. ระบบสารบรรณอิเล็กทรอนิกส์": {
  "en": "1. Electronic document management system",
  "zh": "1. 电子公文管理系统"
 },
 "2. ระบบจัดเก็บเอกสารอิเล็กทรอนิกส์": {
  "en": "2. Electronic document storage system",
  "zh": "2. 电子文档存储系统"
 },
 "3. ระบบจองห้องประชุมออนไลน์": {
  "en": "3. Online meeting room booking system",
  "zh": "3. 在线会议室预订系统"
 },
 "4. ระบบจัดการประชุมออนไลน์": {
  "en": "4. Online meeting management system",
  "zh": "4. 在线会议管理系统"
 },
 "5. ระบบปฏิทินนัดหมาย": {
  "en": "5. Calendar and appointment system",
  "zh": "5. 日历与预约系统"
 },
 "6. ระบบใบลาออนไลน์": {
  "en": "6. Online leave request system",
  "zh": "6. 在线请假系统"
 },
 "7. ระบบสนับสนุนการปฏิบัติงานนอกสำนักงาน": {
  "en": "7. Off-site work support system",
  "zh": "7. 外出办公支持系统"
 },
 "8. ระบบบริหารงานยานพาหนะ": {
  "en": "8. Vehicle management system",
  "zh": "8. 车辆管理系统"
 },
 "9. ระบบจัดการองค์ความรู้ (KM)": {
  "en": "9. Knowledge management system (KM)",
  "zh": "9. 知识管理系统 (KM)"
 },
 "10. ระบบบริหารครุภัณฑ์": {
  "en": "10. Asset management system",
  "zh": "10. 资产管理系统"
 },
 "ติดต่อสอบถามและนัดสาธิต": {
  "en": "Enquiries and demo appointments",
  "zh": "咨询与预约演示"
 },
 "i-SMARTSOFT เป็นโปรแกรมบริหารสำนักงานอัตโนมัติสำหรับหน่วยงานภาครัฐ รัฐวิสาหกิจ องค์การมหาชน และภาคเอกชน ช่วยลดภาระงานเอกสาร รองรับทั้งภาษาไทยและภาษาอังกฤษ ใช้งานผ่านเว็บเบราว์เซอร์และรองรับการทำงานพร้อมกันของหลายผู้ใช้": {
  "en": "i-SMARTSOFT is an office automation program for government agencies, state enterprises, public organizations and the private sector. It reduces paperwork, supports both Thai and English, works through a web browser and supports multiple users at the same time.",
  "zh": "i-SMARTSOFT 是面向政府机构、国有企业、公共机构及私营企业的办公自动化软件，可减轻文书工作负担，支持泰文与英文，通过网页浏览器使用，并支持多用户同时操作。"
 },
 "มาสคอต i-SMARTSOFT": {
  "en": "i-SMARTSOFT mascot",
  "zh": "i-SMARTSOFT 吉祥物"
 },
 "จัดการหนังสือตั้งแต่สร้าง รับ และจัดเก็บ ไปจนถึงส่งต่อเพื่อลงนามหรือเวียนหนังสือ รองรับการลงนามรับทราบและกำหนดสิทธิ์ตามระดับผู้ใช้ ทำงานออนไลน์ผ่านเว็บ ช่วยลดกระดาษและค้นหนังสือได้สะดวก": {
  "en": "Manages documents from creation, receipt and storage to forwarding for signature or circulation. Supports acknowledgment signing and user-level permissions, works online through the web, reduces paper and makes documents easy to find.",
  "zh": "管理公文从创建、接收、归档到转发签批或传阅的全过程，支持签收确认和按用户级别分配权限，通过网页在线操作，减少纸张并便于查找公文。"
 },
 "จัดเก็บเอกสารและไฟล์อิเล็กทรอนิกส์ในโครงสร้างแฟ้มที่กำหนดได้หลายระดับ รองรับการตั้งรูปแบบจัดเก็บ การค้นหา และการแสดงผลข้อมูล": {
  "en": "Stores electronic documents and files in a folder structure with multiple configurable levels, with support for storage formats, search and data display.",
  "zh": "将电子文档和文件存储在可多级自定义的文件夹结构中，支持设置存储格式、检索与数据展示。"
 },
 "ช่วยจองห้องประชุม บันทึกรายละเอียดการจอง และค้นหาหรือตรวจสอบข้อมูลการจองได้ผ่านระบบ": {
  "en": "Helps book meeting rooms, record booking details, and search or check booking information through the system.",
  "zh": "帮助预订会议室、记录预订详情，并通过系统查询或核对预订信息。"
 },
 "รองรับการจัดหัวข้อประชุม เชิญผู้เข้าร่วม จัดประชุมออนไลน์ ลงมติ ค้นหาข้อมูล และเผยแพร่ข้อมูลการประชุม": {
  "en": "Supports setting meeting agendas, inviting participants, holding online meetings, voting, searching information and publishing meeting information.",
  "zh": "支持设置会议议题、邀请参会人员、召开在线会议、投票表决、检索信息及发布会议信息。"
 },
 "รองรับการนัดหมายและกิจกรรมภายในองค์กร แจ้งเตือนกิจกรรม ให้ผู้ใช้ตอบรับหรือปฏิเสธ และตรวจสถานะกิจกรรมผ่านปฏิทินส่วนบุคคล": {
  "en": "Supports appointments and internal organizational events, event notifications, accept/decline responses from users, and checking event status through a personal calendar.",
  "zh": "支持预约与组织内部活动、活动提醒、用户接受/拒绝回复，并可通过个人日历查看活动状态。"
 },
 "พนักงานยื่นใบลาตามสิทธิ์ผ่านระบบออนไลน์ ตรวจวันลาสะสมและรายงานสถิติการลาได้ หัวหน้างานหรือผู้บริหารพิจารณาอนุมัติในระบบ": {
  "en": "Employees submit leave requests according to their entitlements online, check accumulated leave and leave statistics reports, and supervisors or executives approve in the system.",
  "zh": "员工可依据权限在线提交请假申请，查看累计假期和请假统计报表，主管或管理层在系统中审批。"
 },
 "รองรับการลงเวลาทั้งในสำนักงานและนอกสำนักงานด้วยตำแหน่ง GPS บันทึกผลปฏิบัติงานรายวันเพื่อรายงานผู้บังคับบัญชา และรองรับขั้นตอนอนุมัติการทำงานจากที่บ้าน": {
  "en": "Supports clock-in both in and out of the office using GPS location, records daily work results to report to supervisors, and supports the approval process for working from home.",
  "zh": "支持通过 GPS 定位在办公室内外打卡，记录每日工作成果以便向上级汇报，并支持居家办公的审批流程。"
 },
 "จัดการทะเบียนและประวัติรถ การซ่อมบำรุง การขอใช้รถออนไลน์ และการอนุมัติจัดรถ รวมถึงบันทึกค่าใช้จ่าย ประเมินพนักงานขับรถ บันทึกการทำผิดจราจร อุบัติเหตุ และการต่อภาษีประจำปี": {
  "en": "Manages vehicle registration and history, maintenance, online vehicle requests and vehicle allocation approval, including recording expenses, evaluating drivers, recording traffic violations and accidents, and annual tax renewal.",
  "zh": "管理车辆登记与档案、维修保养、在线用车申请及派车审批，并包括费用记录、驾驶员考评、交通违章与事故记录以及年度车辆税续缴。"
 },
 "ให้บุคลากรเขียนและจัดหมวดหมู่บทความ แบ่งปันความรู้หรือเก็บเป็นส่วนตัว แสดงความคิดเห็น และเชื่อมโยงกับสื่อสังคมออนไลน์ได้": {
  "en": "Lets staff write and categorize articles, share knowledge or keep it private, comment, and connect with social media.",
  "zh": "员工可撰写并分类文章，公开分享或私人保存知识，发表评论，并与社交媒体关联。"
 },
 "จัดการทะเบียนและประวัติครุภัณฑ์ รองรับการโอนย้าย การยืมคืน การคิดค่าเสื่อมราคา และการตรวจนับประจำปีผ่าน QR Code": {
  "en": "Manages asset registration and history, supports transfers, borrowing and returns, depreciation calculation, and annual stocktaking via QR code.",
  "zh": "管理资产登记与档案，支持调拨、借还、折旧计算，以及通过二维码进行年度盘点。"
 },
 "ฝ่ายการตลาดและการขาย คุณภณิดาพร จูมมณี โทร.": {
  "en": "Marketing and Sales Department, Ms. Phanidaporn Chummanee, Tel.",
  "zh": "市场与销售部，Phanidaporn Chummanee 女士，电话"
 },
 "สารบัญ": {
  "en": "Table of contents",
  "zh": "目录"
 },
 "ออกแบบกระบวนการและกำหนดเส้นทางการทำงาน (Workflow)": {
  "en": "Design processes and define workflow routes (Workflow)",
  "zh": "设计流程并定义工作流路径 (Workflow)"
 },
 "ออกแบบ Workflow ด้วย Drag & Drop": {
  "en": "Design workflows with drag & drop",
  "zh": "通过拖放设计工作流 (Drag & Drop)"
 },
 "สร้างแบบฟอร์มเอกสาร (eForm)": {
  "en": "Create document forms (eForm)",
  "zh": "创建文档表单 (eForm)"
 },
 "ติดตามงานจาก Dashboard และ Inbox": {
  "en": "Track tasks from the Dashboard and Inbox",
  "zh": "通过仪表盘 (Dashboard) 和收件箱 (Inbox) 跟踪任务"
 },
 "กำหนด Workflow สำหรับงานเฉพาะกิจหรืองานเร่งด่วน": {
  "en": "Define workflows for ad-hoc or urgent tasks",
  "zh": "为临时或紧急任务定义工作流"
 },
 "i-SMARTFLOW ช่วยให้ผู้ใช้สร้างแอปพลิเคชันธุรกิจอัตโนมัติสำหรับองค์กร รองรับการกำหนดขั้นตอน กำกับการปฏิบัติงาน และติดตามความคืบหน้าได้ในแต่ละขั้นตอน": {
  "en": "i-SMARTFLOW lets users build automated business applications for the organization, supporting step definition, work supervision and progress tracking at each step.",
  "zh": "i-SMARTFLOW 帮助用户为组织创建自动化业务应用，支持定义步骤、监督执行，并跟踪每个步骤的进度。"
 },
 "โลโก้ i-SMARTFLOW": {
  "en": "i-SMARTFLOW logo",
  "zh": "i-SMARTFLOW 标志"
 },
 "ลากและวางเพื่อสร้างเส้นทางการทำงาน (Route) ได้โดยไม่ต้องเขียนโปรแกรม รองรับเส้นทางที่ซับซ้อนและสร้างต้นแบบ Workflow เพื่อนำกลับมาใช้ซ้ำได้": {
  "en": "Drag and drop to build work routes (Route) without writing code, supporting complex routes and workflow templates that can be reused.",
  "zh": "无需编程，通过拖放即可创建工作路径 (Route)，支持复杂路径及可复用的工作流模板。"
 },
 "กำหนดชื่อ ขนาด ข้อมูล และประเภทข้อมูลของแบบฟอร์มได้เอง แล้วนำแบบฟอร์มไปใช้กับระบบงานต่าง ๆ": {
  "en": "Define the name, size, data and data type of forms yourself, then use the forms across different systems.",
  "zh": "可自行定义表单的名称、大小、数据及数据类型，并将表单用于各个业务系统。"
 },
 "ใช้งานผ่านเว็บเบราว์เซอร์ ผู้ใช้ดูสถานะและรายการงาน (Workflow Tasks) ในแต่ละ Inbox ได้ พร้อมการแจ้งเตือนผ่านระบบและอีเมล": {
  "en": "Works through a web browser. Users view status and task lists (Workflow Tasks) in each Inbox, with notifications through the system and e-mail.",
  "zh": "通过网页浏览器使用。用户可在各个收件箱 (Inbox) 查看状态与任务清单 (Workflow Tasks)，并通过系统和邮件接收通知。"
 },
 "รองรับ Ad-hoc Workflow และ Quick Workflow สำหรับงานที่เกิดขึ้นนอกแผน โดยกำหนดเส้นทางให้เหมาะกับงานแต่ละกรณีได้": {
  "en": "Supports Ad-hoc Workflow and Quick Workflow for unplanned tasks, with routes defined to suit each case.",
  "zh": "支持用于计划外任务的 Ad-hoc Workflow 与 Quick Workflow，可按每种情况定义合适的路径。"
 },
 "i-RealEstate (ระบบบริหารธุรกิจอสังหาริมทรัพย์) | IGENCO": {
  "en": "i-RealEstate (Real Estate Business Management System) | IGENCO",
  "zh": "i-RealEstate（房地产业务管理系统）| IGENCO"
 },
 "ระบบบริหารจัดการงานขาย การจอง และข้อมูลโครงการอสังหาริมทรัพย์ ทั้งคอนโดมิเนียม โครงการบ้านจัดสรร และอาคารพาณิชย์": {
  "en": "A system for managing sales, reservations and real estate project data for condominiums, housing estates and commercial buildings.",
  "zh": "用于管理公寓、住宅小区及商业楼宇等房地产项目的销售、预订与项目数据的系统。"
 },
 "1. ความปลอดภัยและสิทธิการใช้งาน": {
  "en": "1. Security and user permissions",
  "zh": "1. 安全与用户权限"
 },
 "2. ข้อมูลหลักของโครงการ": {
  "en": "2. Project master data",
  "zh": "2. 项目主数据"
 },
 "3. ระบบงานฝ่ายขาย": {
  "en": "3. Sales department system",
  "zh": "3. 销售部门系统"
 },
 "4. ระบบงานการเงิน": {
  "en": "4. Finance system",
  "zh": "4. 财务系统"
 },
 "โปรแกรมบริหารโครงการสำหรับคอนโดมิเนียมและอาคารชุด รองรับการวางแผนโครงการและผังห้องชุด การเก็บข้อมูลลูกค้าเยี่ยมชม การกำหนดราคาและโปรโมชัน การเสนอราคา การจอง การทำสัญญา การผ่อนดาวน์ การรับชำระ และการโอนกรรมสิทธิ์ พร้อมติดตามสถานะการขายของแต่ละห้องชุดได้": {
  "en": "A project management program for condominiums and apartment buildings. It supports project planning and unit layouts, collecting visiting-customer data, pricing and promotions, quotations, reservations, contracts, down-payment installments, payment receipts and ownership transfers, and tracks the sales status of each unit.",
  "zh": "面向公寓与住宅楼的项目管理软件，支持项目规划与户型布局、到访客户信息收集、定价与促销、报价、预订、签约、首付分期、收款以及产权过户，并可跟踪每个单元的销售状态。"
 },
 "โมดูลระบบ i-Real Estate": {
  "en": "i-Real Estate system modules",
  "zh": "i-Real Estate 系统模块"
 },
 "กำหนดเงื่อนไของค์กร": {
  "en": "Define organization conditions",
  "zh": "设置组织条件"
 },
 "กำหนดกลุ่มผู้ใช้และผู้ใช้งาน": {
  "en": "Define user groups and users",
  "zh": "设置用户组与用户"
 },
 "กำหนดเมนูระบบ": {
  "en": "Define system menus",
  "zh": "设置系统菜单"
 },
 "กำหนดข้อมูลและรายละเอียดโครงการ": {
  "en": "Define project data and details",
  "zh": "设置项目数据与详情"
 },
 "จัดทำแผนผังอาคารและห้องชุด": {
  "en": "Create building and unit layout plans",
  "zh": "制作楼宇与单元平面图"
 },
 "กำหนดข้อมูลการขายและการเงิน": {
  "en": "Define sales and financial data",
  "zh": "设置销售与财务数据"
 },
 "กำหนดราคาขายและโปรโมชัน": {
  "en": "Define sale prices and promotions",
  "zh": "设置销售价格与促销"
 },
 "จัดเก็บข้อมูลลูกค้าคาดหวัง": {
  "en": "Store prospective customer data",
  "zh": "存储潜在客户资料"
 },
 "ออกใบเสนอราคาและใบจอง": {
  "en": "Issue quotations and reservation forms",
  "zh": "出具报价单与预订单"
 },
 "ทำสัญญาและจัดการการผ่อนดาวน์": {
  "en": "Make contracts and manage down-payment installments",
  "zh": "签订合同并管理首付分期"
 },
 "บันทึกการโอนกรรมสิทธิ์และออกใบเสร็จรับเงินชั่วคราว": {
  "en": "Record ownership transfers and issue temporary receipts",
  "zh": "记录产权过户并开具临时收据"
 },
 "ออกใบเสร็จรับเงินจอง": {
  "en": "Issue reservation receipts",
  "zh": "开具预订收据"
 },
 "ออกใบเสร็จรับเงินทำสัญญา": {
  "en": "Issue contract receipts",
  "zh": "开具签约收据"
 },
 "ออกใบเสร็จรับเงินผ่อนดาวน์": {
  "en": "Issue down-payment installment receipts",
  "zh": "开具首付分期收据"
 },
 "ออกใบเสร็จรับเงินโอนกรรมสิทธิ์": {
  "en": "Issue ownership transfer receipts",
  "zh": "开具产权过户收据"
 },
 "ตัวอย่างแดชบอร์ดการจอง สัญญา รับชำระ และโอนกรรมสิทธิ์": {
  "en": "Sample dashboard of reservations, contracts, payments and ownership transfers",
  "zh": "预订、签约、收款与产权过户的仪表盘示例"
 },
 "รูปก่อนหน้า": {
  "en": "Previous image",
  "zh": "上一张图片"
 },
 "รูปถัดไป": {
  "en": "Next image",
  "zh": "下一张图片"
 },
 "ดูรูปที่ 1": {
  "en": "View image 1",
  "zh": "查看图片 1"
 },
 "ดูรูปที่ 2": {
  "en": "View image 2",
  "zh": "查看图片 2"
 },
 "iMme Application (บันทึกงานแต่ง) | IGENCO": {
  "en": "iMme Application (Wedding Journal) | IGENCO",
  "zh": "iMme Application（婚礼记录）| IGENCO"
 },
 "บันทึกงานแต่ง": {
  "en": "Wedding journal",
  "zh": "婚礼记录"
 },
 "iMme (i Merry, Merry me) แอปช่วยวางแผนงานแต่ง จัดการแขก และเก็บรูปกับคำอวยพรไว้ในที่เดียว": {
  "en": "iMme (i Merry, Merry me) is an app that helps plan a wedding, manage guests, and keep photos and wishes in one place.",
  "zh": "iMme (i Merry, Merry me) 是一款帮助筹备婚礼、管理宾客，并将照片与祝福集中保存的应用。"
 },
 "iMme (i Merry, Merry me) คืออะไร?": {
  "en": "What is iMme (i Merry, Merry me)?",
  "zh": "什么是 iMme (i Merry, Merry me)？"
 },
 "ค้นหาสถานที่และจัดการรายชื่อแขก": {
  "en": "Find venues and manage the guest list",
  "zh": "查找场地并管理宾客名单"
 },
 "แจ้งเตือนกำหนดการ": {
  "en": "Schedule notifications",
  "zh": "日程提醒"
 },
 "เก็บรูปและคำอวยพรจากแขก": {
  "en": "Collect photos and wishes from guests",
  "zh": "收集宾客的照片与祝福"
 },
 "iMme เป็นแอปสำหรับคู่รักที่กำลังเตรียมงานแต่ง ช่วยจัดการเรื่องที่ต้องทำ เช่น ค้นหาสถานที่ ส่งบัตรเชิญ ประเมินจำนวนแขก และแจ้งเตือนกำหนดการ": {
  "en": "iMme is an app for couples preparing a wedding. It helps manage tasks such as finding venues, sending invitations, estimating guest numbers and notifying schedules.",
  "zh": "iMme 是面向筹备婚礼的情侣的应用，帮助管理各项事务，例如查找场地、发送请柬、估算宾客人数以及日程提醒。"
 },
 "แอปยังใช้เก็บความทรงจำตั้งแต่เริ่มวางแผนไปจนถึงวันแต่งงาน ทั้งความรู้สึกของคู่บ่าวสาว บรรยากาศงาน และคำอวยพรจากแขก เพื่อกลับมาเปิดดูภายหลังได้": {
  "en": "The app also keeps memories from the start of planning to the wedding day, including the couple's feelings, the atmosphere of the event and guests' wishes, so you can look back on them later.",
  "zh": "应用还会保存从筹备开始到婚礼当天的回忆，包括新人的心情、现场氛围和宾客的祝福，方便日后回看。"
 },
 "ค้นหาสถานที่จัดงานโดยกำหนดจุดและรัศมีเป็นกิโลเมตร": {
  "en": "Search for venues by setting a point and a radius in kilometers",
  "zh": "通过设定中心点和公里半径搜索举办场地"
 },
 "ส่งบัตรเชิญพร้อมวันและสถานที่จัดงาน": {
  "en": "Send invitations with the date and venue of the event",
  "zh": "发送包含日期和场地的请柬"
 },
 "ให้แขกยืนยันการเข้าร่วมและระบุจำนวนผู้ติดตาม เพื่อประเมินจำนวนผู้ร่วมงาน": {
  "en": "Guests confirm attendance and state the number of companions, to estimate attendance",
  "zh": "宾客确认出席并填写随行人数，用于估算出席人数"
 },
 "ใช้ข้อมูลตอบรับเพื่อจัดโต๊ะและที่นั่ง เช่น งานที่จัดเลี้ยงแบบโต๊ะจีน": {
  "en": "Use RSVP data to arrange tables and seating, such as for a Chinese-style banquet",
  "zh": "利用回复数据安排餐桌与座位，例如中式宴席"
 },
 "แจ้งเตือนกำหนดการสำหรับคู่บ่าวสาวและผู้ร่วมงาน พร้อมระบบเตือนความทรงจำให้กลับมาเปิดดูภายหลัง": {
  "en": "Schedule notifications for the couple and guests, plus a reminder system to revisit memories later",
  "zh": "为新人和宾客提供日程提醒，并提供回忆提醒功能，方便日后回看"
 },
 "แขกสามารถถ่ายและอัปโหลดรูป เขียนคำอวยพร กดถูกใจ และแสดงความคิดเห็นได้ รูปที่ส่งสามารถแสดงผ่านเว็บไซต์บนโปรเจกเตอร์ระหว่างงาน และนำจำนวนการกดถูกใจไปใช้กับกิจกรรมมอบรางวัลได้": {
  "en": "Guests can take and upload photos, write wishes, like and comment. Submitted photos can be shown through the website on a projector during the event, and the number of likes can be used for prize activities.",
  "zh": "宾客可以拍摄并上传照片、撰写祝福、点赞和评论。上传的照片可通过网站在婚礼现场投影展示，点赞数可用于颁奖活动。"
 },
 "OutSource Service (บริการจัดหาทีมงานไอที) | IGENCO": {
  "en": "OutSource Service (IT Team Outsourcing Service) | IGENCO",
  "zh": "OutSource Service（IT 团队外包服务）| IGENCO"
 },
 "บริการจัดหาทีมงานไอที": {
  "en": "IT team outsourcing service",
  "zh": "IT 团队外包服务"
 },
 "บริการจัดส่งและดูแลทีมงานผู้เชี่ยวชาญด้าน IT เข้าปฏิบัติงานร่วมกับองค์กร ทั้งแบบ On-Site และ Remote Dedicated Team": {
  "en": "A service that dispatches and manages expert IT staff to work with your organization, either On-Site or as a Remote Dedicated Team.",
  "zh": "派遣并管理 IT 专家团队与贵机构协同工作的服务，可选现场 (On-Site) 或远程专属团队 (Remote Dedicated Team) 模式。"
 },
 "กำหนดขอบเขตงานและงบประมาณได้": {
  "en": "Define scope of work and budget",
  "zh": "可自行界定工作范围与预算"
 },
 "ทีมงานร่วมประชุมวางแผน": {
  "en": "The team joins planning meetings",
  "zh": "团队参与规划会议"
 },
 "บริษัท ไอเจนโก้ จำกัด ให้บริการ OutSource Service โดยจัดบุคลากรไอทีเข้าปฏิบัติงานประจำที่สำนักงานของลูกค้า เพื่อพัฒนาระบบงาน ดูแลระบบ และให้คำปรึกษาตามความต้องการ": {
  "en": "IGENCO Co., Ltd. provides OutSource Service by assigning IT personnel to work full time at the customer's office to develop systems, maintain systems and provide consulting as needed.",
  "zh": "IGENCO 有限公司提供外包服务 (OutSource Service)，派驻 IT 人员到客户办公室全职工作，按需开发系统、维护系统并提供咨询。"
 },
 "บริการนี้เหมาะกับองค์กรที่ต้องการลดภาระและความเสี่ยงด้านไอที ลูกค้าสามารถกำหนดขอบเขตงานและเงื่อนไขที่ต้องการ พร้อมวางแผนงานและงบประมาณให้เหมาะกับองค์กรได้": {
  "en": "This service suits organizations that want to reduce IT workload and risk. Customers can define the scope of work and conditions they need, and plan work and budget to suit the organization.",
  "zh": "该服务适合希望降低 IT 工作负担与风险的组织。客户可自行界定所需的工作范围和条件，并制定适合组织的工作计划与预算。"
 },
 "iPOS (ระบบบริหารจุดขายและการจัดการร้านค้า)  | IGENCO": {
  "en": "iPOS (Point of Sale & Store Management System) | IGENCO",
  "zh": "iPOS（销售终端与门店管理系统）| IGENCO"
 },
 "ระบบบริหารจุดขายและการจัดการร้านค้า": {
  "en": "Point of sale and store management system",
  "zh": "销售终端与门店管理系统"
 },
 "ระบบสำหรับธุรกิจค้าปลีก รองรับการขายหน้าร้าน ตัดสต็อกอัตโนมัติ และดูยอดขายได้ทุกที่": {
  "en": "A system for retail businesses that supports in-store sales, automatic stock deduction and viewing sales from anywhere.",
  "zh": "面向零售业务的系统，支持门店销售、自动扣减库存，并可随时随地查看销售额。"
 },
 "การจัดการสินค้าและสต๊อกสินค้า": {
  "en": "Product and stock management",
  "zh": "商品与库存管理"
 },
 "การซื้อสินค้าและการออกใบสั่งซื้อ": {
  "en": "Purchasing and issuing purchase orders",
  "zh": "采购与开具采购订单"
 },
 "การขายสินค้า": {
  "en": "Sales",
  "zh": "销售"
 },
 "ภาพรวมการทำงานของ iPOS": {
  "en": "iPOS workflow overview",
  "zh": "iPOS 工作流程概览"
 },
 "iPOS เป็นระบบบริหารจุดขายและร้านค้ารูปแบบ Web Application ใช้งานผ่านเว็บเบราว์เซอร์ เช่น Chrome หรือ Firefox และจัดเก็บข้อมูลออนไลน์บน Cloud จึงเข้าถึงงานได้จากอุปกรณ์ที่เชื่อมต่ออินเทอร์เน็ต รองรับการจัดการคลังสินค้า คำสั่งซื้อ ใบเสนอราคา ใบสั่งขาย และการขายผ่านเครื่อง POS": {
  "en": "iPOS is a point of sale and store management system in web application form, used through a web browser such as Chrome or Firefox, with data stored online in the Cloud so it can be accessed from any internet-connected device. It supports warehouse management, orders, quotations, sales orders and sales through POS machines.",
  "zh": "iPOS 是 Web Application 形式的销售终端与门店管理系统，可通过 Chrome 或 Firefox 等网页浏览器使用，数据在线存储于云端 (Cloud)，任何联网设备均可访问。支持仓库管理、订单、报价单、销售订单以及通过 POS 机销售。"
 },
 "จัดการสินค้าคงคลังและนำเข้าสินค้าเพื่อจำหน่าย": {
  "en": "Manage inventory and import products for sale",
  "zh": "管理库存并导入待售商品"
 },
 "กำหนดราคาทุนและราคาขาย": {
  "en": "Set cost prices and selling prices",
  "zh": "设置成本价与销售价"
 },
 "พิมพ์บาร์โค้ดสินค้า": {
  "en": "Print product barcodes",
  "zh": "打印商品条形码"
 },
 "ปรับปรุงและโอนย้ายสินค้า": {
  "en": "Adjust and transfer stock",
  "zh": "调整与调拨库存"
 },
 "ตรวจนับสินค้า": {
  "en": "Stocktaking",
  "zh": "库存盘点"
 },
 "ดูรายการสั่งซื้อทั้งหมดและเพิ่มรายการสั่งซื้อ": {
  "en": "View all purchase orders and add purchase orders",
  "zh": "查看全部采购订单并新增采购订单"
 },
 "จัดการรายการค่าใช้จ่าย": {
  "en": "Manage expense items",
  "zh": "管理费用项目"
 },
 "จัดทำใบเสนอราคา": {
  "en": "Prepare quotations",
  "zh": "制作报价单"
 },
 "ออกใบสั่งขาย": {
  "en": "Issue sales orders",
  "zh": "开具销售订单"
 },
 "ขายผ่านหน้าร้าน POS": {
  "en": "In-store POS sales",
  "zh": "门店 POS 销售"
 },
 "ขายออนไลน์": {
  "en": "Online sales",
  "zh": "线上销售"
 },
 "Software OnDemand (บริการพัฒนาซอฟต์แวร์ตามสั่ง) | IGENCO": {
  "en": "Software OnDemand (Custom Software Development Service) | IGENCO",
  "zh": "Software OnDemand（定制软件开发服务）| IGENCO"
 },
 "บริการพัฒนาซอฟต์แวร์ตามสั่ง": {
  "en": "Custom software development service",
  "zh": "定制软件开发服务"
 },
 "บริการออกแบบและพัฒนาซอฟต์แวร์ตามความต้องการเฉพาะองค์กร พัฒนาแอปพลิเคชันและระบบการทำงานระดับ Web, Mobile และ Cloud": {
  "en": "A service that designs and develops software to an organization's specific needs, building applications and systems for Web, Mobile and Cloud.",
  "zh": "根据组织的特定需求设计并开发软件的服务，开发 Web、移动 (Mobile) 和云 (Cloud) 级别的应用与系统。"
 },
 "บริการพัฒนาซอฟต์แวร์ตามความต้องการ": {
  "en": "Software development to your requirements",
  "zh": "按需软件开发服务"
 },
 "ภาพประกอบบริการ Software OnDemand": {
  "en": "Illustration of the Software OnDemand service",
  "zh": "Software OnDemand 服务示意图"
 },
 "บริษัท ไอเจนโก้ จำกัด พัฒนาโปรแกรมตามความต้องการของลูกค้าให้สอดคล้องกับลักษณะและกระบวนการทำงานจริงขององค์กร ด้วยทีมงานที่มีประสบการณ์มากกว่า 10 ปี": {
  "en": "IGENCO Co., Ltd. develops programs to customers' requirements, matching the real character and work processes of each organization, with a team that has more than 10 years of experience.",
  "zh": "IGENCO 有限公司按客户需求开发程序，贴合各组织的实际特点与工作流程，团队拥有 10 年以上经验。"
 },
 "บริการนี้รองรับธุรกิจทั้งขนาดเล็กและขนาดใหญ่ เพื่อให้องค์กรเลือกใช้เทคโนโลยีที่เหมาะกับงาน เพิ่มขีดความสามารถในการแข่งขัน และบริหารธุรกิจได้อย่างมีประสิทธิภาพ": {
  "en": "This service supports both small and large businesses so organizations can choose technology that suits the work, increase competitiveness and manage the business efficiently.",
  "zh": "该服务面向大小企业，帮助组织选择适合业务的技术、增强竞争力并高效管理业务。"
 },
 "Infinite Possibility - เรามุ่งมั่นพัฒนาระบบอย่างมืออาชีพเพื่อความสำเร็จและประโยชน์ของท่าน": {
  "en": "Infinite Possibility - We are committed to developing systems professionally for your success and benefit.",
  "zh": "Infinite Possibility - 我们致力于以专业的方式开发系统，助您取得成功并受益。"
 },
 "โปรแกรมเพื่อการบริหารทรัพยากรขององค์กร": {
  "en": "Enterprise resource management program",
  "zh": "企业资源管理软件"
 },
 "ระบบวางแผนงบประมาณแบบมุ่งเน้นผลงาน": {
  "en": "Performance-based budget planning system",
  "zh": "绩效导向的预算规划系统"
 },
 "ระบบบัญชีการเงินและระบบบัญชีต้นทุน": {
  "en": "Financial accounting and cost accounting system",
  "zh": "财务会计与成本会计系统"
 },
 "ระบบบริหารงานพัสดุและทะเบียนครุภัณฑ์": {
  "en": "Supplies management and asset registry system",
  "zh": "物资管理与资产登记系统"
 },
 "ระบบบริหารงานบุคลากรและเงินเดือน": {
  "en": "Personnel and payroll management system",
  "zh": "人事与薪资管理系统"
 },
 "เอกสารและนัดสาธิตระบบ": {
  "en": "Documents and demo appointments",
  "zh": "资料与预约演示"
 },
 "i-FINSOFT ช่วยให้หน่วยงานราชการและองค์กรเอกชนบริหารทรัพยากร จัดทำรายงาน และนำผลวิเคราะห์ไปใช้วางแผนได้ ระบบงานรองรับทั้งการทำงานแยกกันและการเชื่อมโยงแลกเปลี่ยนข้อมูลระหว่างระบบ": {
  "en": "i-FINSOFT helps government agencies and private organizations manage resources, prepare reports and use analysis results for planning. The system supports both standalone operation and linked data exchange between systems.",
  "zh": "i-FINSOFT 帮助政府机构和私营组织管理资源、编制报表，并将分析结果用于规划。系统既支持独立运行，也支持系统之间的数据关联与交换。"
 },
 "โลโก้ i-FINSOFT – ERP": {
  "en": "i-FINSOFT – ERP logo",
  "zh": "i-FINSOFT – ERP 标志"
 },
 "รองรับการวางแผนวงเงินงบประมาณทั้งด้านรับและจ่าย ตั้งแต่ระดับหน่วยงาน งบประมาณ แผนงาน ผลผลิต งานหรือโครงการ ไปจนถึงการบริหาร ติดตาม และควบคุมการดำเนินงานตามแผน": {
  "en": "Supports planning of budget ceilings for both revenue and expenditure, from agency, budget, plan, output, task or project level through to managing, tracking and controlling operations against the plan.",
  "zh": "支持规划收入与支出两方面的预算额度，从机构、预算、计划、产出、工作或项目层级，到按计划管理、跟踪和控制执行情况。"
 },
 "ครอบคลุมการเงินรับ การเงินจ่าย บัญชีแยกประเภท บัญชีเจ้าหนี้ และบัญชีลูกหนี้ เชื่อมข้อมูลตั้งแต่การตั้งหนี้ถึงการชำระเงิน และตั้งลูกหนี้ถึงการรับชำระเงิน ระบบสามารถสร้างรายการบัญชีอัตโนมัติเข้าบัญชีแยกประเภท พร้อมจัดทำรายงานและวิเคราะห์งบการเงินแยกตามหน่วยงาน แผนงบประมาณ ผลผลิต โครงการ และกิจกรรม": {
  "en": "Covers cash receipts, cash disbursements, general ledger, accounts payable and accounts receivable. Links data from recording payables through to payment, and from recording receivables through to receipt of payment. The system creates journal entries automatically into the general ledger and prepares reports and financial statement analysis by agency, budget plan, output, project and activity.",
  "zh": "涵盖收款、付款、总账、应付账款与应收账款，贯通从登记应付到付款、从登记应收到收款的数据。系统可自动生成会计分录并过入总账，并按机构、预算计划、产出、项目和活动编制报表与财务报表分析。"
 },
 "ครอบคลุมการจัดซื้อจัดจ้าง พัสดุคงคลัง ทะเบียนครุภัณฑ์ การจำหน่ายครุภัณฑ์ และการตรวจนับพัสดุ เชื่อมข้อมูลตั้งแต่ขอซื้อหรือขอจ้าง ออกใบสั่งซื้อหรือสั่งจ้าง จนถึงตรวจรับ ติดตามความเคลื่อนไหวของวัสดุคงคลังและเชื่อมโยงรายการกับบัญชีแยกประเภทตามที่กำหนดได้": {
  "en": "Covers procurement and hiring, inventory, asset register, asset disposal and stocktaking. Links data from purchase or hire requests, issuing purchase or hire orders, through to inspection and receipt, tracks inventory movement and links entries to the general ledger as defined.",
  "zh": "涵盖采购与外包、库存物资、资产登记、资产处置和物资盘点。贯通从采购或外包申请、开具采购或外包订单到验收的数据，跟踪库存物资变动，并按设定将记录关联至总账。"
 },
 "บันทึกและเชื่อมโยงประวัติบุคลากรตั้งแต่ก่อนเริ่มงาน ระหว่างทำงาน จนถึงออกจากงาน พร้อมรองรับงานเงินเดือนและการให้บริการข้อมูลของฝ่ายทรัพยากรมนุษย์ ผู้บังคับบัญชาดูข้อมูลพนักงานในสังกัดได้ และพนักงานปรับข้อมูลส่วนตัวที่ไม่ต้องใช้หลักฐานการเปลี่ยนแปลงได้": {
  "en": "Records and links personnel history from before joining, during employment through to leaving, supporting payroll and HR information services. Supervisors can view data of staff under them, and employees can update personal data that does not require supporting documents for the change.",
  "zh": "记录并关联员工从入职前、在职到离职的全过程档案，支持薪资核算与人力资源信息服务。主管可查看下属员工的信息，员工可自行更新无需变更证明材料的个人信息。"
 },
 "ดาวน์โหลดคุณสมบัติระบบ (PDF)": {
  "en": "Download system specifications (PDF)",
  "zh": "下载系统规格 (PDF)"
 },
 "ติดต่อฝ่ายการตลาดและการขาย คุณภณิดาพร จูมมณี โทร.": {
  "en": "Contact Marketing and Sales Department, Ms. Phanidaporn Chummanee, Tel.",
  "zh": "联系市场与销售部 Phanidaporn Chummanee 女士，电话"
 },
 "HR.ai (ระบบบริหารทรัพยากรมนุษย์อัจฉริยะ) | IGENCO": {
  "en": "HR.ai (Intelligent Human Resource Management System) | IGENCO",
  "zh": "HR.ai（智能人力资源管理系统）| IGENCO"
 },
 "ระบบบริหารทรัพยากรมนุษย์อัจฉริยะ": {
  "en": "Intelligent Human Resource Management System",
  "zh": "智能人力资源管理系统"
 },
 "รางวัล The Winner ในงาน OIIO 2019": {
  "en": "Winner at OIIO 2019",
  "zh": "荣获 OIIO 2019 The Winner 奖"
 },
 "ระบบให้บริการข้อมูลสารสนเทศ (EIS)": {
  "en": "Information Service System (EIS)",
  "zh": "信息服务系统 (EIS)"
 },
 "ระบบบริหารงานบุคคล (HRM)": {
  "en": "Human Resource Management System (HRM)",
  "zh": "人事管理系统 (HRM)"
 },
 "ระบบพัฒนาบุคลากร (HRD)": {
  "en": "Human Resource Development System (HRD)",
  "zh": "人员发展系统 (HRD)"
 },
 "ระบบพัฒนาองค์กร (OD)": {
  "en": "Organization Development System (OD)",
  "zh": "组织发展系统 (OD)"
 },
 "ระบบจัดการความรู้ (KM)": {
  "en": "Knowledge Management System (KM)",
  "zh": "知识管理系统 (KM)"
 },
 "ข้อมูลเพิ่มเติมและนัดสาธิต": {
  "en": "More information and demo appointment",
  "zh": "更多信息与预约演示"
 },
 "โลโก้ HR.ai": {
  "en": "HR.ai logo",
  "zh": "HR.ai 标志"
 },
 "HR.ai ครอบคลุมงานบริหารบุคคล (HRM) งานพัฒนาบุคลากร (HRD) และงานพัฒนาองค์กร (OD) ช่วยรวมข้อมูลให้เป็นระบบ ลดขั้นตอนการทำงาน และให้ผู้บริหารเข้าถึงข้อมูลประกอบการตัดสินใจ": {
  "en": "HR.ai covers human resource management (HRM), human resource development (HRD) and organization development (OD), consolidating data into one system, reducing work steps and giving executives access to data for decision-making.",
  "zh": "HR.ai 涵盖人事管理 (HRM)、人员发展 (HRD) 和组织发展 (OD)，将数据整合为统一系统，简化工作流程，并让管理层获取决策所需数据。"
 },
 "ระบบทำงานผ่านเว็บเบราว์เซอร์บนเครือข่าย Intranet หรือ Internet รองรับคอมพิวเตอร์ โน้ตบุ๊ก และสมาร์ทโฟน พร้อมรองรับการเชื่อมต่อ Active Directory สำหรับ Single Sign-on": {
  "en": "The system works through a web browser on an Intranet or Internet network, supports computers, notebooks and smartphones, and supports Active Directory integration for Single Sign-on.",
  "zh": "系统通过 Intranet 或 Internet 网络上的网页浏览器运行，支持电脑、笔记本和智能手机，并支持集成 Active Directory 以实现单点登录 (Single Sign-on)。"
 },
 "เข้าสู่เว็บไซต์ HR.ai": {
  "en": "Visit the HR.ai website",
  "zh": "访问 HR.ai 网站"
 },
 "ระบบบริหารทรัพยากรมนุษย์ของบริษัท ไอเจนโก้ จำกัด ได้รับรางวัล The Winner ในงาน OIIO Thailand Techland 2019": {
  "en": "The human resource management system of IGENCO Co., Ltd. won The Winner award at OIIO Thailand Techland 2019.",
  "zh": "IGENCO 有限公司的人力资源管理系统荣获 OIIO Thailand Techland 2019 The Winner 奖。"
 },
 "รางวัล OIIO Thailand Techland 2019": {
  "en": "OIIO Thailand Techland 2019 award",
  "zh": "OIIO Thailand Techland 2019 奖项"
 },
 "หน้าแรกแสดงโครงสร้างองค์กร ทำเนียบผู้บริหารและบุคลากร และข่าวประชาสัมพันธ์": {
  "en": "Home page shows the organization structure, directory of executives and staff, and news announcements.",
  "zh": "首页展示组织架构、管理层与员工名录以及新闻公告。"
 },
 "บริการตนเองสำหรับพนักงาน (ESS) และผู้จัดการ (MSS)": {
  "en": "Employee Self Service (ESS) and Manager Self Service (MSS)",
  "zh": "员工自助服务 (ESS) 与经理自助服务 (MSS)"
 },
 "แดชบอร์ด e-MIS สำหรับสถิติ เช่น อัตราการคงอยู่ การลาออก ตำแหน่งว่าง ค่าตอบแทน ล่วงเวลา การขาดงาน การฝึกอบรม และผล KPI": {
  "en": "e-MIS dashboard for statistics such as retention rate, resignations, vacancies, compensation, overtime, absences, training and KPI results.",
  "zh": "e-MIS 仪表盘，提供留任率、离职、职位空缺、薪酬、加班、缺勤、培训及 KPI 结果等统计。"
 },
 "ระบบอนุมัติและติดตามเอกสาร (e-Workflow) พร้อมแจ้งเตือนรายการรออนุมัติ": {
  "en": "Document approval and tracking system (e-Workflow) with notifications for items awaiting approval.",
  "zh": "文档审批与跟踪系统 (e-Workflow)，并对待审批事项发出提醒。"
 },
 "กระดานข่าว (e-Webboard) สำหรับแชร์ความรู้และสร้างชุมชนนักปฏิบัติ": {
  "en": "Bulletin board (e-Webboard) for sharing knowledge and building communities of practice.",
  "zh": "公告板 (e-Webboard)，用于分享知识并建立实践社区。"
 },
 "ทะเบียนประวัติพนักงานและบริหารอัตรากำลัง": {
  "en": "Employee records and manpower management",
  "zh": "员工档案与人力编制管理"
 },
 "สรรหาภายในและภายนอก บรรจุและแต่งตั้ง": {
  "en": "Internal and external recruitment, placement and appointment",
  "zh": "内外部招聘、录用与任命"
 },
 "ลงเวลา เงินเดือน และค่าตอบแทน": {
  "en": "Time attendance, payroll and compensation",
  "zh": "考勤、薪资与薪酬"
 },
 "สวัสดิการ สุขภาพและความปลอดภัย รวมถึงการเบิกค่ารักษาพยาบาล": {
  "en": "Welfare, health and safety, including medical expense claims",
  "zh": "福利、健康与安全，包括医疗费用报销"
 },
 "ระเบียบวินัย การลาออก และการเกษียณ": {
  "en": "Discipline, resignation and retirement",
  "zh": "纪律、离职与退休"
 },
 "ฝึกอบรมและพัฒนาบุคลากร พร้อมแผนพัฒนารายบุคคล (IDP) และ Talent Management": {
  "en": "Training and development with individual development plans (IDP) and Talent Management",
  "zh": "培训与发展，包括个人发展计划 (IDP) 与人才管理 (Talent Management)"
 },
 "ประเมินและวัดผล KPI": {
  "en": "Performance appraisal and KPI measurement",
  "zh": "绩效评估与 KPI 衡量"
 },
 "ประเมินศักยภาพและพฤติกรรม (Competencies Evaluation)": {
  "en": "Competencies and behavior evaluation (Competencies Evaluation)",
  "zh": "能力与行为评估 (Competencies Evaluation)"
 },
 "บันทึกโครงสร้างองค์กรและตำแหน่งงาน": {
  "en": "Record organization structure and positions",
  "zh": "记录组织架构与职位"
 },
 "บันทึกลักษณะงาน หน้าที่ และความรับผิดชอบ (Job Description)": {
  "en": "Record job description, duties and responsibilities (Job Description)",
  "zh": "记录岗位说明、职责与责任 (Job Description)"
 },
 "เก็บข้อมูลพื้นฐานเชิงนโยบาย": {
  "en": "Store basic policy data",
  "zh": "存储基础政策数据"
 },
 "ใช้กระดานข่าวเพื่อแลกเปลี่ยนความรู้และสนับสนุนชุมชนนักปฏิบัติภายในองค์กร": {
  "en": "Use the bulletin board to exchange knowledge and support communities of practice within the organization.",
  "zh": "利用公告板交流知识，支持组织内部的实践社区。"
 },
 "โบรชัวร์ระบบ HR.ai": {
  "en": "HR.ai system brochure",
  "zh": "HR.ai 系统宣传册"
 },
 "เปิดโบรชัวร์ HR.ai": {
  "en": "Open the HR.ai brochure",
  "zh": "打开 HR.ai 宣传册"
 },
 "สอบถามเพิ่มเติมหรือนัดสาธิตกับคุณทวีวัตร โทร.": {
  "en": "For more information or a demo appointment, contact Mr. Thaweewat, Tel.",
  "zh": "如需更多信息或预约演示，请联系 Thaweewat 先生，电话"
 },
 "ภาพรวม HRM, HRD และ OD": {
  "en": "Overview of HRM, HRD and OD",
  "zh": "HRM、HRD 与 OD 概览"
 },
 "ภาพการรับรางวัล": {
  "en": "Award ceremony photos",
  "zh": "颁奖照片"
 },
 "iGenQ (ระบบบริหารคิวอัจฉริยะ) | IGENCO": {
  "en": "iGenQ (Intelligent Queue Management System) | IGENCO",
  "zh": "iGenQ（智能排队管理系统）| IGENCO"
 },
 "กดบัตรคิวแบบ New Normal": {
  "en": "New Normal queue ticket",
  "zh": "New Normal 取号排队"
 },
 "ข้อดีของระบบบริหารคิว iGenQ": {
  "en": "Benefits of the iGenQ queue management system",
  "zh": "iGenQ 排队管理系统的优势"
 },
 "ผลงานการใช้งาน": {
  "en": "Usage references",
  "zh": "应用案例"
 },
 "วิดีโอแนะนำและคู่มือการใช้งาน": {
  "en": "Intro video and user manual",
  "zh": "介绍视频与使用手册"
 },
 "แพ็กเกจและรูปแบบติดตั้ง": {
  "en": "Packages and installation options",
  "zh": "套餐与部署方式"
 },
 "เอกสารและเข้าสู่ระบบ": {
  "en": "Documents and system login",
  "zh": "资料与系统登录"
 },
 "ข้อมูลเพิ่มเติมและติดต่อทีมงาน": {
  "en": "More information and contact the team",
  "zh": "更多信息与联系团队"
 },
 "ภาพแนะนำระบบคิว iGenQ แบบ New Normal": {
  "en": "Image introducing the New Normal iGenQ queue system",
  "zh": "New Normal iGenQ 排队系统介绍图"
 },
 "ผู้ใช้สแกน QR Code ของร้านหรือจุดบริการเพื่อกดบัตรคิวผ่านโทรศัพท์ได้ โดยไม่ต้องติดตั้งแอป สามารถดูสถานะคิวทางมือถือ และเมื่อเจ้าหน้าที่เรียกคิว ระบบจะแสดงผลบนหน้าจอที่จุดบริการ": {
  "en": "Users scan the QR Code of a shop or service point to take a queue ticket on their phone without installing an app, view queue status on mobile, and when staff call the queue, the system displays it on the screen at the service point.",
  "zh": "用户扫描店铺或服务点的二维码即可在手机上取号，无需安装应用，可通过手机查看排队状态；工作人员叫号时，系统会在服务点屏幕上显示。"
 },
 "ระบบทำงานบน Cloud Hosting จึงไม่ต้องซื้อเซิร์ฟเวอร์สำหรับติดตั้งที่หน้างาน": {
  "en": "The system runs on Cloud Hosting, so no on-site server needs to be purchased.",
  "zh": "系统运行于云主机 (Cloud Hosting)，无需购买现场服务器。"
 },
 "เพิ่มจุดบริการ (Counter Service) ตามการใช้งานได้": {
  "en": "Add service counters (Counter Service) as needed.",
  "zh": "可按需增加服务窗口 (Counter Service)。"
 },
 "แสดงผลคิวบน Google TV หรือ Android TV ผ่าน Wi-Fi": {
  "en": "Display the queue on Google TV or Android TV over Wi-Fi.",
  "zh": "通过 Wi-Fi 在 Google TV 或 Android TV 上显示排队信息。"
 },
 "สร้างแบบประเมินความพึงพอใจแยกตามจุดบริการได้": {
  "en": "Create satisfaction surveys for each service point.",
  "zh": "可为各服务点分别创建满意度调查。"
 },
 "เจ้าหน้าที่สามารถเรียกคิวผ่านมือถือ Tablet, PC หรือ Notebook และดูคิวปัจจุบันกับคิวที่รออยู่ได้": {
  "en": "Staff can call the queue from a mobile phone, tablet, PC or notebook and see the current queue and those waiting.",
  "zh": "工作人员可通过手机、平板、PC 或笔记本叫号，并查看当前排队及等候情况。"
 },
 "ที่ทำการปกครองอำเภอเขาคิชฌกูฏ": {
  "en": "Khao Khitchakut District Office",
  "zh": "考奇察库特县政府办公室"
 },
 "บริษัท เพอร์เฟค คอมพาเนียน กรุ๊ป จำกัด (PCG)": {
  "en": "Perfect Companion Group Co., Ltd. (PCG)",
  "zh": "Perfect Companion Group 有限公司 (PCG)"
 },
 "ศูนย์บริการภาครัฐจังหวัดจันทบุรี (CGSC)": {
  "en": "Chanthaburi Government Service Center (CGSC)",
  "zh": "尖竹汶府政府服务中心 (CGSC)"
 },
 "โรงพยาบาลซีจีเอช (CGH Hospital)": {
  "en": "CGH Hospital",
  "zh": "CGH 医院"
 },
 "ดูผลงานและความสำเร็จของ iGenQ": {
  "en": "View iGenQ references and achievements",
  "zh": "查看 iGenQ 的案例与成果"
 },
 "ดูวิดีโอแนะนำระบบคิว iGenQ": {
  "en": "Watch the iGenQ queue system intro video",
  "zh": "观看 iGenQ 排队系统介绍视频"
 },
 "เปิดคู่มือการใช้งาน": {
  "en": "Open the user manual",
  "zh": "打开使用手册"
 },
 "สำหรับลูกค้าและพนักงานขาย ·": {
  "en": "For customers and sales staff ·",
  "zh": "面向客户与销售人员 ·"
 },
 "คำถามเกี่ยวกับการใช้งานระบบคิว": {
  "en": "Questions about using the queue system",
  "zh": "关于排队系统使用的常见问题"
 },
 "เหมาะกับร้านขนาดเล็ก มี 1 ห้องคิวและ 1 จุดบริการ": {
  "en": "Suited to small shops with 1 queue room and 1 service point.",
  "zh": "适合小型店铺，包含 1 个排队间和 1 个服务点。"
 },
 "เหมาะกับคลินิกหรือร้านอาหาร มี 1 ห้องคิวและ 3 จุดบริการ": {
  "en": "Suited to clinics or restaurants with 1 queue room and 3 service points.",
  "zh": "适合诊所或餐厅，包含 1 个排队间和 3 个服务点。"
 },
 "เหมาะกับองค์กรที่มีหลายจุดบริการ รองรับสูงสุด 10 จุดบริการและ 10 บัญชีผู้ใช้": {
  "en": "Suited to organizations with multiple service points, supporting up to 10 service points and 10 user accounts.",
  "zh": "适合拥有多个服务点的组织，最多支持 10 个服务点和 10 个用户账号。"
 },
 "สำหรับองค์กรที่ต้องการติดตั้งและปรับระบบตามขอบเขตงาน ติดต่อทีมงานเพื่อประเมินรายละเอียด": {
  "en": "For organizations that want installation and customization to the scope of work. Contact the team to assess the details.",
  "zh": "适合需要按工作范围进行部署与定制的组织，请联系团队评估具体细节。"
 },
 "ดูราคาและเงื่อนไขแพ็กเกจ": {
  "en": "View package prices and conditions",
  "zh": "查看套餐价格与条件"
 },
 "ดาวน์โหลดข้อเสนอและคุณสมบัติระบบ": {
  "en": "Download proposal and system specifications",
  "zh": "下载方案与系统规格"
 },
 "หนังสือรับรองผลงานจากสำนักงานจังหวัดจันทบุรี": {
  "en": "Certificate of performance from the Chanthaburi Provincial Office",
  "zh": "尖竹汶府办公室出具的业绩证明"
 },
 "เอกสารลิขสิทธิ์": {
  "en": "Copyright document",
  "zh": "版权文件"
 },
 "เข้าสู่ระบบคิว iGenQ": {
  "en": "Log in to the iGenQ queue system",
  "zh": "登录 iGenQ 排队系统"
 },
 "ติดต่อทีมงาน": {
  "en": "Contact the team",
  "zh": "联系团队"
 },
 "เว็บไซต์ iGenQ": {
  "en": "iGenQ website",
  "zh": "iGenQ 网站"
 },
 "เอกสารแนะนำระบบ": {
  "en": "System introduction document",
  "zh": "系统介绍文件"
 },
 "โทร.": {
  "en": "Tel.",
  "zh": "电话"
 },
 "หรือ": {
  "en": "or",
  "zh": "或"
 },
 "LINE ID: thaweewat_wee\nอีเมล i-regist@igenco.co.th": {
  "en": "LINE ID: thaweewat_wee\nEmail i-regist@igenco.co.th",
  "zh": "LINE ID: thaweewat_wee\n邮箱 i-regist@igenco.co.th"
 },
 "ภาพประกอบระบบจัดการคิว iGenQ": {
  "en": "Illustration of the iGenQ queue management system",
  "zh": "iGenQ 排队管理系统示意图"
 },
 "Regist.ai (ระบบบริหารการลงทะเบียนอัจฉริยะ) | IGENCO": {
  "en": "Regist.ai (Intelligent Registration Management System) | IGENCO",
  "zh": "Regist.ai（智能注册管理系统）| IGENCO"
 },
 "ระบบบริหารการลงทะเบียนและจัดการคิวอัจฉริยะ ตอบโจทย์งานสัมมนา ฝึกอบรม โรงพยาบาล และร้านอาหาร ทั้ง Online / Offline": {
  "en": "An intelligent registration and queue management system for seminars, training, hospitals and restaurants, both online and offline.",
  "zh": "适用于研讨会、培训、医院和餐厅的智能注册与排队管理系统，支持线上与线下。"
 },
 "ขั้นตอนลงทะเบียนออนไลน์": {
  "en": "Online registration steps",
  "zh": "在线注册流程"
 },
 "สำหรับผู้ดูแลระบบ": {
  "en": "For system administrators",
  "zh": "面向系统管理员"
 },
 "ข้อมูลเพิ่มเติมและติดต่อ": {
  "en": "More information and contact",
  "zh": "更多信息与联系方式"
 },
 "Regist.ai ตอบโจทย์ทุกการลงทะเบียน": {
  "en": "Regist.ai fits every kind of registration",
  "zh": "Regist.ai 满足各类注册需求"
 },
 "ขั้นตอนลงทะเบียนออนไลน์ ทั้งแบบมีและไม่มีค่าลงทะเบียน": {
  "en": "Online registration steps, with or without a registration fee",
  "zh": "在线注册流程，含收费与免费两种方式"
 },
 "ภาพรวมระบบจัดการคิว i-Queue": {
  "en": "Overview of the i-Queue queue management system",
  "zh": "i-Queue 排队管理系统概览"
 },
 "ดูข้อมูลเพิ่มเติมที่": {
  "en": "See more information at",
  "zh": "更多信息请访问"
 },
 "ดาวน์โหลดคุณสมบัติระบบไอรีจิส": {
  "en": "Download iRegist system specifications",
  "zh": "下载 iRegist 系统规格"
 },
 "อีเมล thaweewat@igenco.co.th": {
  "en": "Email thaweewat@igenco.co.th",
  "zh": "邮箱 thaweewat@igenco.co.th"
 },
 "มาสคอต Regist.ai": {
  "en": "Regist.ai mascot",
  "zh": "Regist.ai 吉祥物"
 },
 "ขั้นตอนจัดคิวแบบหลายจุดบริการ": {
  "en": "Queue steps for multiple service points",
  "zh": "多服务点排队流程"
 },
 "ขั้นตอนจัดคิวสำหรับร้านอาหาร": {
  "en": "Queue steps for restaurants",
  "zh": "餐厅排队流程"
 },
 "ดูรูปที่ 3": {
  "en": "View image 3",
  "zh": "查看图片 3"
 },
 "ดูรูปที่ 4": {
  "en": "View image 4",
  "zh": "查看图片 4"
 },
 "ดูรูปที่ 5": {
  "en": "View image 5",
  "zh": "查看图片 5"
 },
 "แชร์ทาง Facebook": {
  "en": "Share on Facebook",
  "zh": "分享到 Facebook"
 },
 "แชร์ทาง LINE": {
  "en": "Share on LINE",
  "zh": "分享到 LINE"
 },
 "แชร์ทาง LinkedIn": {
  "en": "Share on LinkedIn",
  "zh": "分享到 LinkedIn"
 },
 "ภาพประกอบสินค้า 1": {
  "en": "Product image 1",
  "zh": "产品图片 1"
 },
 "ภาพประกอบสินค้า 2": {
  "en": "Product image 2",
  "zh": "产品图片 2"
 },
 "ภาพประกอบสินค้า 3": {
  "en": "Product image 3",
  "zh": "产品图片 3"
 },
 "ชั้น 2": {
  "en": "2nd floor",
  "zh": "2 楼"
 },
 "ชั้น 3": {
  "en": "3rd floor",
  "zh": "3 楼"
 },
 "สายด่วน": {
  "en": "hotline",
  "zh": "热线"
 },
 "ระบบ": {
  "en": "systems",
  "zh": "个系统"
 },
 "ดูผลิตภัณฑ์ทั้งหมด": {
  "en": "View all products",
  "zh": "查看全部产品"
 },
 "คัดลอกเบอร์โทร": {
  "en": "Copy phone number",
  "zh": "复制电话号码"
 },
 "คัดลอกเบอร์โทรแล้ว": {
  "en": "Phone number copied",
  "zh": "已复制电话号码"
 },
 "คัดลอกอีเมลแล้ว": {
  "en": "Email copied",
  "zh": "已复制邮箱"
 },
 "ฝ่ายงาน": {
  "en": "departments",
  "zh": "个部门"
 },
 "แสดงฝ่าย": {
  "en": "Show departments",
  "zh": "展开部门"
 },
 "รวมทั้งหมด": {
  "en": "All",
  "zh": "全部"
 },
 "ดูรูปที่": {
  "en": "View picture",
  "zh": "查看图片"
 },
 "ภาพประกอบสินค้า": {
  "en": "Product image",
  "zh": "产品图片"
 },
 "แชร์ทาง": {
  "en": "Share on",
  "zh": "分享到"
 },
 "เปิดเอกสาร PDF:": {
  "en": "Open PDF:",
  "zh": "打开 PDF："
 },
 "แท็บใหม่": {
  "en": "new tab",
  "zh": "新标签页"
 },
 "ย่อ": {
  "en": "Collapse",
  "zh": "缩小"
 },
 "อีเมล i-regist@igenco.co.th": {
  "en": "Email i-regist@igenco.co.th",
  "zh": "邮箱 i-regist@igenco.co.th"
 },
 "ส่งมอบความสำเร็จและบูรณาการข้อมูลเพื่อการบริหาร": {
  "en": "Delivering success and integrating data for management",
  "zh": "交付成功，整合管理数据"
 },
 "ติดต่อสอบถาม": {
  "en": "Contact us",
  "zh": "联系咨询"
 },
 "ข้อมูลเกี่ยวกับเรา": {
  "en": "About us",
  "zh": "关于我们"
 },
 "ผู้ช่วยอัจฉริยะ IGENCO": {
  "en": "IGENCO Smart Assistant",
  "zh": "IGENCO 智能助手"
 },
 "สอบถามข้อมูลผลิตภัณฑ์ แนะนำระบบ หรือขอคำปรึกษา": {
  "en": "Ask about products, get system recommendations or request a consultation",
  "zh": "咨询产品信息、获取系统推荐或预约咨询"
 },
 "พิมพ์คำถาม เช่น ระบบคิว, สารบรรณ, HR, ติดต่อ...": {
  "en": "Type a question, e.g. queue system, documents, HR, contact...",
  "zh": "输入问题，例如：排队系统、公文、人事、联系方式…"
 },
 "สวัสดีครับ! ยินดีต้อนรับสู่ บริษัท ไอเจนโก้ จำกัด สนใจสอบถามระบบงานหรือโซลูชันด้านไหน แจ้งได้เลยครับ": {
  "en": "Hello! Welcome to IGENCO Co., Ltd. Which system or solution are you interested in? Just let us know.",
  "zh": "您好！欢迎来到 IGENCO 有限公司。您对哪类系统或解决方案感兴趣？请随时告诉我们。"
 },
 "ระบบคิวอัจฉริยะ (iGenQ)": {
  "en": "Intelligent queue system (iGenQ)",
  "zh": "智能排队系统 (iGenQ)"
 },
 "ระบบสารบรรณ (i-SmartSoft)": {
  "en": "Document system (i-SmartSoft)",
  "zh": "公文系统 (i-SmartSoft)"
 },
 "ระบบบุคคล (HR.ai)": {
  "en": "HR system (HR.ai)",
  "zh": "人事系统 (HR.ai)"
 },
 "ติดต่อฝ่ายขาย / ขอใบเสนอราคา": {
  "en": "Contact sales / request a quotation",
  "zh": "联系销售 / 申请报价"
 },
 "ขอบคุณที่สนใจครับ สามารถดูผลิตภัณฑ์ทั้งหมด 11 ระบบ หรือติดต่อทีมผู้เชี่ยวชาญเพื่อขอคำปรึกษาฟรีได้ทันทีเลยครับ": {
  "en": "Thank you for your interest. You can view all 11 systems or contact our experts for a free consultation right away.",
  "zh": "感谢您的关注。您可以查看全部 11 个系统，或立即联系专家获取免费咨询。"
 },
 "ติดต่อขอคำปรึกษาฟรี": {
  "en": "Request a free consultation",
  "zh": "申请免费咨询"
 },
 "แนะนำระบบ iGenQ ระบบบริหารจัดการคิวอัจฉริยะ รองรับทั้งโรงพยาบาล หน่วยงานราชการ และศูนย์บริการครับ": {
  "en": "We recommend iGenQ, an intelligent queue management system that supports hospitals, government agencies and service centers.",
  "zh": "推荐 iGenQ 智能排队管理系统，适用于医院、政府机构和服务中心。"
 },
 "ดูรายละเอียด iGenQ": {
  "en": "View iGenQ details",
  "zh": "查看 iGenQ 详情"
 },
 "แนะนำ i-SMARTSOFT โปรแกรมระบบบริหารสำนักงานอิเล็กทรอนิกส์ (e-Office) และงานสารบรรณครบวงจรครับ": {
  "en": "We recommend i-SMARTSOFT, a complete electronic office management (e-Office) and document management program.",
  "zh": "推荐 i-SMARTSOFT，一套完整的电子办公 (e-Office) 与公文管理软件。"
 },
 "ดูรายละเอียด i-SMARTSOFT": {
  "en": "View i-SMARTSOFT details",
  "zh": "查看 i-SMARTSOFT 详情"
 },
 "แนะนำ HR.ai สำหรับบริหารงานบุคคลและองค์กรยุคใหม่ (หรือ Regist.ai สำหรับระบบลงทะเบียนอัจฉริยะ) ครับ": {
  "en": "We recommend HR.ai for modern human resource and organization management (or Regist.ai for intelligent registration).",
  "zh": "推荐 HR.ai 用于现代化的人事与组织管理（或 Regist.ai 用于智能注册管理）。"
 },
 "ดูรายละเอียด HR.ai": {
  "en": "View HR.ai details",
  "zh": "查看 HR.ai 详情"
 },
 "แนะนำ i-FINSOFT – ERP สำหรับงานบริหารองค์กร/การเงิน หรือ iPOS สำหรับงานขายหน้าร้านครับ": {
  "en": "We recommend i-FINSOFT – ERP for organization and finance management, or iPOS for in-store sales.",
  "zh": "推荐 i-FINSOFT – ERP 用于机构管理与财务，或 iPOS 用于门店销售。"
 },
 "ดูรายละเอียด i-FINSOFT – ERP": {
  "en": "View i-FINSOFT – ERP details",
  "zh": "查看 i-FINSOFT – ERP 详情"
 },
 "ติดต่อฝ่ายขายหรือนัดสาธิตระบบได้ฟรีครับ โทร 0-2523-3559 หรือกรอกฟอร์มติดต่อออนไลน์ได้เลยครับ": {
  "en": "Contact sales or book a free demo. Call 0-2523-3559 or fill in the online contact form.",
  "zh": "欢迎联系销售或免费预约演示。致电 0-2523-3559，或填写在线联系表单。"
 },
 "ไปหน้าติดต่อเรา": {
  "en": "Go to Contact Us",
  "zh": "前往联系我们页面"
 },
 "บริษัท ไอเจนโก้ จำกัด": {
  "en": "IGENCO Co., Ltd.",
  "zh": "IGENCO 有限公司"
 },
 "ผลิตภัณฑ์และบริการ": {
  "en": "Products and services",
  "zh": "产品与服务"
 },
 "นโยบายการใช้คุกกี้": {
  "en": "Cookie policy",
  "zh": "Cookie 政策"
 },
 "ติดต่อบริษัท (สถานที่ & แผนที่)": {
  "en": "Contact the company (location & map)",
  "zh": "联系公司（地点与地图）"
 },
 "ติดต่อฝ่ายขาย / นัดสาธิตระบบ": {
  "en": "Contact sales / book a demo",
  "zh": "联系销售 / 预约演示"
 },
 "สอบถาม / ขอคำปรึกษา": {
  "en": "Enquiry / request a consultation",
  "zh": "咨询 / 预约咨询"
 },
 "ดูทั้งหมดในหมวด": {
  "en": "View all in category",
  "zh": "查看该分类全部"
 },
 "ดูรายละเอียด": {
  "en": "View details",
  "zh": "查看详情"
 },
 "ปรึกษาเรื่องทั่วไป": {
  "en": "General enquiry",
  "zh": "一般咨询"
 },
 "สอบถามข้อมูลทั่วไปเกี่ยวกับโซลูชัน IGENCO": {
  "en": "General enquiry about IGENCO solutions",
  "zh": "关于 IGENCO 解决方案的一般咨询"
 },
 "เบอร์โทรทั้งหมด &amp; แผนที่สำนักงาน": {
  "en": "All phone numbers & office map",
  "zh": "全部电话号码与办公地图"
 },
 "IGENCO CO., LTD. | มาตรฐาน ISO/IEC 29110": {
  "en": "IGENCO CO., LTD. | ISO/IEC 29110 standard",
  "zh": "IGENCO CO., LTD. | ISO/IEC 29110 标准"
 },
 "caption || 'ภาพประกาศวันสำคัญ'": {
  "en": "Photo of an important-day announcement",
  "zh": "重要节日公告图片"
 },
 "photo.alt || photo.caption || 'ภาพประกอบข่าว ' + (index + 1)": {
  "en": "News photo",
  "zh": "新闻图片"
 },
 "กิจกรรมองค์กร": {
  "en": "Company events",
  "zh": "企业活动"
 },
 "ข่าวประชาสัมพันธ์": {
  "en": "Press releases",
  "zh": "新闻稿"
 },
 "selectCategory('ทั้งหมด')": {
  "en": "All",
  "zh": "全部"
 },
 "ดูทั้งหมด": {
  "en": "View all",
  "zh": "查看全部"
 },
 "หยุดรับเสียง": {
  "en": "Stop recording",
  "zh": "停止录音"
 },
 "ค้นหาด้วยเสียง": {
  "en": "Search by voice",
  "zh": "语音搜索"
 },
 "พิมพ์ด้วยเสียง": {
  "en": "Type by voice",
  "zh": "语音输入"
 },
 "หยุดรับเสียงไม่สำเร็จ กรุณาลองอีกครั้ง": {
  "en": "Could not stop recording. Please try again.",
  "zh": "无法停止录音，请重试。"
 },
 "ไม่ได้ยินคำพูด ลองใหม่หรือพิมพ์ได้เลย": {
  "en": "No speech heard. Try again or type instead.",
  "zh": "未听到语音，请重试或直接输入。"
 },
 "ใช้ไมค์ไม่ได้ กรุณาตรวจสิทธิ์ไมโครโฟนในเบราว์เซอร์": {
  "en": "Cannot use the microphone. Please check the microphone permission in your browser.",
  "zh": "无法使用麦克风，请检查浏览器的麦克风权限。"
 },
 "ไม่ได้ยินคำพูด ลองพูดอีกครั้ง": {
  "en": "No speech heard. Please speak again.",
  "zh": "未听到语音，请再说一次。"
 },
 "รับเสียงไม่สำเร็จ ลองใหม่หรือพิมพ์ได้เลย": {
  "en": "Voice capture failed. Try again or type instead.",
  "zh": "录音失败，请重试或直接输入。"
 },
 "ไม่ได้รับข้อความจากเสียง ลองอีกครั้ง": {
  "en": "No text received from voice. Please try again.",
  "zh": "未识别到语音文字，请重试。"
 },
 "เริ่มใช้ไมค์ไม่สำเร็จ กรุณาลองอีกครั้ง": {
  "en": "Could not start the microphone. Please try again.",
  "zh": "无法启动麦克风，请重试。"
 },
 "กำลังถอดเสียง…": {
  "en": "Transcribing…",
  "zh": "正在转写…"
 },
 "กำลังฟัง…": {
  "en": "Listening…",
  "zh": "正在聆听…"
 },
 "ผลงานและความสำเร็จของ iGenQ (Case Studies & Portfolio) - บริษัท ไอเจนโก้ จำกัด": {
  "en": "iGenQ Case Studies & Portfolio - IGENCO Co., Ltd.",
  "zh": "iGenQ 案例与成果 (Case Studies & Portfolio) - IGENCO 有限公司"
 },
 "รวมผลงานและความสำเร็จการติดตั้งระบบบริหารคิวอัจฉริยะ iGenQ ในหน่วยงานราชการ โรงพยาบาล และองค์กรเอกชนชั้นนำทั่วประเทศ โดย บริษัท ไอเจนโก้ จำกัด": {
  "en": "A collection of iGenQ intelligent queue management system installations at government agencies, hospitals and leading private organizations nationwide, by IGENCO Co., Ltd.",
  "zh": "汇集 IGENCO 有限公司在全国政府机构、医院及知名私营机构部署 iGenQ 智能排队管理系统的案例。"
 },
 "ศูนย์บริการภาครัฐจังหวัดจันทบุรี": {
  "en": "Chanthaburi Government Service Center",
  "zh": "尖竹汶府政府服务中心"
 },
 "โนบิชา (NOBI CHA) สาขา บิ๊กซี ติวานนท์": {
  "en": "NOBI CHA, Big C Tivanont branch",
  "zh": "NOBI CHA（日本茶饮），Big C Tiwanon 分店"
 },
 "ที่ว่าการอำเภอสัตหีบ จังหวัดชลบุรี": {
  "en": "Sattahip District Office, Chonburi",
  "zh": "春武里府沙塔哈县政府办公室"
 },
 "ระบบบริหารคิวอัจฉริยะ iGenQ": {
  "en": "iGenQ intelligent queue management system",
  "zh": "iGenQ 智能排队管理系统"
 },
 "หน่วยงานราชการ": {
  "en": "Government agencies",
  "zh": "政府机构"
 },
 "อำเภอเขาคิชฌกูฏ จังหวัดจันทบุรี": {
  "en": "Khao Khitchakut District, Chanthaburi",
  "zh": "尖竹汶府考奇察库特县"
 },
 "5 จุดบริการงานทะเบียนและบัตรประจำตัวประชาชน": {
  "en": "5 service points for civil registration and ID cards",
  "zh": "5 个户籍与身份证办理服务点"
 },
 "แสดงคิวผ่าน Android Smart TV (TCL)": {
  "en": "Queue display on Android Smart TV (TCL)",
  "zh": "通过 Android 智能电视 (TCL) 显示排队信息"
 },
 "ผลงานติดตั้งระบบจัดการคิว ณ ที่ว่าการอำเภอเขาคิชฌกูฏ หมู่ที่ 10 ถนนบำราศนราดูร ตำบลพลวง อำเภอเขาคิชฌกูฏ จังหวัดจันทบุรี": {
  "en": "Queue system installation at Khao Khitchakut District Office, Moo 10, Bamrasnaradul Road, Phluang Subdistrict, Khao Khitchakut District, Chanthaburi",
  "zh": "在尖竹汶府考奇察库特县政府办公室（Phluang 街道 Bamrasnaradul 路第 10 村）安装排队系统"
 },
 "งานทะเบียนราษฎร เทศบาลตำบลพลวง": {
  "en": "Civil registration, Phluang Subdistrict Municipality",
  "zh": "Phluang 镇政府户籍办理处"
 },
 "งานทะเบียนราษฎร เทศบาลตำบลชากไทย": {
  "en": "Civil registration, Chak Thai Subdistrict Municipality",
  "zh": "Chak Thai 镇政府户籍办理处"
 },
 "งานทะเบียนราษฎร เทศบาลตำบลตะเคียนทอง": {
  "en": "Civil registration, Takhian Thong Subdistrict Municipality",
  "zh": "Takhian Thong 镇政府户籍办理处"
 },
 "งานทะเบียนราษฎรและงานทะเบียนทั่วไป ตำบลจันทเขลมและตำบลคลองพลู": {
  "en": "Civil registration and general registration, Chanthakhlem and Khlong Phlu Subdistricts",
  "zh": "Chanthakhlem 与 Khlong Phlu 镇户籍及综合登记办理处"
 },
 "งานบัตรประจำตัวประชาชน ขอมีบัตร ขอมีบัตรใหม่ และขอเปลี่ยนบัตร": {
  "en": "ID card services: new card applications and card replacement",
  "zh": "身份证业务：申请新证及换证"
 },
 "การติดตั้ง Android Smart TV": {
  "en": "Android Smart TV installation",
  "zh": "Android 智能电视安装"
 },
 "หน้าจอแสดงหมายเลขคิวและช่องบริการ": {
  "en": "Screen showing queue numbers and service counters",
  "zh": "显示排队号码与服务窗口的屏幕"
 },
 "ภาพการส่งมอบระบบ ณ จุดบริการ": {
  "en": "System handover at the service point",
  "zh": "服务点系统交付现场"
 },
 "ป้ายช่องบริการงานทะเบียนและบัตรประชาชน": {
  "en": "Service counter signs for registration and ID card services",
  "zh": "户籍与身份证业务服务窗口标识"
 },
 "ศาลากลางจังหวัดจันทบุรี ถ.เลียบเนิน": {
  "en": "Chanthaburi Provincial Hall, Liap Noen Road",
  "zh": "尖竹汶府府政厅，Liap Noen 路"
 },
 "ครอบคลุม 8 หน่วยงานราชการบริการร่วม (One Stop Service)": {
  "en": "Covers 8 government agencies in one-stop service",
  "zh": "涵盖 8 个政府部门的一站式服务"
 },
 "ให้บริการทั้งแบบ On-site และ Online": {
  "en": "Service available both on-site and online",
  "zh": "提供现场与线上两种服务方式"
 },
 "ภาพหน้างานที่ศูนย์บริการภาครัฐจังหวัดจันทบุรี": {
  "en": "On-site photos at Chanthaburi Government Service Center",
  "zh": "尖竹汶府政府服务中心现场照片"
 },
 "ได้รับหนังสือรับรองผลงานอย่างเป็นทางการ (ที่ จบ ๐๐๑๗.๓/๒๑๐) ลงนามแทนผู้ว่าฯ": {
  "en": "Received an official certificate of performance (ref. Chor Bor 0017.3/210) signed on behalf of the governor",
  "zh": "获得官方业绩证明书（文号：Chor Bor 0017.3/210），由代表府尹签署"
 },
 "Chanthaburi Government Service Center ดำเนินงานโดยสำนักงานจังหวัดจันทบุรี (กลุ่มงานศูนย์ดำรงธรรมจังหวัด) ให้บริการประชาชนทั้งแบบ On-site และ Online ด้วยตู้กดบัตรคิว Touch Screen และระบบลงทะเบียนรับบัตรคิวออนไลน์": {
  "en": "Chanthaburi Government Service Center, operated by the Chanthaburi Provincial Office (Damrongdhamma Center), serves the public both on-site and online with touch-screen queue ticket kiosks and an online queue ticket registration system.",
  "zh": "尖竹汶府政府服务中心由尖竹汶府办公室（Damrongdhamma 中心工作组）运营，通过触摸屏取号机和线上取号系统为民众提供现场与线上服务。"
 },
 "ได้รับหนังสือรับรองผลงานอย่างเป็นทางการ ให้ไว้ ณ วันที่ ๒๖ กันยายน ๒๕๖๖": {
  "en": "Official certificate of performance issued on 26 September 2023",
  "zh": "官方业绩证明书，签发日期：2023 年 9 月 26 日"
 },
 "เชื่อมโยงบริการ 8 หน่วยงาน: อำเภอ...ยิ้ม, การไฟฟ้า, การประปา, ไปรษณีย์, ขนส่ง, NT, แรงงาน และศูนย์ดำรงธรรม": {
  "en": "Links the services of 8 agencies: the District Office, Electricity Authority, Waterworks, Post Office, Land Transport, NT, Labour and Damrongdhamma Center",
  "zh": "联接 8 个部门的服务：县政府、电力局、自来水局、邮政、陆路交通厅、NT、劳工部门及 Damrongdhamma 中心"
 },
 "ระบบทำงานเสถียรและใช้งานอย่างมีประสิทธิภาพต่อเนื่องมาจนถึงปัจจุบัน": {
  "en": "The system has run stably and efficiently up to the present",
  "zh": "系统运行稳定、高效，持续至今"
 },
 "หนังสือรับรองผลงาน": {
  "en": "Certificate of performance",
  "zh": "业绩证明书"
 },
 "ศาลากลางจังหวัดจันทบุรี": {
  "en": "Chanthaburi Provincial Hall",
  "zh": "尖竹汶府府政厅"
 },
 "8 หน่วยงานรัฐ": {
  "en": "8 government agencies",
  "zh": "8 个政府部门"
 },
 "องค์กรเอกชน": {
  "en": "Private organizations",
  "zh": "私营机构"
 },
 "สมุทรปราการ (คลังสินค้าและโรงงาน)": {
  "en": "Samut Prakan (warehouse and factory)",
  "zh": "北榄府（仓库与工厂）"
 },
 "จุดรับและส่งสินค้าอาหารสัตว์": {
  "en": "Animal feed pick-up and delivery point",
  "zh": "饲料收发货点"
 },
 "บัตรคิวออนไลน์ จอง Time Slot และแจ้งเตือนผ่าน LINE": {
  "en": "Online queue ticket, Time Slot booking and LINE notifications",
  "zh": "在线取号、时段 (Time Slot) 预约与 LINE 提醒"
 },
 "ระบบคิวโลจิสติกส์สำหรับรถขนส่งสินค้าอาหารสัตว์ในเครือ CP รองรับการรับและส่งสินค้าตามคิวหรือตามเวลานัดหมาย": {
  "en": "A logistics queue system for animal feed delivery trucks in the CP group, supporting pick-up and delivery by queue or by appointment time.",
  "zh": "面向 CP 集团饲料运输车辆的物流排队系统，支持按排队顺序或预约时间收发货。"
 },
 "คุณสมบัติระบบคิวขนส่ง": {
  "en": "Features of the transport queue system",
  "zh": "运输排队系统功能"
 },
 "พนักงานขนส่งกดรับบัตรคิวออนไลน์ได้เมื่ออยู่ในพื้นที่ที่กำหนด": {
  "en": "Drivers can take an online queue ticket when inside the designated area",
  "zh": "司机进入指定区域后即可在线领取排队号"
 },
 "จองช่วงเวลา (Time Slot) เพื่อเข้ามารับหรือส่งสินค้าล่วงหน้าได้": {
  "en": "Book a time slot (Time Slot) in advance for pick-up or delivery",
  "zh": "可提前预约时段 (Time Slot) 收发货"
 },
 "เมื่อถึงคิวหรือเวลานัดหมายและพนักงานขนส่งแจ้งคิวแล้ว ระบบจะเรียกคิวอัตโนมัติทันทีที่ประตูจ่ายสินค้าว่าง พร้อมแจ้งเตือนผ่าน LINE": {
  "en": "When it is their turn or appointment time and the driver confirms, the system calls the queue automatically as soon as the loading gate is free, with LINE notification.",
  "zh": "轮到排队或预约时间且司机确认后，系统会在装卸口空闲时自动叫号，并通过 LINE 通知。"
 },
 "แผนภาพระบบลงทะเบียนและจัดการคิวขนส่ง": {
  "en": "Diagram of the transport registration and queue management system",
  "zh": "运输登记与排队管理系统示意图"
 },
 "โรงพยาบาล": {
  "en": "Hospitals",
  "zh": "医院"
 },
 "กรุงเทพมหานคร": {
  "en": "Bangkok",
  "zh": "曼谷"
 },
 "บริการฉีดวัคซีนป้องกันไข้หวัดใหญ่และตรวจสุขภาพพนักงานประจำปี": {
  "en": "Annual flu vaccination and employee health check service",
  "zh": "年度流感疫苗接种与员工体检服务"
 },
 "ลงทะเบียนและจัดลำดับคิวตามจุดบริการ": {
  "en": "Registration and queueing by service point",
  "zh": "按服务点登记与排队"
 },
 "iGenQ ช่วยโรงพยาบาลซีจีเอชจัดคิวฉีดวัคซีนป้องกันไข้หวัดใหญ่และลงทะเบียนตรวจสุขภาพพนักงานประจำปี ให้ผู้รับบริการเข้ารับบริการตามลำดับในแต่ละจุด": {
  "en": "iGenQ helps CGH Hospital manage queues for flu vaccination and annual employee health check registration so that recipients are served in order at each point.",
  "zh": "iGenQ 帮助 CGH 医院管理流感疫苗接种与年度员工体检登记的排队，使服务对象在每个服务点按顺序接受服务。"
 },
 "จอประชาสัมพันธ์บริการฉีดวัคซีนป้องกันไข้หวัดใหญ่": {
  "en": "Display screen promoting the flu vaccination service",
  "zh": "流感疫苗接种服务宣传屏幕"
 },
 "แผนภาพขั้นตอนการจัดคิวหน้างาน": {
  "en": "Diagram of on-site queue steps",
  "zh": "现场排队流程示意图"
 },
 "วัคซีนไข้หวัดใหญ่": {
  "en": "Flu vaccine",
  "zh": "流感疫苗"
 },
 "ตรวจสุขภาพประจำปี": {
  "en": "Annual health check",
  "zh": "年度体检"
 },
 "ย้อนกลับไปหน้าระบบ iGenQ": {
  "en": "Back to the iGenQ system page",
  "zh": "返回 iGenQ 系统页面"
 },
 "ผลงานและความสำเร็จ": {
  "en": "Case studies and achievements",
  "zh": "案例与成果"
 },
 "กรณีศึกษา iGenQ": {
  "en": "iGenQ case studies",
  "zh": "iGenQ 案例研究"
 },
 "ผลงานและความสำเร็จของ": {
  "en": "Case studies and achievements of",
  "zh": "案例与成果："
 },
 "รวมเคสตัวอย่างการติดตั้งระบบบริหารคิวอัจฉริยะ iGenQ ที่ใช้งานจริงในหน่วยงานราชการ โรงพยาบาล และองค์กรธุรกิจชั้นนำ ช่วยยกระดับการบริการ ลดความแออัด และสร้างความประทับใจให้ผู้รับบริการ": {
  "en": "Real examples of iGenQ intelligent queue management system installations at government agencies, hospitals and leading businesses, raising service levels, reducing crowding and impressing service users.",
  "zh": "iGenQ 智能排队管理系统在政府机构、医院和知名企业的实际部署案例，提升服务水平、减少拥挤并给服务对象留下良好印象。"
 },
 "ดูผลงาน": {
  "en": "View case study",
  "zh": "查看案例"
 },
 "ขยายภาพ": {
  "en": "Enlarge image",
  "zh": "放大图片"
 },
 "จุดบริการที่ติดตั้ง:": {
  "en": "Installed service points:",
  "zh": "已安装的服务点："
 },
 "รูปแบบระบบคิว:": {
  "en": "Queue system format:",
  "zh": "排队系统形式："
 },
 "จุดบริการในระบบคิว": {
  "en": "Service points in the queue system",
  "zh": "排队系统中的服务点"
 },
 "ภาพประกอบ": {
  "en": "Illustration",
  "zh": "示意图"
 },
 "ภาพหน้างาน": {
  "en": "On-site photo",
  "zh": "现场照片"
 },
 "openLightbox(quickViewItem.certificate, 'หนังสือรับรองผลงาน หน่วยงานภาครัฐ')": {
  "en": "Certificate of performance, government agency",
  "zh": "政府机构业绩证明书"
 },
 "หนังสือรับรองผลงาน หน่วยงานภาครัฐ": {
  "en": "Certificate of performance, government agency",
  "zh": "政府机构业绩证明书"
 },
 "ดูวิดีโอสาธิตการแสดงคิวผ่าน Android Smart TV (TCL) บน YouTube": {
  "en": "Watch the demo video of queue display on Android Smart TV (TCL) on YouTube",
  "zh": "在 YouTube 观看通过 Android 智能电视 (TCL) 显示排队的演示视频"
 },
 "ผลลัพธ์และความสำเร็จ (Key Outcomes):": {
  "en": "Key outcomes:",
  "zh": "主要成果 (Key Outcomes)："
 },
 "ปรึกษาติดตั้งระบบลักษณะนี้": {
  "en": "Consult about installing a similar system",
  "zh": "咨询部署类似系统"
 },
 "ปิดหน้าต่าง": {
  "en": "Close window",
  "zh": "关闭窗口"
 },
 "ร่วมงานกับบริษัท ไอเจนโก้ จำกัด (IGENCO) ตำแหน่ง Project Manager, System Analyst, Programmer, Implementer พร้อมสวัสดิการครบครัน ส่ง Resume ทาง siraprapa@igenco.co.th": {
  "en": "Work with IGENCO Co., Ltd. in roles such as Project Manager, System Analyst, Programmer and Implementer, with a full benefits package. Send your résumé to siraprapa@igenco.co.th",
  "zh": "加入 IGENCO 有限公司，职位包括项目经理、系统分析师、程序员和实施工程师，福利完善。请将简历发送至 siraprapa@igenco.co.th"
 },
 "ติดต่อ": {
  "en": "Contact",
  "zh": "联系"
 },
 "ร่วมงาน": {
  "en": "Join us",
  "zh": "加入我们"
 },
 "ข้อมูลการสมัครงาน": {
  "en": "Application information",
  "zh": "应聘信息"
 },
 "อ่านการคุ้มครองข้อมูลส่วนบุคคล (PDPA) ต่อไป": {
  "en": "Next: read the Personal Data Protection (PDPA) page",
  "zh": "继续阅读个人数据保护 (PDPA)"
 },
 "ย้อนกลับไปแผนผังการบริหาร": {
  "en": "Back to the organization chart",
  "zh": "返回管理架构图"
 },
 "แสดงข้อมูลทั้งหมด": {
  "en": "Show all information",
  "zh": "显示全部信息"
 },
 "ติดต่อฝ่ายบุคคล: 0-2523-3559 · siraprapa@igenco.co.th": {
  "en": "Contact HR: 0-2523-3559 · siraprapa@igenco.co.th",
  "zh": "联系人事部：0-2523-3559 · siraprapa@igenco.co.th"
 },
 "ส่ง E-mail สมัครตำแหน่งนี้": {
  "en": "Apply for this position by e-mail",
  "zh": "通过邮件申请此职位"
 },
 "ประวัติการก่อตั้งบริษัท ไอเจนโก้ จำกัด (IGENCO) 15 มีนาคม 2553 บุคลากรผู้เชี่ยวชาญ IT ประสบการณ์กว่า 20 ปี ที่ปรึกษาขึ้นทะเบียนกระทรวงการคลัง มาตรฐาน ISO/IEC 29110 และการส่งเสริมการลงทุนจาก BOI": {
  "en": "History of the founding of IGENCO Co., Ltd. on 15 March 2010, expert IT personnel with more than 20 years of experience, Ministry of Finance registered consultant, ISO/IEC 29110 standard and BOI investment promotion",
  "zh": "IGENCO 有限公司于 2010 年 3 月 15 日成立，拥有 20 多年经验的 IT 专业人才，财政部注册顾问，ISO/IEC 29110 标准认证及 BOI 投资扶持"
 },
 "แผนผังและโครงสร้างการบริหารงานแบบอินเทอร์แอคทีฟ บริษัท ไอเจนโก้ จำกัด (IGENCO) โครงสร้างคล่องตัวและได้มาตรฐานสากล ISO/IEC 29110": {
  "en": "Interactive organization chart and management structure of IGENCO Co., Ltd., an agile structure built to the ISO/IEC 29110 international standard",
  "zh": "IGENCO 有限公司的互动式组织架构图与管理结构，灵活高效并符合 ISO/IEC 29110 国际标准"
 },
 "กำกับดูแลงานสนับสนุนองค์กร ทรัพยากรบุคคล การเงิน บัญชี และการจัดซื้อพัสดุ": {
  "en": "Oversees corporate support, human resources, finance, accounting and procurement.",
  "zh": "负责监督公司支持事务、人力资源、财务、会计与采购。"
 },
 "บริหารจัดการทรัพยากรบุคคลและวัฒนธรรมองค์กร Small & Smart": {
  "en": "Manages human resources and the Small & Smart corporate culture",
  "zh": "管理人力资源与 Small & Smart 企业文化"
 },
 "กำกับดูแลการเงิน บัญชี และงบประมาณโครงการให้โปร่งใส": {
  "en": "Oversees finance, accounting and project budgets transparently",
  "zh": "透明地监督财务、会计与项目预算"
 },
 "บริหารการจัดซื้อจัดจ้าง พัสดุ และระบบสนับสนุนสำนักงาน": {
  "en": "Manages procurement, supplies and office support systems",
  "zh": "管理采购、物资及办公支持系统"
 },
 "สรรหา พัฒนา และดูแลสวัสดิการของบุคลากรในองค์กร": {
  "en": "Recruits, develops and looks after the welfare of staff",
  "zh": "招聘、培养员工并负责员工福利"
 },
 "วางแผนอัตรากำลังและสรรหาบุคลากรด้านเทคโนโลยี": {
  "en": "Plans manpower and recruits technology personnel",
  "zh": "规划人力编制并招聘技术人员"
 },
 "จัดโปรแกรมฝึกอบรมและพัฒนาทักษะวิชาชีพ": {
  "en": "Organizes training and professional skills development programs",
  "zh": "组织培训与专业技能发展计划"
 },
 "ดูแลสิทธิประโยชน์ สวัสดิการ และสิ่งแวดล้อมการทำงานแบบ Small & Smart": {
  "en": "Looks after benefits, welfare and a Small & Smart working environment",
  "zh": "负责福利待遇与 Small & Smart 工作环境"
 },
 "กำกับดูแลการปฏิบัติการทั่วไปและสนับสนุนงานบริหาร": {
  "en": "Oversees general operations and supports management work",
  "zh": "监督日常运营并支持管理工作"
 },
 "ประสานงานระหว่างสายงานและติดตามผลการดำเนินงาน": {
  "en": "Coordinates between divisions and follows up on performance",
  "zh": "协调各业务线并跟进执行成果"
 },
 "ดูแลงานธุรการ งานสารบรรณ และระเบียบปฏิบัติองค์กร": {
  "en": "Handles administration, document management and corporate regulations",
  "zh": "负责行政、公文管理与公司规章制度"
 },
 "สนับสนุนทรัพยากรสำหรับการดำเนินโครงการต่าง ๆ": {
  "en": "Supports resources for various projects",
  "zh": "为各类项目提供资源支持"
 },
 "บริหารจัดการการจัดซื้อ อุปกรณ์ และคลังพัสดุระบบ": {
  "en": "Manages procurement, equipment and system supplies warehouse",
  "zh": "管理采购、设备与系统物资仓库"
 },
 "จัดหาอุปกรณ์ฮาร์ดแวร์และลิขสิทธิ์ซอฟต์แวร์มาตรฐาน": {
  "en": "Procures hardware and standard software licenses",
  "zh": "采购硬件设备与标准软件许可"
 },
 "ควบคุมระบบสต็อกและคลังพัสดุโครงการ": {
  "en": "Controls the stock system and project supplies warehouse",
  "zh": "管控库存系统与项目物资仓库"
 },
 "ประเมินและคัดเลือกคู่ค้าพันธมิตรที่มีคุณภาพ": {
  "en": "Evaluates and selects quality business partners",
  "zh": "评估并遴选优质合作伙伴"
 },
 "บริหารบัญชี การเงิน งบประมาณ และการตรวจสอบตามมาตรฐาน": {
  "en": "Manages accounting, finance, budgets and audits to standards",
  "zh": "按标准管理会计、财务、预算与审计"
 },
 "จัดทำบัญชีการเงินและรายงานภาษีตามมาตรฐาน": {
  "en": "Prepares financial accounts and tax reports to standards",
  "zh": "按标准编制财务账目与税务报告"
 },
 "บริหารจัดการกระแสเงินสดและงบประมาณโครงการ": {
  "en": "Manages cash flow and project budgets",
  "zh": "管理现金流与项目预算"
 },
 "ประสานงานการตรวจสอบบัญชีกับหน่วยงานกำกับดูแล": {
  "en": "Coordinates account audits with regulatory agencies",
  "zh": "与监管机构协调账目审计"
 },
 "ขับเคลื่อนกลยุทธ์การตลาด การขยายฐานลูกค้าภาครัฐและเอกชน และสร้างความสัมพันธ์ระยะยาว": {
  "en": "Drives marketing strategy, expansion of government and private customers, and long-term relationships",
  "zh": "推动市场战略、拓展政府与私营客户并建立长期关系"
 },
 "กำหนดกลยุทธ์การตลาดและการขยายฐานลูกค้าภาครัฐ-เอกชน": {
  "en": "Sets marketing strategy and expansion of government and private customers",
  "zh": "制定市场战略并拓展政府与私营客户"
 },
 "กำกับดูแลการนำเสนอโซลูชันและประสานงานโครงการ": {
  "en": "Oversees solution presentations and project coordination",
  "zh": "监督方案演示与项目协调"
 },
 "ดูแลบริการหลังการขายและสร้างความพึงพอใจระยะยาว": {
  "en": "Looks after after-sales service and long-term satisfaction",
  "zh": "负责售后服务并提升长期满意度"
 },
 "วางแผนกลยุทธ์การตลาด สื่อสารแบรนด์ และวิเคราะห์ตลาด": {
  "en": "Plans marketing strategy, communicates the brand and analyzes the market",
  "zh": "规划市场战略、传播品牌并分析市场"
 },
 "สื่อสารภาพลักษณ์แบรนด์โซลูชัน IGENCO": {
  "en": "Communicates the brand image of IGENCO solutions",
  "zh": "传播 IGENCO 解决方案的品牌形象"
 },
 "วิเคราะห์แนวโน้มตลาดเทคโนโลยีและความต้องการของลูกค้า": {
  "en": "Analyzes technology market trends and customer needs",
  "zh": "分析技术市场趋势与客户需求"
 },
 "จัดทำสื่อประชาสัมพันธ์และจัดแสดงนิทรรศการเทคโนโลยี": {
  "en": "Produces publicity materials and technology exhibitions",
  "zh": "制作宣传材料并举办技术展览"
 },
 "ประสานงานลูกค้าภาครัฐ-เอกชน และนำเสนอโซลูชันซอฟต์แวร์": {
  "en": "Coordinates with government and private customers and presents software solutions",
  "zh": "对接政府与私营客户并演示软件解决方案"
 },
 "ดูแลความต้องการและให้คำปรึกษาแก่ลูกค้าภาครัฐและเอกชน": {
  "en": "Looks after the needs of and advises government and private customers",
  "zh": "了解并满足政府与私营客户需求，提供咨询"
 },
 "จัดทำข้อเสนอโครงการและประสานงานการสาธิตระบบ": {
  "en": "Prepares project proposals and coordinates system demonstrations",
  "zh": "编制项目方案并协调系统演示"
 },
 "ติดตามการส่งมอบผลงานและการตรวจรับงานอย่างราบรื่น": {
  "en": "Follows up on delivery and smooth acceptance of work",
  "zh": "跟进交付并确保验收顺利"
 },
 "จัดแคมเปญ ส่งเสริมการขาย และสร้างความสัมพันธ์ลูกค้าระยะยาว": {
  "en": "Runs campaigns, sales promotion and long-term customer relationships",
  "zh": "开展营销活动、促销并维护长期客户关系"
 },
 "วางแผนแพ็กเกจโซลูชันและสิทธิประโยชน์สำหรับลูกค้าองค์กร": {
  "en": "Plans solution packages and benefits for corporate customers",
  "zh": "为企业客户规划解决方案套餐与优惠权益"
 },
 "สำรวจความพึงพอใจและดูแลบริการหลังการขาย": {
  "en": "Surveys satisfaction and looks after after-sales service",
  "zh": "开展满意度调查并负责售后服务"
 },
 "สร้างเครือข่ายพันธมิตรทางธุรกิจร่วมกับคู่ค้า": {
  "en": "Builds a network of business partners with allied companies",
  "zh": "与合作伙伴共同建立业务合作网络"
 },
 "ผู้นำด้านวิศวกรรมซอฟต์แวร์ การวิจัยและพัฒนาระบบ Web Application และโครงสร้างพื้นฐานไอที": {
  "en": "Leader in software engineering, research and development of web application systems and IT infrastructure",
  "zh": "软件工程、Web 应用系统研发及 IT 基础设施的领导者"
 },
 "กำกับดูแลวิศวกรรมซอฟต์แวร์และนวัตกรรมดิจิทัลขององค์กร": {
  "en": "Oversees software engineering and digital innovation of the organization",
  "zh": "监督组织的软件工程与数字创新"
 },
 "ควบคุมมาตรฐาน ISO/IEC 29110 ในทุกกระบวนการพัฒนาซอฟต์แวร์": {
  "en": "Controls the ISO/IEC 29110 standard across every software development process",
  "zh": "在所有软件开发流程中落实 ISO/IEC 29110 标准"
 },
 "วางโครงสร้างพื้นฐานระบบเครือข่ายและความปลอดภัยไซเบอร์": {
  "en": "Builds network infrastructure and cyber security",
  "zh": "搭建网络基础设施与网络安全体系"
 },
 "วิจัยและพัฒนา Web Application สำเร็จรูปแบรนด์ IGENCO": {
  "en": "Researches and develops ready-made web applications under the IGENCO brand",
  "zh": "研发 IGENCO 品牌的成品 Web 应用"
 },
 "ออกแบบและพัฒนาซอฟต์แวร์ e-Office และ ERP เฉพาะองค์กร": {
  "en": "Designs and develops custom e-Office and ERP software for organizations",
  "zh": "为各机构设计并开发定制的 e-Office 与 ERP 软件"
 },
 "พัฒนาระบบ i-SMARTSOFT, I-SERFF และ EFMS": {
  "en": "Develops i-SMARTSOFT, I-SERFF and EFMS systems",
  "zh": "开发 i-SMARTSOFT、I-SERFF 与 EFMS 系统"
 },
 "ควบคุมกระบวนการวิศวกรรมซอฟต์แวร์ตามมาตรฐาน ISO/IEC 29110": {
  "en": "Controls the software engineering process to the ISO/IEC 29110 standard",
  "zh": "按 ISO/IEC 29110 标准管控软件工程流程"
 },
 "สร้างสรรค์นวัตกรรมระบบงานใหม่ ๆ เพื่อตอบโจทย์ยุคดิจิทัล": {
  "en": "Creates new system innovations to meet the digital era",
  "zh": "创造新的系统创新以满足数字时代需求"
 },
 "วิจัยเทคโนโลยี AI, Automation และ Cloud Application": {
  "en": "Researches AI, Automation and Cloud Application technology",
  "zh": "研究 AI、自动化与云应用技术"
 },
 "พัฒนาต้นแบบโซลูชันนวัตกรรมใหม่ (Proof of Concept)": {
  "en": "Develops prototypes of new innovative solutions (Proof of Concept)",
  "zh": "开发新创新解决方案原型 (Proof of Concept)"
 },
 "ทดสอบและปรับปรุงประสิทธิภาพระบบเพื่อรองรับการขยายตัว": {
  "en": "Tests and improves system performance to support growth",
  "zh": "测试并优化系统性能以支撑业务增长"
 },
 "บริหารช่องทางออนไลน์ การเชื่อมต่อ และบริการดิจิทัล": {
  "en": "Manages online channels, connectivity and digital services",
  "zh": "管理线上渠道、数据连接与数字服务"
 },
 "บริหารจัดการแพลตฟอร์มออนไลน์และเว็บไซต์ขององค์กร": {
  "en": "Manages the organization's online platforms and websites",
  "zh": "管理组织的线上平台与网站"
 },
 "ดูแลระบบการเชื่อมต่อข้อมูลและบริการดิจิทัลสาธารณะ": {
  "en": "Looks after data connection systems and public digital services",
  "zh": "维护数据连接系统与公共数字服务"
 },
 "วิเคราะห์ข้อมูลการเข้าชมและประสบการณ์ผู้ใช้งาน (UX/UI)": {
  "en": "Analyzes traffic data and user experience (UX/UI)",
  "zh": "分析访问数据与用户体验 (UX/UI)"
 },
 "ดูแลระบบโครงสร้างพื้นฐาน แม่ข่าย และอุปกรณ์ความปลอดภัย": {
  "en": "Looks after infrastructure, servers and security equipment",
  "zh": "维护基础设施、服务器与安全设备"
 },
 "วางระบบคอมพิวเตอร์แม่ข่าย (Server) และระบบเครือข่ายความปลอดภัยสูง": {
  "en": "Sets up server computer systems and high-security networks",
  "zh": "搭建服务器 (Server) 系统与高安全网络"
 },
 "ดูแลระบบกล้องวงจรปิด ระบบความปลอดภัยทางกายภาพ และ Cloud Data Center": {
  "en": "Looks after CCTV, physical security systems and the Cloud Data Center",
  "zh": "维护闭路电视、物理安防系统与云数据中心"
 },
 "เฝ้าระวังความเสี่ยงทางไซเบอร์และการสำรองข้อมูลตามมาตรฐาน": {
  "en": "Monitors cyber risks and backs up data to standards",
  "zh": "监控网络风险并按标准备份数据"
 },
 "ดูตำแหน่งงานและร่วมงานกับเราต่อไป": {
  "en": "Continue to open positions and join us",
  "zh": "继续查看招聘职位并加入我们"
 },
 "ย้อนกลับไปค่านิยมองค์กร (SMART)": {
  "en": "Back to corporate values (SMART)",
  "zh": "返回企业价值观 (SMART)"
 },
 "แสดงโครงสร้างทั้งหมด": {
  "en": "Show full structure",
  "zh": "显示完整架构"
 },
 "ดูรายละเอียดสายงาน": {
  "en": "View division details",
  "zh": "查看业务线详情"
 },
 "นโยบายการคุ้มครองข้อมูลส่วนบุคคล (PDPA) พ.ศ. 2562 บริษัท ไอเจนโก้ จำกัด (IGENCO) เอกสารประกาศความเป็นส่วนตัว และสิทธิของเจ้าของข้อมูล": {
  "en": "Personal Data Protection Policy (PDPA) B.E. 2562 of IGENCO Co., Ltd., privacy notice documents and data subject rights",
  "zh": "IGENCO 有限公司个人数据保护政策 (PDPA)（佛历 2562 年），隐私声明文件与数据主体权利"
 },
 "อ่านนโยบายการใช้คุกกี้ (Cookie Policy)": {
  "en": "Read the Cookie Policy",
  "zh": "阅读 Cookie 政策"
 },
 "ย้อนกลับไปสมัครงาน": {
  "en": "Back to careers",
  "zh": "返回招聘页面"
 },
 "นโยบายบริษัท วิสัยทัศน์ และพันธกิจ บริษัท ไอเจนโก้ จำกัด มุ่งสู่การเป็นผู้นำด้านการพัฒนาและให้บริการระบบเทคโนโลยีสารสนเทศตามมาตรฐานสากล ภายใต้บรรษัทภิบาล": {
  "en": "Company policy, vision and mission. IGENCO Co., Ltd. aims to lead in developing and providing information technology systems to international standards under corporate governance.",
  "zh": "公司政策、愿景与使命。IGENCO 有限公司致力于在公司治理下，以国际标准开发并提供信息技术系统，成为行业领导者。"
 },
 "การทำงานอย่างใกล้ชิดกับลูกค้า": {
  "en": "Working closely with customers",
  "zh": "与客户紧密合作"
 },
 "ใส่ใจในทุกขั้นตอนและแนวทางการพัฒนาระบบ เพื่อให้ตอบสนองเป้าหมายของลูกค้าอย่างแท้จริง": {
  "en": "Care in every step and approach of system development to truly meet the customer's goals",
  "zh": "关注系统开发的每个步骤与方法，真正满足客户目标"
 },
 "ผลิตภัณฑ์คุณภาพแบรนด์ IGENCO": {
  "en": "Quality IGENCO brand products",
  "zh": "IGENCO 品牌优质产品"
 },
 "วิจัยและพัฒนาผลิตภัณฑ์ Web Application ที่ได้มาตรฐานและมีประสิทธิภาพสูง": {
  "en": "Researches and develops standard, high-performance web application products",
  "zh": "研发符合标准的高性能 Web 应用产品"
 },
 "ความต่อเนื่องและยั่งยืนตามมาตรฐานสากล": {
  "en": "Continuity and sustainability at international standards",
  "zh": "符合国际标准的持续性与可持续发展"
 },
 "ควบคุมคุณภาพตามมาตรฐาน ISO/IEC 29110 พร้อมดำเนินงานด้วยความซื่อสัตย์และโปร่งใส": {
  "en": "Quality control to ISO/IEC 29110 while operating with honesty and transparency",
  "zh": "按 ISO/IEC 29110 控制质量，并以诚信、透明开展业务"
 },
 "อ่านค่านิยมและวัฒนธรรมองค์กร (SMART) ต่อไป": {
  "en": "Next: read the core values and culture (SMART)",
  "zh": "继续阅读企业价值观与文化 (SMART)"
 },
 "ย้อนกลับไปประวัติความเป็นมา": {
  "en": "Back to company history",
  "zh": "返回公司历史"
 },
 "ค่านิยมและวัฒนธรรมองค์กร บริษัท ไอเจนโก้ จำกัด ยึดถือแนวคิด Small & Smart บนหลักการรองรับการเปลี่ยนแปลง และค่านิยมหลัก SMART: Synergy, Morality, Accountability, Responsibility, Transparency": {
  "en": "Values and corporate culture of IGENCO Co., Ltd., built on the Small & Smart concept, embracing change, and the SMART core values: Synergy, Morality, Accountability, Responsibility, Transparency",
  "zh": "IGENCO 有限公司的价值观与企业文化，秉持 Small & Smart 理念、拥抱变化，以及 SMART 核心价值观：Synergy、Morality、Accountability、Responsibility、Transparency"
 },
 "ดูแผนผังและโครงสร้างการบริหารงานต่อไป": {
  "en": "Next: view the organization chart and management structure",
  "zh": "继续查看管理架构图与组织结构"
 },
 "ย้อนกลับไปนโยบายบริษัท": {
  "en": "Back to company policy",
  "zh": "返回公司政策"
 },
 "ติดต่อสอบถามทั่วไปผ่านหน้าติดต่อ": {
  "en": "General enquiries through the Contact page",
  "zh": "通过联系我们页面进行一般咨询"
 },
 "ส่งข้อความสอบถามและบันทึกลงระบบเรียบร้อยแล้ว ทีมงานจะติดต่อกลับโดยเร็วที่สุด": {
  "en": "Your enquiry was sent and saved. Our team will get back to you as soon as possible.",
  "zh": "您的咨询已提交并保存，团队将尽快与您联系。"
 },
 "ส่งข้อความสอบถามเรียบร้อยแล้ว ทีมงาน IGENCO จะติดต่อกลับโดยเร็วที่สุด": {
  "en": "Your enquiry was sent. The IGENCO team will get back to you as soon as possible.",
  "zh": "咨询已提交，IGENCO 团队将尽快与您联系。"
 },
 "แผนที่และตำแหน่งที่ตั้งสำนักงานใหญ่ บริษัท ไอเจนโก้ จำกัด 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร โทร 0-2523-3559 หรือ 063-525-4850": {
  "en": "Map and location of the head office of IGENCO Co., Ltd., 89/35 Jukiawleng Building, 3rd Floor, Vibhavadi Rangsit Road, Sanambin, Don Mueang, Bangkok. Tel 0-2523-3559 or 063-525-4850",
  "zh": "IGENCO 有限公司总部地图与位置：曼谷廊曼区 Sanambin 街道 Vibhavadi Rangsit 路 89/35 号 Jukiawleng 大厦 3 楼。电话 0-2523-3559 或 063-525-4850"
 },
 "นโยบายการใช้คุกกี้ (Cookie Policy) บริษัท ไอเจนโก้ จำกัด": {
  "en": "Cookie Policy of IGENCO Co., Ltd.",
  "zh": "IGENCO 有限公司 Cookie 政策 (Cookie Policy)"
 },
 "ไม่พบหน้าที่ต้องการ": {
  "en": "The requested page was not found",
  "zh": "未找到您访问的页面"
 },
 "นโยบายความเป็นส่วนตัวและการคุ้มครองข้อมูลส่วนบุคคล (PDPA) บริษัท ไอเจนโก้ จำกัด": {
  "en": "Privacy Policy and Personal Data Protection (PDPA) of IGENCO Co., Ltd.",
  "zh": "IGENCO 有限公司隐私政策与个人数据保护 (PDPA)"
 },
 "ไม่พบสินค้านี้หรือยังไม่เปิดเผยแพร่": {
  "en": "This product was not found or has not been published",
  "zh": "未找到该产品，或该产品尚未发布"
 },
 "ไม่พบสินค้านี้": {
  "en": "Product not found",
  "zh": "未找到该产品"
 },
 "กลับไปดูผลิตภัณฑ์และโซลูชัน": {
  "en": "Back to products and solutions",
  "zh": "返回产品与解决方案"
 },
 "ซอฟต์แวร์บริหารจัดการระดับองค์กร ครอบคลุมงานทรัพยากรบุคคล ลงทะเบียน คิวอัจฉริยะ บัญชี และระบบเอกสารอิเล็กทรอนิกส์": {
  "en": "Enterprise management software covering human resources, registration, intelligent queues, accounting and electronic document systems",
  "zh": "企业级管理软件，涵盖人力资源、注册、智能排队、会计及电子文档系统"
 },
 "บริการออกแบบ พัฒนาซอฟต์แวร์ตามความต้องการ และจัดหาทีมผู้เชี่ยวชาญด้าน IT": {
  "en": "Services for designing and developing custom software and providing IT expert teams",
  "zh": "提供定制软件设计与开发服务及 IT 专家团队"
 },
 "โซลูชันแพลตฟอร์มขายสินค้าออนไลน์และระบบบริหารจัดการหน้าร้านครบวงจร": {
  "en": "Online sales platform solutions and complete store management systems",
  "zh": "在线销售平台解决方案与完整的门店管理系统"
 },
 "ไม่พบหมวดหมู่สินค้าที่ต้องการ": {
  "en": "The requested product category was not found",
  "zh": "未找到所需的产品分类"
 },
 "กลับหน้าแรก": {
  "en": "Back to home",
  "zh": "返回首页"
 },
 "บริษัท ไอเจนโก้ จำกัด ต้องการผู้ร่วมงานที่มีความสามารถและชอบความท้าทายในการทำงานและแสวงหาความก้าวหน้าเพื่อร่วมพัฒนาและเจริญเติบโตไปพร้อมกับบริษัท โดยผู้มีความสนใจสมัครงาน สามารถติดต่อส่ง e-mail มาที่": {
  "en": "IGENCO Co., Ltd. is looking for capable colleagues who enjoy challenging work and seek progress, to grow and develop together with the company. Interested applicants can send an e-mail to",
  "zh": "IGENCO 有限公司诚邀有能力、喜欢挑战并追求进步的伙伴，与公司共同成长。有意应聘者可将邮件发送至"
 },
 "โดยไม่จำเป็นต้องเสียค่าใช้จ่ายในการเดินทางมาที่บริษัท ตำแหน่งดังต่อไปนี้": {
  "en": "without any travel cost to the company. The following positions are open:",
  "zh": "，无需承担前往公司的差旅费用。现开放以下职位："
 },
 "รับผิดชอบต่อนโยบายของบริษัท ในการดำเนินการ Project management และ financial management": {
  "en": "Responsible for company policy in carrying out project management and financial management",
  "zh": "负责落实公司政策，开展项目管理与财务管理"
 },
 "รับผิดชอบต่องานที่สัญญาไว้กับลูกค้า ซึ่งเกี่ยวข้องกับ คุณภาพงานตาม scope และ เวลาที่กำหนดการส่งมอบ": {
  "en": "Responsible for the work promised to customers, covering quality within scope and delivery schedule",
  "zh": "负责对客户承诺的工作，包括范围内的质量与交付时间表"
 },
 "รับผิดชอบต่อการออกแบบ และ บริหารจัดการทีมงานในโครงการ ให้เกิดศักยภาพสูงสุด": {
  "en": "Responsible for designing and managing the project team to achieve maximum potential",
  "zh": "负责设计并管理项目团队，充分发挥团队潜力"
 },
 "บริการจัดการโครงการโดยการใช้ข้อมูลต่างๆ มาประกอบการทำ Strategic Plan, Action Plan และ Implementation Plan": {
  "en": "Manages the project using various data to prepare the Strategic Plan, Action Plan and Implementation Plan",
  "zh": "运用各类数据管理项目，编制战略计划 (Strategic Plan)、行动计划 (Action Plan) 与实施计划 (Implementation Plan)"
 },
 "บริหารและกำหนดงบประมาณ อัตรากำลัง ให้สอดคล้องกันตามแผนการดำเนินงานของโครงการภายใต้งบประมาณและคุณภาพงานตาม Scope": {
  "en": "Manages and sets the budget and manpower in line with the project operating plan, within budget and quality within Scope",
  "zh": "管理并确定预算与人力配置，使其符合项目运营计划，并在预算与范围 (Scope) 内保证质量"
 },
 "ควบคุม ตรวจสอบ และติดตามการดำเนินงาน อย่างใกล้ชิดตามแผนการดำเนินงานของโครงการ": {
  "en": "Controls, checks and closely follows operations according to the project operating plan",
  "zh": "按项目运营计划严格控制、检查并跟进执行情况"
 },
 "บริหารจัดการความเปลี่ยนแปลงด้านความต้องการ และสภาพแวดล้อมในการดำเนินงาน": {
  "en": "Manages changes in requirements and the operating environment",
  "zh": "管理需求与运营环境的变化"
 },
 "ควบคุม ตรวจสอบ การดำเนินงานทุกขั้นตอนให้ได้สินค้าหรือบริการที่มีคุณภาพงานตาม scope และ เวลาที่กำหนดการส่งมอบ และลูกค้าได้รับความพึงพอใจ": {
  "en": "Controls and checks every step of operations so that products or services meet quality within scope and delivery schedule, and customers are satisfied",
  "zh": "控制并检查每个环节，确保产品或服务在范围与交付时间内达到质量要求，并使客户满意"
 },
 "แก้ไขปัญหา รวมทั้งข้อขัดแย้งต่าง ๆ ของทีมงานและลูกค้า": {
  "en": "Solves problems, including conflicts within the team and with customers",
  "zh": "解决问题，包括团队内部及与客户之间的冲突"
 },
 "วิเคราะห์ความเสี่ยง พยากรณ์ความสำเร็จของงานด้วยการวิเคราะห์ข้อมูลที่เกิดขึ้นจริงเทียบกับแผน": {
  "en": "Analyzes risks and forecasts project success by comparing actual data against the plan",
  "zh": "分析风险，并通过对比实际数据与计划来预测项目成功率"
 },
 "นำเสนอ ประเมินผล และสรุปผลการดำเนินงานโครงการ พร้อมทั้งแนวทางในการปรับปรุงงานให้ดีขึ้น ฯลฯ": {
  "en": "Presents, evaluates and summarizes project results, with ways to improve work, etc.",
  "zh": "汇报、评估并总结项目成果，并提出改进工作的方法等"
 },
 "จบการศึกษาระดับปริญญาตรีขึ้นไป สาขาวิทยาศาสตร์คอมพิวเตอร์, วิทยาการคอมพิวเตอร์, วิศวกรรมคอมพิวเตอร์ หรือสาขาที่เกี่ยวข้อง": {
  "en": "Bachelor's degree or higher in Computer Science, Computer Engineering or a related field",
  "zh": "计算机科学、计算机工程或相关专业本科及以上学历"
 },
 "ประสบการณ์ในสายงานที่เกี่ยวข้อง ไม่น้อยกว่า 5 ปี": {
  "en": "At least 5 years of experience in a related field",
  "zh": "相关领域工作经验不少于 5 年"
 },
 "ประสบการณ์ในการบริหารโครงการขนาดกลางขึ้นไป ไม่น้อยกว่า 2 ปี": {
  "en": "At least 2 years of experience managing medium-sized or larger projects",
  "zh": "管理中型及以上项目经验不少于 2 年"
 },
 "ความสามารถในการสร้างสัมพันธ์ที่ดีต่อผู้อื่นและทีมงาน": {
  "en": "Ability to build good relationships with others and the team",
  "zh": "善于与他人及团队建立良好关系"
 },
 "มีความสามารถในการเป็นผู้นำ เพื่อนำและกำหนดทิศทางให้กับทีมงาน": {
  "en": "Leadership ability to lead and set direction for the team",
  "zh": "具备领导能力，能带领团队并确定方向"
 },
 "มีความสามารถในการวิเคราะห์สถานการณ์ต่างๆ": {
  "en": "Ability to analyze various situations",
  "zh": "具备分析各类情况的能力"
 },
 "มีความสามารถในการตัดสินใจเพื่อแก้ไขปัญหาให้ดีที่สุด": {
  "en": "Ability to make decisions to solve problems in the best way",
  "zh": "具备做出最佳决策解决问题的能力"
 },
 "มีความสามารถในการนำเสนอทางเลือกที่เหมาะสม ให้กับลูกค้า": {
  "en": "Ability to present suitable options to customers",
  "zh": "能够向客户提出合适的备选方案"
 },
 "มีความรอบคอบ และชัดเจน ในการปฏิบัติหน้าที่": {
  "en": "Careful and clear in performing duties",
  "zh": "履行职责时谨慎且清晰"
 },
 "มีความสามารถในการพัฒนาตนเองและผู้อื่น": {
  "en": "Ability to develop oneself and others",
  "zh": "具备自我提升并培养他人的能力"
 },
 "มีทักษะในการติดต่อสื่อสาร และประสานงานกับหน่วยงานทั้งภายในและภายนอก": {
  "en": "Communication and coordination skills with internal and external agencies",
  "zh": "具备与内外部机构沟通协调的能力"
 },
 "พูด อ่าน เขียน สื่อสารภาษาอังกฤษ ได้": {
  "en": "Able to speak, read and write English",
  "zh": "能用英语听说读写"
 },
 "รวบรวม และค้นหา ข้อมูลและความต้องการของลูกค้า เพื่อใช้ในการออกแบบระบบ": {
  "en": "Gather and research customer data and requirements for system design",
  "zh": "收集并调研客户资料与需求，用于系统设计"
 },
 "ตกลงกับลูกค้า เพื่อหา Scope of work / Scope of Business Requirement": {
  "en": "Agree with customers to define the Scope of work / Scope of Business Requirement",
  "zh": "与客户确认以明确工作范围 (Scope of work) / 业务需求范围 (Scope of Business Requirement)"
 },
 "ออกแบบ และ สร้างแบบจำลอง การทำงานของระบบในรูปแบบ Prototype เพื่อนำมาออกแบบระบบการทำงาน และฐานข้อมูลของระบบ": {
  "en": "Design and build a working Prototype of the system to design the system's operation and database",
  "zh": "设计并构建系统原型 (Prototype)，用于设计系统运行流程与数据库"
 },
 "จัดแสดง การทำงานของ Prototype ให้กับลูกค้าและทีมงาน": {
  "en": "Demonstrate the Prototype to customers and the team",
  "zh": "向客户和团队演示原型 (Prototype)"
 },
 "แสดงผล หรือ ถ่ายทอดการออกแบบ ลงในรูปแบบเอกสารเพื่อส่งให้กับทีมงาน": {
  "en": "Present or convey the design as documents to send to the team",
  "zh": "将设计以文档形式呈现或传达给团队"
 },
 "อบรมและถ่ายทอดการออกแบบให้ทีมพัฒนา เพื่อให้เกิดความเข้าใจในการทำงาน": {
  "en": "Train and hand over the design to the development team to ensure understanding",
  "zh": "对开发团队进行培训并交接设计，确保其理解工作内容"
 },
 "เสนอแผนการพัฒนาระบบ (Project Plan) ที่เหมาะสม เพื่อใช้ปฏิบัติงานภายในทีมงานที่เกี่ยวข้อง": {
  "en": "Propose a suitable Project Plan for use within the relevant team",
  "zh": "提出合适的系统开发计划 (Project Plan)，供相关团队内部执行"
 },
 "ควบคุม ดูแลการทำงานของทีมพัฒนา ให้ผลิตผลงานที่ถูกต้อง ตรงตามการออกแบบ และตรงตามเวลาที่กำหนด": {
  "en": "Control and supervise the development team to deliver correct work that matches the design and deadlines",
  "zh": "管控并监督开发团队，确保产出正确、符合设计并按时完成"
 },
 "จัดการ ทดสอบการทำงานของระบบในรูปแบบ System test และ Integration test": {
  "en": "Manage system testing in the form of System test and Integration test",
  "zh": "组织系统测试 (System test) 与集成测试 (Integration test)"
 },
 "ดูแล การทดสอบระบบจากลูกค้าแบบ Quality Assurance": {
  "en": "Oversee customer testing in the form of Quality Assurance",
  "zh": "监督客户端质量保证 (Quality Assurance) 测试"
 },
 "ดูแล อบรม และถ่ายทอดการทำงานให้ลูกค้า เพื่อการทดสอบแบบ User Acceptance Test": {
  "en": "Oversee, train and hand over work to customers for User Acceptance Test",
  "zh": "负责并培训客户、交接工作以进行用户验收测试 (User Acceptance Test)"
 },
 "ดูแล การอบรมการใช้งานระบบให้กับลูกค้า (User and System Training)": {
  "en": "Oversee user and system training for customers (User and System Training)",
  "zh": "负责客户的用户与系统培训 (User and System Training)"
 },
 "ดูแล การบำรุงรักษาระบบในช่วงของ Maintenance Period ตลอดจนการแก้ไขข้อผิดพลาดที่พบ": {
  "en": "Oversee system maintenance during the Maintenance Period, including fixing errors found",
  "zh": "负责维护期 (Maintenance Period) 内的系统维护及缺陷修复"
 },
 "จัดทำเอกสารที่เกี่ยวข้องกับการออกแบบระบบต่างๆ เช่น Requirement Specification, Data Dictionary, ER-Diagram, UML, Program Specification เป็นต้น": {
  "en": "Prepare documents related to system design such as Requirement Specification, Data Dictionary, ER-Diagram, UML, Program Specification, etc.",
  "zh": "编制系统设计相关文档，例如需求规格 (Requirement Specification)、数据字典 (Data Dictionary)、ER 图、UML、程序规格 (Program Specification) 等"
 },
 "ควบคุม ดูแล การติดตั้งระบบ (Deployment) พร้อมทั้งร่วมทดสอบระบบบน Production กับลูกค้า": {
  "en": "Control and oversee system deployment, including testing the system on Production with customers",
  "zh": "管控并监督系统部署 (Deployment)，并与客户共同在生产环境 (Production) 中测试系统"
 },
 "ดูแล และจัดการ Resource ที่มี ให้ทำงานที่เหมาะสม และ ทำงานร่วมกันได้อย่างราบรื่น รวมทั้งลดความขัดแย้งที่เกิดขึ้นภายในทีมงาน": {
  "en": "Look after and manage available resources so they do suitable work and work together smoothly, including reducing conflict within the team",
  "zh": "管理并调配现有资源，使其承担合适的工作并顺畅协作，同时减少团队内部冲突"
 },
 "เป็นที่ปรึกษาการทำงานให้กับทีมงาน ดูแล และอบรม ความรู้ที่เกี่ยวข้องให้กับทีมงานได้": {
  "en": "Advise the team and be able to look after and train the team in related knowledge",
  "zh": "为团队提供咨询，并能指导、培训团队相关知识"
 },
 "หากชำนาญภาษา ASP.NET (C#) เขียนได้ทั้ง Windows / Web Application จะพิจารณา เป็นพิเศษ": {
  "en": "Proficiency in ASP.NET (C#), able to write both Windows and Web applications, will be given special consideration",
  "zh": "精通 ASP.NET (C#)、能开发 Windows 与 Web 应用者优先考虑"
 },
 "เพศชาย/หญิง อายุไม่ต่ำกว่า 28 ปี": {
  "en": "Male/female, aged 28 or above",
  "zh": "男女不限，年龄 28 岁及以上"
 },
 "มีประสบการณ์ด้านการออกแบบและวิเคราะห์ระบบงาน ไม่ต่ำกว่า 3 ปี": {
  "en": "At least 3 years of experience in system design and analysis",
  "zh": "系统设计与分析经验不少于 3 年"
 },
 "มีความเชี่ยวชาญการออกแบบระบบธุรกิจในระดับทั่วไป General Business": {
  "en": "Expertise in designing general business systems (General Business)",
  "zh": "精通一般业务 (General Business) 系统设计"
 },
 "มีความชำนาญในการรวบรวม และค้นหา ข้อมูลและความต้องการของลูกค้า เพื่อใช้ในการออกแบบระบบ": {
  "en": "Skilled in gathering and researching customer data and requirements for system design",
  "zh": "擅长收集并调研客户资料与需求用于系统设计"
 },
 "มีความรู้การใช้งานฐานข้อมูล RDBMS เช่น MS SQL, Oracle": {
  "en": "Knowledge of RDBMS databases such as MS SQL and Oracle",
  "zh": "熟悉 RDBMS 数据库，例如 MS SQL、Oracle"
 },
 "มีความอดทนและความรับผิดชอบในการทำงานภายใต้ภาวะกดดันสูงได้": {
  "en": "Patience and responsibility to work under high pressure",
  "zh": "有耐心和责任心，能承受高压工作"
 },
 "มีความกระตือรือร้นในการเรียนรู้เทคนิคและเทคโนโลยีใหม่ ๆ ตลอดเวลา": {
  "en": "Eager to continually learn new techniques and technologies",
  "zh": "热衷于持续学习新技术与新方法"
 },
 "พัฒนาระบบ (Develop and Program) ในเชิงสถาปัตยกรรม N-Tiers (PT - MT - DT)": {
  "en": "Develop and program systems with an N-Tier architecture (PT - MT - DT)",
  "zh": "按 N 层架构 (PT - MT - DT) 开发与编程系统"
 },
 "พัฒนา Software ด้วยหลักการ Algorithm, Validation, และ Debugging Concept": {
  "en": "Develop software using Algorithm, Validation and Debugging concepts",
  "zh": "运用算法 (Algorithm)、验证 (Validation) 与调试 (Debugging) 理念开发软件"
 },
 "ทำความเข้าใจระบบที่ Designer (SA, ASA, SI etc) ได้ออกแบบไว้": {
  "en": "Understand the system designed by the Designer (SA, ASA, SI etc.)",
  "zh": "理解设计人员（SA、ASA、SI 等）所设计的系统"
 },
 "ทดสอบระบบที่พัฒนาขึ้นด้วย Unit Testing": {
  "en": "Test the developed system with Unit Testing",
  "zh": "使用单元测试 (Unit Testing) 测试所开发系统"
 },
 "ทำเอกสารที่เกี่ยวข้องได้ เช่น Test Case, Technical Specification, Technical Flow": {
  "en": "Prepare related documents such as Test Case, Technical Specification and Technical Flow",
  "zh": "编制相关文档，如测试用例 (Test Case)、技术规格 (Technical Specification) 与技术流程 (Technical Flow)"
 },
 "ประสานงาน/ แสดงผลงาน/ รายงานสถานะความคืบหน้าของงาน ต่อหัวหน้าทีมที่รับผิดชอบ": {
  "en": "Coordinate, demonstrate work and report progress to the responsible team leader",
  "zh": "与负责的团队负责人协调、展示成果并汇报工作进度"
 },
 "เพศชาย/หญิง อายุไม่เกิน 30 ปี": {
  "en": "Male/female, aged up to 30",
  "zh": "男女不限，年龄不超过 30 岁"
 },
 "Programmer มีประสบการณ์ 0-2 ปีขึ้นไปในการพัฒนา Software": {
  "en": "Programmer with 0-2 years or more of software development experience",
  "zh": "程序员 (Programmer)，具备 0-2 年以上软件开发经验"
 },
 "Programmer Analyst มีประสบการณ์ 2 ปีขึ้นไปในการพัฒนา Software": {
  "en": "Programmer Analyst with 2 years or more of software development experience",
  "zh": "程序分析员 (Programmer Analyst)，具备 2 年以上软件开发经验"
 },
 "หากชำนาญภาษา PHP, ASP.NET (C#) เขียนได้ทั้ง Windows / Web Application จะพิจารณา เป็นพิเศษ": {
  "en": "Proficiency in PHP or ASP.NET (C#), able to write both Windows and Web applications, will be given special consideration",
  "zh": "精通 PHP 或 ASP.NET (C#)、能开发 Windows 与 Web 应用者优先考虑"
 },
 "วุฒิการศึกษา ปวส.-ปริญญาตรี": {
  "en": "Diploma (Vocational Certificate) to Bachelor's degree",
  "zh": "大专（职业高级证书）至本科学历"
 },
 "ประสบการณ์ 0-2 ปี": {
  "en": "0-2 years of experience",
  "zh": "0-2 年经验"
 },
 "มีความรู้ เกี่ยวกับคอมพิวเตอร์ และสามารถติดตั้ง Windows และแก้ปัญหาเบื้องต้นได้": {
  "en": "Knowledge of computers, able to install Windows and solve basic problems",
  "zh": "熟悉计算机，能安装 Windows 并处理基础故障"
 },
 "สามารถแก้ไขปัญหาเบื้องต้นเกี่ยวกับ Printer fax และอุปกรณ์ IT อื่นๆ": {
  "en": "Able to solve basic problems with printers, fax machines and other IT equipment",
  "zh": "能处理打印机、传真机及其他 IT 设备的基础故障"
 },
 "มีความรู้ สามารถใช้ Microsoft Office, Windows Server, Software ต่างๆ": {
  "en": "Knowledge of Microsoft Office, Windows Server and various software",
  "zh": "熟悉 Microsoft Office、Windows Server 及各类软件"
 },
 "มีความรู้พื้นฐาน Network จะพิจารณาเป็นพิเศษ": {
  "en": "Basic Network knowledge will be given special consideration",
  "zh": "具备网络基础知识者优先考虑"
 },
 "มีความกระตือรือร้น คิดสร้างสรรค์ และมนุษยสัมพันธ์ดี ชอบเรียนรู้สิ่งใหม่ๆ": {
  "en": "Enthusiastic, creative, good with people and eager to learn new things",
  "zh": "积极主动、富有创造力、善于与人相处并乐于学习新事物"
 },
 "การตรวจสุขภาพประจำปี ฉีดวัคซีนป้องกันโรคที่อันตรายต่างๆ": {
  "en": "Annual health check and vaccinations against dangerous diseases",
  "zh": "年度体检及重大疾病疫苗接种"
 },
 "กิจกรรมส่งเสริมคุณภาพชีวิต งานปีใหม่, สัมมนาประจำปีของบริษัทฯ": {
  "en": "Quality of life activities such as the New Year party and the company's annual seminar",
  "zh": "提升生活品质的活动，如新年联欢会与公司年度研讨会"
 },
 "การฝึกอบรม/สัมมนา/พัฒนาความรู้": {
  "en": "Training / seminars / knowledge development",
  "zh": "培训 / 研讨会 / 知识提升"
 },
 "ทุนการศึกษา (Scholarship)": {
  "en": "Scholarship",
  "zh": "奖学金 (Scholarship)"
 },
 "เงินช่วยเหลือเฉพาะกิจ (Special Contribution)": {
  "en": "Special Contribution (ad-hoc financial assistance)",
  "zh": "专项补助 (Special Contribution)"
 },
 "กองทุนสำรองเลี้ยงชีพ": {
  "en": "Provident fund",
  "zh": "公积金"
 },
 "โบนัส": {
  "en": "Bonus",
  "zh": "奖金"
 },
 "สมาคมห้องสมุดแห่งประเทศไทยฯ": {
  "en": "Library Association of Thailand",
  "zh": "泰国图书馆协会"
 },
 "สมาคมเวชบำบัดวิกฤตแห่งประเทศไทย": {
  "en": "Thai Society of Critical Care Medicine",
  "zh": "泰国重症医学会"
 },
 "สมาคมเวชศาสตร์มารดาและทารกในครรภ์(ไทย)": {
  "en": "Thai Society of Maternal-Fetal Medicine",
  "zh": "泰国母胎医学会"
 },
 "สมาคมพยาบาลห้องผ่าตัดแห่งประเทศไทย": {
  "en": "Operating Room Nurses Association of Thailand",
  "zh": "泰国手术室护士协会"
 },
 "สมาคมการจัดการงานบุคคลแห่งประเทศไทย (PMAT)": {
  "en": "Personnel Management Association of Thailand (PMAT)",
  "zh": "泰国人事管理协会 (PMAT)"
 },
 "สำนักงานนโยบายและแผนทรัพยากรธรรมชาติและสิ่งแวดล้อม": {
  "en": "Office of Natural Resources and Environmental Policy and Planning",
  "zh": "自然资源与环境政策规划办公室"
 },
 "การนิคมอุตสาหกรรมแห่งประเทศไทย": {
  "en": "Industrial Estate Authority of Thailand",
  "zh": "泰国工业区管理局"
 },
 "กองทัพไทย": {
  "en": "Royal Thai Armed Forces",
  "zh": "泰国武装部队"
 },
 "การกีฬาแห่งประเทศไทย (กกท.)": {
  "en": "Sports Authority of Thailand (SAT)",
  "zh": "泰国体育局 (SAT)"
 },
 "มหาวิทยาลัยราชภัฏหมู่บ้านจอมบึง": {
  "en": "Chom Bueng Rajabhat University",
  "zh": "琼汶皇家大学"
 },
 "กองทัพเรือ": {
  "en": "Royal Thai Navy",
  "zh": "泰国皇家海军"
 },
 "สถาบันคุ้มครองเงินฝาก (สคฝ.)": {
  "en": "Deposit Protection Agency (DPA)",
  "zh": "存款保护机构 (DPA)"
 },
 "CONSULTATION & INQUIRY // ติดต่อสอบถาม": {
  "en": "CONSULTATION & INQUIRY // Contact us",
  "zh": "CONSULTATION & INQUIRY // 联系咨询"
 },
 "ติดต่อสอบถามหรือ": {
  "en": "Contact us or",
  "zh": "联系我们或"
 },
 "ขอคำปรึกษา": {
  "en": "request a consultation",
  "zh": "预约咨询"
 },
 "ยินดีให้คำปรึกษาด้านการวางระบบสารสนเทศระดับองค์กร การพัฒนาซอฟต์แวร์ตามสั่ง และการนำเทคโนโลยีดิจิทัลมาเพิ่มประสิทธิภาพการทำงาน สามารถกรอกแบบฟอร์มด้านล่าง หรือติดต่อโดยตรงผ่านช่องทางต่าง ๆ ได้ทันที": {
  "en": "We are glad to advise on enterprise information system setup, custom software development and using digital technology to improve efficiency. Fill in the form below or contact us directly through any channel.",
  "zh": "我们乐意就企业信息系统建设、定制软件开发以及运用数字技术提升效率提供咨询。您可填写下方表单，或通过各渠道直接联系我们。"
 },
 "ช่องทางการติดต่อโดยตรง": {
  "en": "Direct contact channels",
  "zh": "直接联系渠道"
 },
 "เบอร์โทรศัพท์สำนักงาน": {
  "en": "Office telephone numbers",
  "zh": "办公室电话"
 },
 "อีเมลสำหรับติดต่อ": {
  "en": "Contact e-mail",
  "zh": "联系邮箱"
 },
 "เวลาทำการสำหรับติดต่อ:": {
  "en": "Office hours:",
  "zh": "办公时间："
 },
 "วันจันทร์ - วันศุกร์ เวลา 08:30 - 17:30 น. (หยุดวันเสาร์-อาทิตย์ และวันหยุดนักขัตฤกษ์)": {
  "en": "Monday - Friday, 08:30 - 17:30 (closed on Saturday-Sunday and public holidays)",
  "zh": "周一至周五 08:30 - 17:30（周六、周日及法定节假日休息）"
 },
 "ตำแหน่งที่ตั้งและแผนที่สำนักงาน": {
  "en": "Office location and map",
  "zh": "办公地点与地图"
 },
 "อาคารจูเคี่ยวเล้ง ชั้น 3 ใกล้สนามบินดอนเมือง": {
  "en": "Jukiawleng Building, 3rd floor, near Don Mueang Airport",
  "zh": "Jukiawleng 大厦 3 楼，靠近廊曼机场"
 },
 "กรอกแบบฟอร์มขอรับคำปรึกษา": {
  "en": "Fill in the consultation request form",
  "zh": "填写咨询申请表"
 },
 "กรุณากรอกข้อมูลของท่านเพื่อให้ทีมผู้เชี่ยวชาญเตรียมข้อมูลและติดต่อกลับได้อย่างตรงจุด": {
  "en": "Please fill in your details so our expert team can prepare and get back to you accurately",
  "zh": "请填写您的信息，以便专家团队有针对性地准备并与您联系"
 },
 "i-FinSoft (ระบบการเงินและบัญชี)": {
  "en": "i-FinSoft (finance and accounting system)",
  "zh": "i-FinSoft（财务与会计系统）"
 },
 "ติดต่อสอบถามหรือ ขอคำปรึกษา - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Contact us or request a consultation - IGENCO Co., Ltd.",
  "zh": "联系咨询或预约咨询 - IGENCO 有限公司"
 },
 "ติดต่อสอบถามข้อมูลระบบซอฟต์แวร์ หรือขอรับคำปรึกษาด้านการพัฒนาระบบสารสนเทศองค์กรจากทีมผู้เชี่ยวชาญ บริษัท ไอเจนโก้ จำกัด มาตรฐานสากล ISO/IEC 29110 โทร 0-2523-3559": {
  "en": "Contact us for software system information or a consultation on enterprise information system development from the expert team of IGENCO Co., Ltd., to ISO/IEC 29110 international standard. Tel 0-2523-3559",
  "zh": "联系我们，了解软件系统信息，或向 IGENCO 有限公司专家团队咨询企业信息系统开发，符合 ISO/IEC 29110 国际标准。电话 0-2523-3559"
 },
 "หน้าใหม่": {
  "en": "New page",
  "zh": "新页面"
 },
 "ตำแหน่งที่ตั้ง สำนักงานใหญ่": {
  "en": "Head office location",
  "zh": "总部位置"
 },
 "ติดต่อสอบถามหรือขอคำปรึกษา": {
  "en": "Contact us or ask for a consultation",
  "zh": "联系咨询"
 },
 "คุณสมบัติของผู้สมัคร": {
  "en": "Applicant qualifications",
  "zh": "应聘者资格"
 },
 "ฝ่ายบุคคล:": {
  "en": "HR:",
  "zh": "人事部："
 },
 "คุณศิรประภา เพชรทิม": {
  "en": "Ms. Siraprapa Phetthim",
  "zh": "Siraprapa Phetthim 女士"
 },
 "บริษัท ไอเจนโก้ จำกัด เลขที่ 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210": {
  "en": "IGENCO Co., Ltd., 89/35 Jukiawleng Building, 3rd Floor, Vibhavadi Rangsit Road, Sanambin, Don Mueang, Bangkok 10210",
  "zh": "IGENCO 有限公司，曼谷市廊曼区 Sanambin 街道 Vibhavadi Rangsit 路 89/35 号 Jukiawleng 大厦 3 楼，邮编 10210"
 },
 "ผลงาน iGenQ": {
  "en": "iGenQ portfolio",
  "zh": "iGenQ 案例成果"
 },
 "ดูข่าวสารทั้งหมด": {
  "en": "View all news",
  "zh": "查看全部新闻"
 },
 "คลิกที่ตำแหน่งหรือฝ่ายใดก็ได้เพื่อดูหน้าที่ความรับผิดชอบ": {
  "en": "Click any position or department to see its responsibilities",
  "zh": "点击任意职位或部门查看其职责"
 },
 "ยังไม่มีฝ่ายงาน": {
  "en": "No departments yet",
  "zh": "暂无部门"
 },
 "หน้าที่ความรับผิดชอบหลัก": {
  "en": "Main responsibilities",
  "zh": "主要职责"
 },
 "ลากเพื่อดูทุกรายการ": {
  "en": "Drag to see all items",
  "zh": "拖动查看全部项目"
 },
 "ยังไม่มีรายการย่อยในหัวข้อนี้": {
  "en": "No sub-items under this topic yet",
  "zh": "此主题下暂无子项目"
 },
 "ล้างคำค้นหา": {
  "en": "Clear search",
  "zh": "清除搜索"
 },
 "สายงานหลักขององค์กร": {
  "en": "The company's main divisions",
  "zh": "公司主要业务线"
 },
 "ตำแหน่งที่ตั้งและแผนที่สำนักงาน (Headquarters Location & Map) - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Headquarters Location & Map - IGENCO Co., Ltd.",
  "zh": "总部位置与地图 - IGENCO 有限公司"
 },
 "ขั้นตอนที่ 1": {
  "en": "Step 1",
  "zh": "第 1 步"
 },
 "ขั้นตอนที่ 2": {
  "en": "Step 2",
  "zh": "第 2 步"
 },
 "ขั้นตอนที่ 3": {
  "en": "Step 3",
  "zh": "第 3 步"
 },
 "ขั้นตอนที่ 4": {
  "en": "Step 4",
  "zh": "第 4 步"
 },
 "ตัวอย่าง: อธิบายเส้นทางขับรถจากทางหลัก": {
  "en": "Example: describe the driving route from the main road",
  "zh": "示例：说明从主干道出发的驾车路线"
 },
 "ตัวอย่าง: จุดกลับรถหรือสะพานที่ต้องใช้": {
  "en": "Example: the U-turn or bridge you need to use",
  "zh": "示例：需要使用的掉头点或桥梁"
 },
 "ตัวอย่าง: ทางเข้าอาคาร": {
  "en": "Example: building entrance",
  "zh": "示例：大楼入口"
 },
 "ตัวอย่าง: จุดจอดรถผู้มาติดต่อ": {
  "en": "Example: visitor parking",
  "zh": "示例：访客停车位"
 },
 "รถไฟ": {
  "en": "Train",
  "zh": "火车"
 },
 "ชื่อสถานี · ระยะเดิน": {
  "en": "Station name · walking distance",
  "zh": "车站名称 · 步行距离"
 },
 "สนามบิน": {
  "en": "Airport",
  "zh": "机场"
 },
 "ระยะทาง · เวลาเดินทาง": {
  "en": "Distance · travel time",
  "zh": "距离 · 行程时间"
 },
 "รถเมล์": {
  "en": "Bus",
  "zh": "公交车"
 },
 "สายรถที่ผ่านหน้าอาคาร": {
  "en": "Bus lines passing the building",
  "zh": "途经大楼的公交线路"
 },
 "ที่จอดรถ": {
  "en": "Parking",
  "zh": "停车场"
 },
 "จำนวนที่จอด · ค่าบริการ": {
  "en": "Number of spaces · fee",
  "zh": "车位数量 · 费用"
 },
 "เส้นทางขับรถทีละขั้น": {
  "en": "Step-by-step driving directions",
  "zh": "分步驾车路线"
 },
 "ตัวอย่าง · กรอกในแอดมิน": {
  "en": "Example · fill in from the admin",
  "zh": "示例 · 请在后台填写"
 },
 "การเดินทางสาธารณะและที่จอดรถ": {
  "en": "Public transport and parking",
  "zh": "公共交通与停车"
 },
 "การเชื่อมต่อการเดินทาง": {
  "en": "Travel connections",
  "zh": "出行衔接"
 },
 "ระยะทาง · เวลา": {
  "en": "Distance · time",
  "zh": "距离 · 时间"
 },
 "ร่วมงานกับเรา": {
  "en": "Join us",
  "zh": "加入我们"
 },
 "วัฒนธรรมองค์กรคล่องตัว ทันสมัย": {
  "en": "An agile, modern company culture",
  "zh": "灵活、现代的企业文化"
 },
 "สวัสดิการครบ": {
  "en": "Complete benefits",
  "zh": "福利完善"
 },
 "ดูแลสุขภาพ โบนัส และวันหยุด": {
  "en": "Health care, bonuses and holidays",
  "zh": "健康保障、奖金与假期"
 },
 "เติบโตไว": {
  "en": "Grow fast",
  "zh": "快速成长"
 },
 "เรียนรู้เทคโนโลยีใหม่ร่วมกับทีมผู้เชี่ยวชาญ": {
  "en": "Learn new technologies with a team of experts",
  "zh": "与专家团队一起学习新技术"
 },
 "ความมั่นคงขององค์กรเทคโนโลยีไทย": {
  "en": "The stability of a Thai technology company",
  "zh": "泰国科技企业的稳定性"
 },
 "หัวคอลัมน์": {
  "en": "Column heading",
  "zh": "列标题"
 },
 "โครงสร้างองค์กรคล่องตัว": {
  "en": "An agile organization structure",
  "zh": "灵活的组织结构"
 },
 "โครงสร้างการบริหารงานแบบ Small & Smart ที่คล่องตัว ผสานความเชี่ยวชาญเฉพาะด้านและการกำกับดูแลตามมาตรฐานสากล ISO/IEC 29110": {
  "en": "An agile Small & Smart management structure that combines specialist expertise with governance under the ISO/IEC 29110 international standard",
  "zh": "灵活的 Small & Smart 管理架构，结合专业能力与 ISO/IEC 29110 国际标准下的治理"
 },
 "นโยบายความเป็นส่วนตัว (PDPA)": {
  "en": "Privacy Policy (PDPA)",
  "zh": "隐私政策 (PDPA)"
 },
 "พ.ร.บ. 2562": {
  "en": "B.E. 2562 Act (2019)",
  "zh": "2562 佛历年法案（2019 年）"
 },
 "ปฏิบัติตามกฎหมาย PDPA ครบถ้วน": {
  "en": "Full compliance with the PDPA",
  "zh": "全面遵守 PDPA 法律"
 },
 "เข้ารหัสและควบคุมสิทธิ์การเข้าถึง": {
  "en": "Encryption and access control",
  "zh": "加密与访问权限控制"
 },
 "โปร่งใสและขอความยินยอมชัดเจน": {
  "en": "Transparent, with clear consent requests",
  "zh": "透明并明确征求同意"
 },
 "มีช่องทางติดต่อเจ้าหน้าที่คุ้มครองข้อมูล": {
  "en": "A channel to contact the data protection officer",
  "zh": "设有数据保护专员联系渠道"
 },
 "วิสัยทัศน์และพันธกิจ (IGENCO)": {
  "en": "Vision and Mission (IGENCO)",
  "zh": "愿景与使命 (IGENCO)"
 },
 "องค์กรขนาดกะทัดรัด คล่องตัวสูง": {
  "en": "A compact, highly agile organization",
  "zh": "精干且高度灵活的组织"
 },
 "ทีมผู้เชี่ยวชาญด้านเทคโนโลยีแท้จริง": {
  "en": "A team of genuine technology experts",
  "zh": "真正的技术专家团队"
 },
 "5 ค่านิยมหลักขับเคลื่อนองค์กร": {
  "en": "5 core values that drive the company",
  "zh": "驱动公司发展的 5 大核心价值观"
 },
 "สายงาน": {
  "en": "divisions",
  "zh": "业务线"
 },
 "ฝ่าย": {
  "en": "departments",
  "zh": "部门"
 },
 "ผู้บริหาร": {
  "en": "executive",
  "zh": "高管"
 },
 "สายงานที่": {
  "en": "Division",
  "zh": "业务线"
 },
 "บรรทัดฐานมืออาชีพ": {
  "en": "Professional standards",
  "zh": "专业标准"
 },
 "ทำงานตรงสาย พัฒนาทักษะจริง": {
  "en": "Work in your field and build real skills",
  "zh": "专业对口，提升真实技能"
 },
 "CAREERS · ร่วมงานกับเรา": {
  "en": "CAREERS · Join us",
  "zh": "CAREERS · 加入我们"
 },
 "ร่วมงานกับเรา (Careers) - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Careers - IGENCO Co., Ltd.",
  "zh": "加入我们 (Careers) - IGENCO 有限公司"
 },
 "ย้อนกลับไปค่านิยมและวัฒนธรรมองค์กร": {
  "en": "Back to core values and culture",
  "zh": "返回企业价值观与文化"
 },
 "อ่านนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA) ต่อไป": {
  "en": "Next: read the Personal Data Protection (PDPA) policy",
  "zh": "继续阅读个人数据保护 (PDPA) 政策"
 },
 "เกี่ยวกับเราทั้งหมด - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "All about us - IGENCO Co., Ltd.",
  "zh": "关于我们 - IGENCO 有限公司"
 },
 "รวมข้อมูลเกี่ยวกับบริษัท ไอเจนโก้ จำกัด ประวัติความเป็นมา นโยบาย ค่านิยม แผนผังการบริหาร สมัครงาน และนโยบายคุ้มครองข้อมูล": {
  "en": "Everything about IGENCO Co., Ltd.: history, policy, values, management structure, careers and data protection policy",
  "zh": "汇集 IGENCO 有限公司的资料：公司历史、政策、价值观、管理架构、招聘与数据保护政策"
 },
 "เกี่ยวกับเราทั้งหมด": {
  "en": "All about us",
  "zh": "关于我们"
 },
 "ทำความรู้จักประวัติความเป็นมา นโยบาย ค่านิยม โครงสร้างองค์กร การร่วมงานกับเรา และนโยบายคุ้มครองข้อมูลของบริษัท ไอเจนโก้ จำกัด": {
  "en": "Get to know the history, policy, values, structure, careers and data protection policy of IGENCO Co., Ltd.",
  "zh": "了解 IGENCO 有限公司的历史、政策、价值观、组织架构、招聘与数据保护政策"
 },
 "นโยบายการใช้คุกกี้ (Cookie Policy) - บริษัท ไอเจนโก้ จำกัด (IGENCO)": {
  "en": "Cookie Policy - IGENCO Co., Ltd.",
  "zh": "Cookie 政策 - IGENCO 有限公司"
 },
 "นโยบายการใช้คุกกี้ (Cookie Policy) บริษัท ไอเจนโก้ จำกัด รายละเอียดประเภทคุกกี้และการตั้งค่าการใช้งาน": {
  "en": "Cookie Policy of IGENCO Co., Ltd.: cookie types and how to manage your settings",
  "zh": "IGENCO 有限公司 Cookie 政策：Cookie 类型及设置方式"
 },
 "จดจำการตั้งค่าและภาษาที่เลือก": {
  "en": "Remembers your settings and chosen language",
  "zh": "记住您的设置和所选语言"
 },
 "รองรับการทำงานพื้นฐานและความปลอดภัย": {
  "en": "Supports basic functions and security",
  "zh": "支持基本功能与安全"
 },
 "วิเคราะห์ประสิทธิภาพเพื่อปรับปรุงเว็บ": {
  "en": "Analyzes performance to improve the website",
  "zh": "分析性能以改进网站"
 },
 "จัดการเปิด-ปิดคุกกี้ได้ผ่านเบราว์เซอร์": {
  "en": "Turn cookies on or off in your browser",
  "zh": "可通过浏览器开启或关闭 Cookie"
 },
 "COOKIE POLICY · นโยบายการใช้คุกกี้": {
  "en": "COOKIE POLICY",
  "zh": "COOKIE POLICY · Cookie 政策"
 },
 "ย้อนกลับไปนโยบายความเป็นส่วนตัว (PDPA)": {
  "en": "Back to the Privacy Policy (PDPA)",
  "zh": "返回隐私政策 (PDPA)"
 },
 "4. บริหารจัดการโครงการโดยการใช้ข้อมูลต่างๆ มาประกอบการทำ Strategic Plan, Action Plan และ Implementation Plan": {
  "en": "4. Manage projects by using data to support the Strategic Plan, Action Plan and Implementation Plan",
  "zh": "4. 利用各类数据管理项目，支持战略计划、行动计划与实施计划"
 },
 "สอบถามข้อมูลเพิ่มเติม: บริษัท ไอเจนโก้ จำกัด (IGENCO Co., Ltd.) | อีเมล: sales@igenco.co.th | โทร: 0-2523-3559, 063-5254850": {
  "en": "For more information: IGENCO Co., Ltd. | Email: sales@igenco.co.th | Tel: 0-2523-3559, 063-5254850",
  "zh": "如需更多信息：IGENCO 有限公司 | 邮箱：sales@igenco.co.th | 电话：0-2523-3559、063-5254850"
 },
 "ค่านิยมและวัฒนธรรมการทำงาน": {
  "en": "Core values and work culture",
  "zh": "价值观与工作文化"
 },
 "สำหรับผู้ดูแล": {
  "en": "For administrators",
  "zh": "管理员入口"
 }
}

const leadingMarker = /^(?:(?:[-—•]\s+)?\d+\s*[·.]\s*|[-—•]\s+)/

function lookup(run: string, language: 'en' | 'zh'): string | null {
  const text = run.trim()
  if (!text) return null
  const exact = staticTranslations[text]
  if (exact?.[language]) return exact[language]
  const marker = text.match(leadingMarker)
  if (marker) {
    const rest = staticTranslations[text.slice(marker[0].length).trim()]
    if (rest?.[language]) return marker[0] + rest[language]
  }
  return null
}

const thaiChar = /[฀-๿]/

// Translates a whole text, or each run of it (text is split on newlines and
// markdown asterisks) so markdown paragraphs from the page defaults still match.
export function staticText(source: string, language: 'th' | 'en' | 'zh'): string {
  if (language === 'th' || !thaiChar.test(source)) return source
  const whole = lookup(source, language)
  if (whole) return whole
  // Parts at even positions are text, odd positions are markdown delimiters (**, [, ](url), [[style|...| ]], newline).
  return source
    .split(/(\[\[(?:[^|\]]*\|)*|\]\]|\]\([^)\s]*\)|[\n*[\]])/)
    .map((part, index) => {
      if (index % 2) return part
      const hit = lookup(part, language)
      if (!hit) return part
      return (part.match(/^\s*/)?.[0] ?? '') + hit + (part.match(/\s*$/)?.[0] ?? '')
    })
    .join('')
}

// Deep version: translates every string inside plain objects and arrays.
export function staticDeep<T>(value: T, language: 'th' | 'en' | 'zh'): T {
  if (language === 'th') return value
  if (typeof value === 'string') return staticText(value, language) as T
  if (Array.isArray(value)) return value.map(entry => staticDeep(entry, language)) as T
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype &&
      !('render' in value) && !('setup' in value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, staticDeep(entry, language)])
    ) as T
  }
  return value
}
