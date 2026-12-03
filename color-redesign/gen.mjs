import fs from 'fs';
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const P=[
 {id:'old',name:'แบบปัจจุบัน',desc:'เขียวนีออนทุกจุด ไม่มีสีรอง',
  light:{bg:'#F6F9F7',surface:'#FFFFFF',soft:'#E6F8EE',ink:'#022C22',muted:'#64748B',line:'#DCE7E1',brand:'#00C864',onBrand:'#022C22',brandText:'#00C864',accent:'#00C864',onAccent:'#022C22',footer:'#022C22',footerInk:'#F4FBF7',footerAccent:'#00FF88'},
  dark:{bg:'#020806',surface:'#06180F',soft:'#0A1A12',ink:'#F4FBF7',muted:'#94A3B8',line:'#0F3324',brand:'#00FF88',onBrand:'#022C22',brandText:'#00FF88',accent:'#00FF88',onAccent:'#022C22',footer:'#03150e',footerInk:'#F4FBF7',footerAccent:'#00FF88'}},
 {id:'A',name:'A · เขียวสงบ + เทากลาง',desc:'เขียวเดิมใช้แค่ปุ่มหลัก ที่เหลือเป็นเทา ดูสะอาด เรียบ',
  light:{bg:'#F7F8F7',surface:'#FFFFFF',soft:'#EEF2EF',ink:'#14201B',muted:'#5B6660',line:'#E1E6E3',brand:'#00C864',onBrand:'#0B2A1C',brandText:'#047A42',accent:'#14201B',onAccent:'#FFFFFF',footer:'#14201B',footerInk:'#EEF2EF',footerAccent:'#3DDC8E'},
  dark:{bg:'#0C100E',surface:'#151B18',soft:'#1C2420',ink:'#ECF1EE',muted:'#9AA6A0',line:'#26302B',brand:'#2FD583',onBrand:'#062114',brandText:'#4BE09A',accent:'#ECF1EE',onAccent:'#0C100E',footer:'#080B0A',footerInk:'#ECF1EE',footerAccent:'#4BE09A'}},
 {id:'B',name:'B · เขียว + น้ำเงินกรมท่า (แนะนำ)',desc:'เขียว = ปุ่ม/จุดเด่น, น้ำเงินกรมท่า = หัวข้อ ลิงก์ ฟุตเตอร์ ดูน่าเชื่อถือแบบบริษัทซอฟต์แวร์',
  light:{bg:'#F5F8FA',surface:'#FFFFFF',soft:'#EAF1F6',ink:'#0F1E33',muted:'#52617A',line:'#DDE5ED',brand:'#00C864',onBrand:'#062A1A',brandText:'#047A42',accent:'#1D4ED8',onAccent:'#FFFFFF',footer:'#0F1E33',footerInk:'#EAF1F6',footerAccent:'#3DDC8E'},
  dark:{bg:'#0A1220',surface:'#111C2E',soft:'#17253B',ink:'#E8EEF6',muted:'#9AA9BF',line:'#22324A',brand:'#2FD583',onBrand:'#062114',brandText:'#4BE09A',accent:'#7BA3F5',onAccent:'#0A1220',footer:'#070D18',footerInk:'#E8EEF6',footerAccent:'#4BE09A'}},
 {id:'C',name:'C · เขียว + ทองอุ่น',desc:'เขียวเป็นหลัก เพิ่มสีทองสำหรับตัวเลข/ป้ายเด่น พื้นครีมอุ่น ดูเป็นมิตร',
  light:{bg:'#FAF8F3',surface:'#FFFFFF',soft:'#F2EEE4',ink:'#1C2419',muted:'#62685C',line:'#E7E2D6',brand:'#00C864',onBrand:'#0B2A1C',brandText:'#047A42',accent:'#9A5B00',onAccent:'#FFFFFF',footer:'#1A2E22',footerInk:'#F2EEE4',footerAccent:'#F2B544'},
  dark:{bg:'#0E120F',surface:'#171D18',soft:'#1F2620',ink:'#F1EFE8',muted:'#A5A89C',line:'#2A322B',brand:'#2FD583',onBrand:'#062114',brandText:'#4BE09A',accent:'#F2B544',onAccent:'#1C1606',footer:'#090C0A',footerInk:'#F1EFE8',footerAccent:'#F2B544'}},
];
const checks=t=>[['ตัวหนังสือหลัก',t.ink,t.bg],['ตัวหนังสือรอง',t.muted,t.surface],['ข้อความสีเขียว',t.brandText,t.surface],['ตัวหนังสือบนปุ่มเขียว',t.onBrand,t.brand],['สีรองบนพื้น',t.accent,t.surface],['ฟุตเตอร์',t.footerInk,t.footer]];
const badge=r=>`<span class="ck ${r>=4.5?'ok':r>=3?'mid':'bad'}">${r.toFixed(1)}:1 ${r>=4.5?'ผ่าน':r>=3?'พอใช้ (ตัวใหญ่)':'ไม่ผ่าน'}</span>`;
const mock=(t,mode)=>`<div class="mock" style="--bg:${t.bg};--surface:${t.surface};--soft:${t.soft};--ink:${t.ink};--muted:${t.muted};--line:${t.line};--brand:${t.brand};--onBrand:${t.onBrand};--brandText:${t.brandText};--accent:${t.accent};--onAccent:${t.onAccent};--footer:${t.footer};--footerInk:${t.footerInk};--footerAccent:${t.footerAccent}">
<div class="mode">${mode}</div>
<div class="nav"><b class="logo"><i></i>IGENCO</b><span class="on">หน้าแรก</span><span>ผลิตภัณฑ์</span><span>ข่าวสาร</span><span>ติดต่อเรา</span></div>
<div class="hero"><div class="eyebrow">PRODUCTS & SOLUTIONS</div><h2>ผลิตภัณฑ์และ<span>โซลูชัน</span>ของเรา</h2><p>ซอฟต์แวร์องค์กรที่ได้มาตรฐาน ISO/IEC 29110 ใช้งานจริงกว่า 99 หน่วยงาน</p><div class="btns"><a class="b1">ดูผลิตภัณฑ์</a><a class="b2">ติดต่อฝ่ายขาย</a></div></div>
<div class="cards">${['i-SmartSoft','iPOS','i-FINSOFT'].map((n,i)=>`<div class="card"><div class="tag">${['Enterprise','Retail','ERP'][i]}</div><h4>${n}</h4><p>ระบบบริหารงานสำนักงานอิเล็กทรอนิกส์</p><a>รายละเอียด →</a></div>`).join('')}</div>
<div class="stats"><div><b>14+</b><small>ปีประสบการณ์</small></div><div><b>99+</b><small>หน่วยงาน</small></div><div><b>ISO</b><small>29110</small></div></div>
<div class="foot"><b>IGENCO<span>//TECH</span></b><small>89/35 อาคารรัฐศิระ กรุงเทพฯ</small><a>sales@igenco.co.th</a></div>
</div>`;
let html=`<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>IGENCO พาเลตต์สี 3 แบบ</title>
<link href="https://fonts.googleapis.com/css2?family=Anuphan:wght@400;600;700&family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
<style>body{margin:0;font-family:Inter,Anuphan,sans-serif;background:#ECEEF0;color:#1a1a1a;padding:28px}h1{margin:0 0 4px;font-size:26px}.sub{margin:0 0 24px;color:#555}
.row{background:#fff;border-radius:18px;padding:20px;margin-bottom:22px}.row h3{margin:0;font-size:20px}.row .d{margin:4px 0 14px;color:#555}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}.sw{display:flex;gap:6px;margin:0 0 12px;flex-wrap:wrap}.sw span{width:34px;height:34px;border-radius:8px;border:1px solid #0002}
.cks{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 14px;font-size:12px;margin-top:10px}.ck{font-weight:600;padding:1px 6px;border-radius:6px}.ok{background:#DCFCE7;color:#14532D}.mid{background:#FEF3C7;color:#78350F}.bad{background:#FEE2E2;color:#7F1D1D}
.mock{background:var(--bg);color:var(--ink);border-radius:14px;overflow:hidden;border:1px solid #0001;font-size:13px}.mode{font-size:11px;padding:4px 12px;background:#0003;color:#fff;display:inline-block;border-bottom-right-radius:8px}
.nav{display:flex;gap:14px;align-items:center;padding:10px 16px;background:var(--surface);border-bottom:1px solid var(--line)}.nav span{color:var(--muted)}.nav .on{color:var(--ink);font-weight:600;box-shadow:inset 0 -2px var(--brand)}.logo{display:flex;align-items:center;gap:6px;margin-right:auto;color:var(--ink)}.logo i{width:16px;height:16px;border-radius:4px;background:var(--brand)}
.hero{padding:18px 16px}.eyebrow{display:inline-block;font-size:10px;letter-spacing:.12em;font-weight:700;color:var(--brandText);background:var(--soft);padding:3px 8px;border-radius:99px}.hero h2{margin:8px 0 4px;font-size:24px;line-height:1.15}.hero h2 span{color:var(--brandText)}.hero p{margin:0;color:var(--muted)}
.btns{display:flex;gap:8px;margin-top:12px}.btns a{padding:8px 14px;border-radius:99px;font-weight:700}.b1{background:var(--brand);color:var(--onBrand)}.b2{border:1.5px solid var(--accent);color:var(--accent)}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 16px}.card{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px}.tag{font-size:10px;font-weight:700;color:var(--accent)}.card h4{margin:4px 0 2px}.card p{margin:0 0 6px;color:var(--muted);font-size:11px}.card a{color:var(--brandText);font-weight:600;font-size:12px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px 16px}.stats div{background:var(--soft);border-radius:12px;padding:8px 10px}.stats b{display:block;font-size:20px;color:var(--accent)}.stats small{color:var(--muted)}
.foot{background:var(--footer);color:var(--footerInk);padding:12px 16px;display:flex;gap:14px;align-items:baseline}.foot span{color:var(--footerAccent)}.foot small{opacity:.75}.foot a{color:var(--footerAccent);margin-left:auto}
</style></head><body><h1>IGENCO · ตัวอย่างพาเลตต์สี</h1><p class="sub">ทุกแบบคงสีเขียวแบรนด์ #00C864 ไว้ ตัวเลขด้านล่างคือความต่างสี (ต้อง 4.5:1 ขึ้นไปถึงจะอ่านง่ายตามมาตรฐาน WCAG)</p>`;
for(const p of P){const sw=[...new Set(Object.values(p.light).concat(Object.values(p.dark)))].slice(0,14);
html+=`<div class="row"><h3>${p.name}</h3><p class="d">${p.desc}</p><div class="pair">`;
for(const m of ['light','dark']){const t=p[m];html+=`<div>${mock(t,m==='light'?'โหมดสว่าง':'โหมดมืด')}<div class="cks">${checks(t).map(([n,a,b])=>`<div>${n}: ${badge(cr(a,b))}</div>`).join('')}</div></div>`}
html+=`</div></div>`;}
html+=`</body></html>`;fs.writeFileSync('palette-options.html',html);
for(const p of P)for(const m of ['light','dark'])console.log(p.id,m,checks(p[m]).map(([n,a,b])=>cr(a,b).toFixed(1)).join(' '));
