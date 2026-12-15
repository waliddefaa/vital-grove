'use strict';

// All chart groups retain the units typed on the meter.
function groups(rows){
 const lists=[];
 for(const unit of ['mmHg',...units]){
 const rowsHere=rows.filter(r=>unit==='mmHg'?r.type==='bp':r.type==='gl'&&r.unit===unit);
 if(!rowsHere.length)continue;
 const keys=unit==='mmHg'?['sys','dia']:['gl'];
 const data=keys.map(k=>rowsHere.map(r=>r[k]));
 lists.push({unit,keys,data,rows:rowsHere});
 }
 return lists;
}
const mean=(xs,factor=10)=>Math.round(xs.reduce((a,b)=>a+b,0)*factor/xs.length)/factor;
const isolated=(s,l)=>l==='ar'?'\u2066'+s+'\u2069':s;
function rangeOf(xs,l){let lo=xs[0],hi=lo;for(const v of xs){lo=Math.min(lo,v);hi=Math.max(hi,v)}return fmt(lo,l)+'–'+fmt(hi,l)}
function stats(g,l){
 let a=isolated(g.data.map(xs=>fmt(mean(xs,g.unit==='g/L'?100:10),l)).join('/')+' '+g.unit,l),b=isolated(g.data.map(xs=>rangeOf(xs,l)).join('  /  '),l);
 const pulse=g.rows.map(r=>r.pulse).filter(Boolean);
 if(pulse.length)a+='   ·   '+t('pulse',l)+' '+isolated(fmt(mean(pulse),l)+' bpm',l);
 return [t('mean',l)+'   '+a,t('range',l)+'   '+b];
}
const font=(size,bold=false)=>(bold?'bold ':'')+size+'px Arial, Tahoma, sans-serif';
function pen(c,str,x,y,size=14,color='#172f4d',bold=false,align='left',rtl=false,width=1000){
 c.direction=rtl?'rtl':'ltr';c.font=font(size,bold);c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(String(str),x,y,width)
}
function stroke(c,x,y,end,ey,col='#dce4ee',w=1){
 c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.moveTo(x,y);c.lineTo(end,ey);c.stroke()
}
function chart(c,g,l,x,y,w,h,dark=false){
 const n=g.rows.length,colors=g.keys.length===2?(dark?['#ff8d9e','#ffbb70']:['#d83659','#a95813']):[dark?'#82b8ff':'#1768ca'];
 const muted=dark?'#bac9df':'#536682',grid=dark?'#34485e':'#dae4ee';
 const times=g.rows.map(r=>Date.parse(r.date+'T'+r.time+'Z'));
 let min=Infinity,max=-Infinity;
 for(const xs of g.data)for(const v of xs){min=Math.min(min,v);max=Math.max(max,v)}
 const x0=x+47,x1=x+w-7,top=y+9,base=y+h-23;
 const pos=i=>times[0]===times[n-1]?(n===1?(x0+x1)/2:x0+(x1-x0)*i/(n-1)):x0+(x1-x0)*(times[i]-times[0])/(times[n-1]-times[0]);
 const at=v=>min===max?(base+top)/2:base-(v-min)/(max-min)*(base-top);
 for(const v of new Set([min,max])){const yy=at(v);stroke(c,x0,yy,x1,yy,grid);pen(c,fmt(v,l),x0-7,yy,12,muted,false,'right',false,38)}
 const dateAt=i=>g.rows[0].date===g.rows[n-1].date?g.rows[i].time:dmy(g.rows[i].date);
 if(n===1)pen(c,dmy(g.rows[0].date),(x0+x1)/2,base+16,12,muted,false,'center');
 else{pen(c,dateAt(0),x0,base+16,12,muted);pen(c,dateAt(n-1),x1,base+16,12,muted,false,'right')}
 g.data.forEach((xs,j)=>{
 c.lineWidth=2.1;c.strokeStyle=c.fillStyle=colors[j];c.lineJoin='round';c.beginPath();
 xs.forEach((v,i)=>i?c.lineTo(pos(i),at(v)):c.moveTo(pos(i),at(v)));c.stroke();
 if(n<60)xs.forEach((v,i)=>{c.beginPath();c.arc(pos(i),at(v),n<20?3.3:2,0,Math.PI*2);c.fill()})
 });
}
function graphBox(g,i){
 const [a,b]=stats(g,prefs.lang);
 return `<section class="box"><h3>${t(g.rows[0].type)} · <bdi>${g.unit}</bdi></h3><p>${a}</p><small>${b}</small>${g.keys.length===2?'<div class="key">'+legend(prefs.lang)+'</div>':''}<canvas id="graph${i}" aria-label="${t('trend')}"></canvas></section>`
}
function legend(l){return '<span>'+t('sys',l)+'</span><span>'+t('dia',l)+'</span>'}
function drawGraphs(){
 document.querySelectorAll('.graphs canvas').forEach((cv,i)=>{
 const w=cv.clientWidth||320;cv.width=Math.round(w*2);cv.height=280;const c=cv.getContext('2d');c.scale(2,2);
 chart(c,historyGroups[i],prefs.lang,0,6,w,130,document.documentElement.classList.contains('dark'))
 })
}
const PW=794,PH=1123;
function wrap(c,text,width){
 let lines=[];c.font=font(14);
 for(const p of text.split(/\n/)){
 let line='';
 for(const word of p.trim().split(/\s+/)){
 const next=(line?line+' ':'')+word;
 if(c.measureText(next).width<=width){line=next;continue}
 if(line)lines.push(line);line='';
 for(const ch of word){if(c.measureText(line+ch).width>width){lines.push(line);line=''}line+=ch}
 }
 if(line)lines.push(line);
 }
 return lines
}
// Page layout is shared between the on-screen proof and the exported PDF.
function makePages(rows,opt){
 const l=opt.lang,rtl=l==='ar',T=k=>t(k,l),pages=[],blue='#1466c8',navy='#152f4c',slate='#516581',red='#c52c53';
 const measure=document.createElement('canvas').getContext('2d');
 const X=x=>rtl?PW-x:x,align=rtl?'right':'left',end=rtl?'left':'right';
 const label=(c,text,x,y,size=14,color=navy,bold=false,width=700)=>pen(c,text,X(x),y,size,color,bold,align,rtl,width);
 const fill=(c,x,y,w,h,color,r=0)=>{c.fillStyle=color;c.beginPath();if(c.roundRect)c.roundRect(rtl?PW-x-w:x,y,w,h,r);else c.rect(rtl?PW-x-w:x,y,w,h);c.fill()};
 let page,y;
 const fresh=()=>{
 page=[];pages.push(page);const index=pages.length;
 page.push(c=>{
 fill(c,0,0,PW,9,'#175b9e');
 label(c,T('file'),43,54,28,navy,true,490);
 pen(c,'Vital Grove',X(751),54,20,blue,true,end);
 label(c,opt.name||T('recorded'),43,91,16,slate,true,360);
 pen(c,dmy(opt.from)+'   –   '+dmy(opt.to),X(751),91,16,slate,false,end);
 stroke(c,43,112,751,112);
 stroke(c,43,1064,751,1064);
 label(c,T('created')+'  '+dmy(opt.created),43,1085,13,slate);
 pen(c,T('page')+'  '+isolated(index+' / '+pages.length,l),X(751),1085,13,slate,false,end,rtl)
 });
 y=134;
 };
 fresh();
 const gs=groups(rows);
 for(const g of gs){
 if(y+204>1048)fresh();
 const sy=y,[a,b]=stats(g,l);
 page.push(c=>{
 fill(c,43,sy,708,193,'#f2f6fb',14);
 label(c,T(g.rows[0].type)+'  ·  '+g.unit,60,sy+24,19,navy,true,434);
 pen(c,T('readings')+'   '+g.rows.length,X(734),sy+24,14,slate,true,end,rtl,240);
 label(c,a,60,sy+51,15,navy,true,406);
 pen(c,b,X(734),sy+51,14,slate,false,end,rtl,258);
 if(g.keys.length===2){
 label(c,'●  '+T('sys'),60,sy+74,13,red,true,190);label(c,'●  '+T('dia'),241,sy+74,13,'#a95813',true,155);
 }
 chart(c,g,l,59,sy+87,675,97)
 });
 y+=207;
 }
 const heading=()=>{
 const top=y;
 page.push(c=>{
 label(c,T('chron')+'   ·   '+rows.length,43,top+10,19,navy,true);
 fill(c,43,top+32,708,35,'#203e5d',6);
 [T('date')+' / '+T('time'),T('bp'),T('pulse'),T('gl'),T('details')].forEach((v,i)=>label(c,v,[54,167,305,383,506][i],top+50,13,'white',true,[104,130,68,116,221][i]))
 });y+=67;
 };
 if(y+155>1048)fresh();
 heading();
 for(const [index,r] of rows.entries()){
 const info=parts(r,l,opt.full).join('   ·   ')||'—';
 let lines=wrap(measure,info,232);if(!lines.length)lines=['—'];
 while(lines.length){
 if(y+56>1048){fresh();heading()}
 const fits=Math.floor((1048-y-18)/19);
 if(lines.length>fits&&lines.length<=40){fresh();heading()}
 const part=lines.splice(0,Math.max(1,Math.floor((1048-y-18)/19))),h=Math.max(55,18+19*part.length),ty=y;
 page.push(c=>{
 if(index%2)fill(c,43,ty,708,h,'#f4f7fb');
 const latin=(v,x,yy,size=15,bold=false,colour=navy,max=102)=>pen(c,v,X(x),ty+yy,size,colour,bold,align,false,max);
 latin(dmy(r.date),54,18,14,true);latin(r.time,54,38,13,false,slate);
 latin(r.type==='bp'?val(r,l):'—',167,18,16,true,r.type==='bp'?red:slate);
 if(r.type==='bp')latin('mmHg',167,38,12,false,slate);
 latin(r.pulse||'—',305,18,15,!!r.pulse);
 if(r.pulse)latin('bpm',305,38,12,false,slate);
 latin(r.type==='gl'?val(r,l):'—',383,18,16,true,r.type==='gl'?blue:slate);
 if(r.type==='gl')latin(r.unit,383,38,12,false,slate);
 part.forEach((s,j)=>pen(c,s,X(506),ty+18+j*19,14,navy,false,align,/^[^A-Za-zÀ-ž\u0600-\u06ff]*[\u0600-\u06ff]/.test(s),232));
 stroke(c,43,ty+h,751,ty+h);
 });
 y+=h;
 }
 }
 return pages;
}
function renderPage(cv,page,scale=1.55){
 cv.width=Math.floor(PW*scale);cv.height=Math.floor(PH*scale);const c=cv.getContext('2d');
 c.fillStyle='white';c.fillRect(0,0,cv.width,cv.height);c.scale(cv.width/PW,cv.height/PH);
 page.forEach(draw=>draw(c));
}
// Encode one high-resolution page at a time to bound memory on phones.
// The browser shapes Arabic text, including user-entered notes in mixed scripts.
async function pdfBytes(pages,cancelled=()=>false){
 const chunks=[],offsets=[0],enc=new TextEncoder();let pos=0;
 function put(part){const buf=typeof part==='string'?enc.encode(part):part;chunks.push(buf);pos+=buf.byteLength}
 function obj(id,s){offsets[id]=pos;put(id+' 0 obj\n'+s+'\nendobj\n')}
 put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');
 const cv=document.createElement('canvas');
 for(const [i,page] of pages.entries()){
 if(cancelled())throw new Error('Preview closed');
 const id=3+i*3;
 renderPage(cv,page,2.5);
 const image=await new Promise((resolve,reject)=>cv.toBlob(b=>b?resolve(b):reject(Error('canvas')),'image/jpeg',.95));
 obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /P '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>');
 const ops='q 595.28 0 0 841.89 0 0 cm /P Do Q';
 obj(id+1,'<< /Length '+ops.length+' >>\nstream\n'+ops+'\nendstream');
 offsets[id+2]=pos;put((id+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+cv.width+' /Height '+cv.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.size+' >>\nstream\n');
 put(new Uint8Array(await image.arrayBuffer()));put('\nendstream\nendobj\n');
 }
 cv.width=cv.height=1;
 const xref=pos;
 put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}
