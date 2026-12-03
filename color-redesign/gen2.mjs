import fs from 'fs';
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const P=[
 {id:'D',name:'D · เขียว + ฟ้าน้ำทะเล (เทค)',desc:'เขียวคู่กับสีฟ้าอมเขียว (teal) สีใกล้กันเลยกลมกลืน ดูทันสมัยแบบบริษัทเทคโนโลยี',
  light:{bg:'#F4F9F9',surface:'#FFFFFF',soft:'#E3F2F2',ink:'#0B2328',muted:'#4F6468',line:'#D7E6E6',brand:'#00C864',onBrand:'#062A1A',brandText:'#047A42',accent:'#0E7490',onAccent:'#FFFFFF',footer:'#0B2328',footerInk:'#E3F2F2',footerAccent:'#3DDC8E'},
  dark:{bg:'#071417',surface:'#0E1F23',soft:'#14292E',ink:'#E6F3F4',muted:'#93AAAE',line:'#1E363B',brand:'#2FD583',onBrand:'#062114',brandText:'#4BE09A',accent:'#4FC8E0',onAccent:'#071417',footer:'#040D0F',footerInk:'#E6F3F4',footerAccent:'#4BE09A'}},
 {id:'E',name:'E · เขียวป่าเข้ม (โทนเดียว พรีเมียม)',desc:'ใช้เขียวเข้มแบบป่าไม้เป็นหลัก เขียวสดเหลือแค่ปุ่ม ดูหรู สุขุม ไม่ฉูดฉาด',
  light:{bg:'#F6F7F3',surface:'#FFFFFF',soft:'#E8EEE6',ink:'#13261C',muted:'#56645B',line:'#DEE4DB',brand:'#00C864',onBrand:'#0B2A1C',brandText:'#0B6B3A',accent:'#14532D',onAccent:'#FFFFFF',footer:'#0F2A1D',footerInk:'#E8EEE6',footerAccent:'#7EE2AE'},
  dark:{bg:'#0B110D',surface:'#131C16',soft:'#1A251E',ink:'#EAF0EA',muted:'#9AA79E',line:'#25322A',brand:'#2FD583',onBrand:'#062114',brandText:'#4BE09A',accent:'#A7E8C4',onAccent:'#0B110D',footer:'#070B09',footerInk:'#EAF0EA',footerAccent:'#7EE2AE'}},
 {id:'F',name:'F · เขียว + ส้มปะการัง',desc:'เขียวเป็นหลัก ใช้ส้มปะการังกับตัวเลขและป้ายเด่น สดใส มีพลัง ดึงสายตา',
  light:{bg:'#F8F8F6',surface:'#FFFFFF',soft:'#F1F0EC',ink:'#18211D',muted:'#5D6661',line:'#E4E4DF',brand:'#00C864',onBrand:'#0B2A1C',brandText:'#047A42',accent:'#C2410C',onAccent:'#FFFFFF',footer:'#18211D',footerInk:'#F1F0EC',footerAccent:'#FF8A5B'},
  dark:{bg:'#0D110F',surface:'#161C19',soft:'#1E2521',ink:'#EEF1EF',muted:'#9EA7A2',line:'#28302C',brand:'#2FD583',onBrand:'#062114',brandText:'#4BE09A',accent:'#FF8A5B',onAccent:'#1A0A03',footer:'#090C0B',footerInk:'#EEF1EF',footerAccent:'#FF8A5B'}},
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
let html=`<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>IGENCO พาเลตต์สี D E F</title>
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
</style></head><body><h1>IGENCO · ตัวอย่างพาเลตต์สี ชุดที่ 2 (D, E, F)</h1><p class="sub">ทุกแบบคงสีเขียวแบรนด์ #00C864 ไว้ ตัวเลขด้านล่างคือความต่างสี (ต้อง 4.5:1 ขึ้นไปถึงจะอ่านง่ายตามมาตรฐาน WCAG)</p>`;
for(const p of P){const sw=[...new Set(Object.values(p.light).concat(Object.values(p.dark)))].slice(0,14);
html+=`<div class="row"><h3>${p.name}</h3><p class="d">${p.desc}</p><div class="pair">`;
for(const m of ['light','dark']){const t=p[m];html+=`<div>${mock(t,m==='light'?'โหมดสว่าง':'โหมดมืด')}<div class="cks">${checks(t).map(([n,a,b])=>`<div>${n}: ${badge(cr(a,b))}</div>`).join('')}</div></div>`}
html+=`</div></div>`;}
html+=`</body></html>`;fs.writeFileSync('palette-options-2.html',html);
for(const p of P)for(const m of ['light','dark'])console.log(p.id,m,checks(p[m]).map(([n,a,b])=>cr(a,b).toFixed(1)).join(' '));
