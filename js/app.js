'use strict';

let tab='today',limit=40,undoRow,historyGroups=[],pages=[],pageNum=0,reportName='',reportLang='',includeNotes=true,pdfFile,renderVersion=0;
const rangeState=days=>({type:'all',days,from:offset(nowDay(),-29),to:nowDay()});
const filters={history:rangeState('all'),reports:rangeState('month')};
const dateRanges={week:7,month:30,quarter:90};
const darkMatch=matchMedia('(prefers-color-scheme: dark)');
function applyAppearance(){
 const doc=document.documentElement;
 doc.lang=prefs.lang;doc.dir=prefs.lang==='ar'?'rtl':'ltr';
 doc.classList.toggle('dark',prefs.theme==='dark'||prefs.theme==='auto'&&darkMatch.matches);
 doc.classList.toggle('simple',!!prefs.simple);
 doc.classList.toggle('big',prefs.simple?prefs.simpleLarge:prefs.big);
 doc.classList.toggle('calm',prefs.calm);
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(doc).getPropertyValue('--bg').trim();
}
function render(animate=true){
 renderVersion++;applyAppearance();header();
 main.innerHTML=`<div class="${animate?'view':''}">${!available?'<p class="warning">'+t('storageError')+'</p>':''}${tab==='today'?today():browse()}</div><footer>${icon('lock',15)}${t('device')}</footer>`;
 if(tab==='history')drawGraphs();
 if(tab==='reports')preview();
}
function navigate(k){
 if(!links.includes(k))return;
 $('#toast').classList.remove('show');
 if(tab==='history'&&k==='reports')filters.reports={...filters.history};
 if(sheet.open)closeSheet();
 tab=k;limit=40;
 if(k==='reports'){reportName=prefs.name;reportLang=quickLang();includeNotes=prefs.reportNotes}
 render();window.scrollTo(0,0)
}
function selected(options=filters[tab]){
 const {type,days,from,to}=options;
 let rows=entries.filter(r=>type==='all'||type===r.type);
 const end=days==='custom'?to:nowDay(),start=days==='custom'?from:days==='all'?rows.at(-1)?.date||end:offset(end,1-dateRanges[days]);
 const error=!validDate(start)||!validDate(end)||start>end;
 rows=error?[]:rows.filter(r=>r.date>=start&&r.date<=end);
 return {rows,start,end,error}
}
function controls(error){
 const f=filters[tab];
 return `<section class="box filters">
 <div><h3>${t('period')}</h3>${choose('period',['week','month','quarter','all','custom'],f.days)}</div>
 <div><h3>${t('readings')}</h3>${choose('type',['all','bp','gl'],f.type,[t(tab==='reports'?'both':'all'),t('bp'),t('gl')])}</div>
 ${f.days==='custom'?pair(field('from',f.from,'date')+field('to',f.to,'date')):''}
 ${error?'<p class="warning">'+t('dateError')+'</p>':''}</section>`
}
function shareable(){
 try{return typeof navigator.canShare==='function'&&typeof navigator.share==='function'&&typeof File==='function'&&navigator.canShare({files:[new File(['%PDF-1.4'],'report.pdf',{type:'application/pdf'})]})}
 catch{return false}
}
function browse(){
 const {rows,error}=selected(),filterUI=controls(error);
 const head='<div class="pageTitle between"><h1>'+t(tab==='reports'?'file':'history')+'</h1>'+(tab==='history'?btn('tab:reports',icon('reports',18)+t('reports'),'soft'):'')+'</div>';
 if(tab==='reports'){
 return head+`<div class="reportGrid"><div class="box stack">${filterUI}
 <div><h3>${t('pdfLang')}</h3>${choose('report',langs,reportLang,nativeNames)}</div>
 ${field('name',reportName,'text','maxlength="65" dir="auto"',t('name')+' · '+t('optional'))}
 <div>${toggle('includeNotes',includeNotes,t('privateNotes'))}${includeNotes?'<small>'+t('original')+'</small>':''}</div>
 <div class="line">${btn('pdf',icon('file')+t('pdfButton'),'primary grow',!rows.length?'disabled':'')}${shareable()?btn('share',icon('share')+t('share'),'soft',!rows.length?'disabled':''):''}</div>
 ${prefs.simple&&filters.reports.days!=='custom'?btn('useOptions',icon('check',18)+t('useOptions'),'soft full'):''}
 </div><div class="box" id="paper"></div></div>`;
 }
 historyGroups=groups([...rows].reverse());
 let content='',date='';
 for(const r of rows.slice(0,limit)){
 if(r.date!==date){if(date)content+='</div></section>';date=r.date;content+='<section class="group"><h3>'+longDay(r.date)+'</h3><div class="panel">'}
 content+=row(r,true);
 }
 return head+filterUI+'<div class="graphs">'+historyGroups.map(graphBox).join('')+'</div>'+(content?content+'</div></section>':'<div class="group panel">'+empty()+'</div>')+(limit<rows.length?btn('more',t('load'),'soft full'):'')
}
function preview(){
 pdfFile=null;const {rows,start,end}=selected();pageNum=0;
 pages=rows.length?makePages([...rows].reverse(),{name:reportName.trim(),lang:reportLang,full:includeNotes,created:nowDay(),from:start,to:end}):[];
 $('#paper').innerHTML=`<div class="between"><h3>${t('preview')}</h3>${pages.length?round('expand'):''}</div>`+(pages.length?btn('expand','<canvas id="proof"></canvas>','paperButton','aria-label="'+t('expand')+'"')+'<div class="pager"></div>':empty());
 showPage();
}
function showPage(){
 if(!pages.length)return;
 for(const cv of document.querySelectorAll('#proof,#largeProof'))renderPage(cv,pages[pageNum],cv.id==='proof'?1.35:2);
 document.querySelectorAll('.pager').forEach(el=>el.innerHTML=round('prev')+'<bdi>'+(pageNum+1)+' / '+pages.length+'</bdi>'+round('next'));
 document.querySelectorAll('.pager [data-a=prev]').forEach(el=>el.disabled=pageNum===0);
 document.querySelectorAll('.pager [data-a=next]').forEach(el=>el.disabled=pageNum>=pages.length-1);
 if(sheet.open)sheet.scrollTop=0
}
let creating=false;
async function outputPdf(share){
 if(creating||!pages.length)return;creating=true;
 const version=renderVersion,proof=pages;
 const name='Vital-Grove-'+selected().end+'-'+reportLang+'.pdf';
 try{
 if(!pdfFile){toast(t('preparing'));const file=await pdfBytes(proof);
 if(version!==renderVersion||proof!==pages)return;
 pdfFile=new File([file],name,{type:'application/pdf'})}
 $('#toast').classList.remove('show');
 if(share&&shareable()){
 try{await navigator.share({files:[pdfFile],title:t('file')});return}
 catch(e){if(e.name==='AbortError')return;
 dialog(t('ready'),'<div class="stack">'+btn('shareAgain',icon('share')+t('share'),'primary')+btn('downloadSaved',icon('file')+t('pdfButton'),'soft')+'</div>');return}
 }
 download(pdfFile,name);toast(t('ready')+' · '+t('sharedHint'))
 }catch(e){toast(t('pdfFailed'))}finally{creating=false}
}
function languageDialog(){
 dialog(t('language'),'<div class="stack">'+langs.map((l,i)=>btn('language:'+l,nativeNames[i]+(prefs.lang===l?icon('check'):''),prefs.lang===l?'primary':'soft')).join('')+'</div>')
}
function settings(){
 dialog(t('settings'),`<form id="settings" class="stack">
 <div class="modeBlock">${toggle('simple',prefs.simple)}<p>${t('simpleHint')}</p></div>
 <label>${t('language')}<select name="lang">${langs.map((l,i)=>'<option value="'+l+'" '+(prefs.lang===l?'selected':'')+'>'+nativeNames[i]+'</option>').join('')}</select></label>
 ${field('nickname',prefs.nickname,'text','maxlength="24" dir="auto"',t('nickname')+' · '+t('optional'))}
 ${field('name',prefs.name,'text','maxlength="65" dir="auto"',t('name')+' · '+t('optional'))}
 <div>${dropdown('unit',units,prefs.unit,t('defaultUnit'),true)}<small>${t('unitHint')}</small></div>
 ${dropdown('theme',['auto','light','dark'],prefs.theme,t('appearance'))}
 ${toggle('big',prefs.simple?prefs.simpleLarge:prefs.big)}${toggle('calm',prefs.calm)}
 ${quickOptions()}
 ${btn('backup',icon('lock',18)+t('backup')+icon('next',17),'soft full')}
 <div class="sticky"><button type="submit" class="primary full">${t('saveChanges')}</button></div></form>`)
 const f=$('#settings').elements;
 const scale={true:prefs.simpleLarge,false:prefs.big};
 f.simple.addEventListener('change',()=>{scale[!f.simple.checked]=f.big.checked;f.big.checked=scale[f.simple.checked]});
}
async function backups(){
 let copies=[];
 if(db)try{copies=(await waitFor(db.transaction('copies').objectStore('copies').getAll())).reverse()}catch{warnBackup=true}
 dialog(t('backup'),`<div class="stack"><p>${t('storageHint')}</p>
 ${btn('export',icon('file')+t('export'),'primary',!entries.length?'disabled':'')}
 ${btn('import',t('import'),'soft')}<input type="file" accept="application/json,.json" id="loadFile" hidden style="display:none">
 <h3>${t('copies')}</h3><p>${t(warnBackup?'backupWarning':'copyHint')}</p>
 ${copies.map((c,i)=>'<div class="between"><span>'+longDay(dateKey(new Date(c.when)),prefs.lang,true)+' · '+c.rows.length+'</span>'+btn('restore:'+i,t('restore'),'soft')+'</div>').join('')}</div>`);
 sheet._copies=copies;
}
function alertItem(a){
 return `<section class="alertItem" data-id="${a.id}"><div class="line"><div class="grow">${toggle('on',a.on,t(a.type))}</div>${round('removeAlert','remove',t('remove'))}</div>
 ${pair(field('time',a.time,'time','required')+dropdown('repeat',['daily','weekdays','weekends'],a.repeat))}
 <input type="hidden" name="type" value="${a.type}"></section>`
}
function reminders(){
 dialog(t('alerts'),`<form id="reminders" class="stack"><div id="items" class="stack">${prefs.alerts.map(alertItem).join('')}</div>
 <h3>${t('newAlert')}</h3><div class="pair">${types.map(k=>btn('newAlert:'+k,icon('plus',18)+t(k),'soft')).join('')}</div>
 <p>${t('remHint')}</p>${toggle('hide',prefs.hide)}
 ${btn('calendar',icon('date')+t('calendar'),'soft full')}
 <div class="sticky"><button type="submit" class="primary full">${t('saveChanges')}</button></div></form>`)
}
async function saveAlerts(exportCal=false){
 const form=$('#reminders');if(!form.reportValidity())return;
 const alerts=Array.from(form.querySelectorAll('.alertItem')).map(el=>{
 const id=el.dataset.id,read=k=>el.querySelector('[name='+k+']'),time=read('time').value,type=read('type').value,repeat=read('repeat').value,on=read('on').checked;
 const old=prefs.alerts.find(item=>item.id===id);
 return {...(old?.time===time&&old.repeat===repeat&&old.on===on?old:{}),id,type,time,repeat,on}
 });
 if(exportCal&&!alerts.some(a=>a.on)){toast(t('newAlert'));return}
 if(await commit(entries,{...prefs,alerts,hide:form.elements.hide.checked})){
 closeSheet();render();if(exportCal)calendar();toast(t('done'))
 }
}
const normalizeDigits=s=>String(s).trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776);
function readNumber(s){
 const val=normalizeDigits(s).replace(/[,٫]/g,'.');
 return /^\d+(\.\d{1,3})?$/.test(val)?Number(val):NaN
}
function dismissAlert(id,snooze=false){
 return prefs.alerts.map(a=>a.id===id?{...a,later:snooze?Date.now()+900000:0,done:snooze?'':nowDay()}:a)
}
async function saveReading(form){
 const fd=new FormData(form),{id,type,alert}=form.dataset,bp=type==='bp',prior=entries.find(r=>r.id===id);
 form.querySelectorAll('[aria-invalid]').forEach(n=>n.removeAttribute('aria-invalid'));
 const fail=(k,why='required')=>{
 const el=form.elements[k];if(el.closest('details'))el.closest('details').open=true;
 const error=$('#err');error.hidden=false;error.textContent=t(why);el.setAttribute('aria-invalid','true');el.focus();el.scrollIntoView({block:'center'});toast(t(why))
 };
 const r={id:id||uid(),created:prior?.created||Date.now(),type,date:fd.get('date'),time:fd.get('time')};
 if(!validDate(r.date)||!r.time||new Date(r.date+'T'+r.time)>new Date())return fail(!r.date||r.date>nowDay()?'date':'time','whenError');
 for(const k of bp?['sys','dia','pulse','rest','repeatNum']:['gl','minutes']){
 const s=fd.get(k);
 if(!s&&!['sys','dia','gl'].includes(k))continue;
 const v=readNumber(s);
 if(!Number.isFinite(v)||v<0||(!['rest','minutes'].includes(k)&&v===0)||(k!=='gl'&&!Number.isInteger(v))||v>=(['minutes','gl'].includes(k)?10000:1000))return fail(k,s?'checkNumber':'required');
 r[k]=v;
 }
 if(bp&&r.sys<=r.dia)return fail('sys','order');
 if(!bp)r.unit=fd.get('unit');
 for(const k of [...Object.keys(detailChoices),...freeKeys]){const v=fd.get(k)?.trim();if(v)r[k]=v}
 if(!validRow(r))return fail(bp?'sys':'gl');
 const dup=entries.some(e=>e.id!==id&&e.date===r.date&&e.time===r.time&&e.type===type&&val(e)===val(r)&&e.unit===r.unit&&e.pulse===r.pulse);
 if(dup&&!confirm(t('duplicate')))return;
 const next={...prefs};
 if(!bp&&!id)next.unit=r.unit;
 const due=queue().find(a=>a.type===type&&a.at<=new Date());
 const ack=alert&&prefs.alerts.find(a=>a.id===alert)?.type===type?alert:due?.id;
 if(!id&&ack&&r.date===nowDay())next.alerts=dismissAlert(ack);
 if(await commit([r,...entries.filter(e=>e.id!==id)],next,!!id)){
 closeSheet();render();if(prefs.simple)receipt(r,!!id);else toast(t('saved')+'  ✓')
 }
}
document.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.target,fd=new FormData(form);
 if(form.id==='reading')return saveReading(form);
 if(form.id==='reminders')return saveAlerts();
 if(form.id==='settings'){
 const next=getSettings(form);
 if(await commit(entries,next)){reportName=next.name;reportLang=quickLang();closeSheet();render();toast(t('done'))}
 }
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.name==='context'&&el.checked)sheet.querySelectorAll('[name=context]').forEach(c=>{if(c!==el)c.checked=false});
 if(el.id==='loadFile'&&el.files[0])importFile(el.files[0]);
 if(el.closest('#main')){
 if(el.name==='includeNotes'){includeNotes=el.checked;render(false)}
 if(['from','to'].includes(el.name)){filters[tab][el.name]=el.value;limit=40;render(false)}
 }
});
main.addEventListener('input',e=>{if(e.target.name==='name'){reportName=e.target.value;preview()}});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-a]');if(!b||b.disabled||busy)return;
 const [a,x]=b.dataset.a.split(':');
 switch(a){
 case 'tab':navigate(x);break;
 case 'close':exitDialog();break;
 case 'finish':closeSheet();break;
 case 'quick':quickReport();break;
 case 'options':openOptions();break;
 case 'useOptions':saveOptions();break;
 case 'add':readingForm(x);break;
 case 'edit':{const r=entries.find(r=>r.id===x);if(r)readingForm(r.type,x);break}
 case 'delete':if(confirm(t('deleteReading'))){
 const r=entries.find(r=>r.id===x);
 if(r&&await commit(entries.filter(r=>r.id!==x),prefs,true)){undoRow=r;closeSheet();render();toast(t('deleted'),true)}
 }break;
 case 'undo':if(undoRow&&!entries.some(r=>r.id===undoRow.id)&&await commit(entries.concat(undoRow))){undoRow=null;render();toast(t('done'))}break;
 case 'settings':settings();break;
 case 'language':if(!x){languageDialog();break}
 if(await commit(entries,{...prefs,lang:x})){closeSheet();render()}break;
 case 'alerts':reminders();break;
 case 'newAlert':$('#items').insertAdjacentHTML('beforeend',alertItem({id:uid(),time:x==='gl'?'08:00':'20:00',on:true,repeat:'daily',type:x}));$('#items').lastElementChild.scrollIntoView({block:'nearest'});break;
 case 'removeAlert':if(confirm(t('removeAlert')))b.closest('.alertItem').remove();break;
 case 'calendar':saveAlerts(true);break;
 case 'due':readingForm(prefs.alerts.find(a=>a.id===x).type,'',x);break;
 case 'skip':case 'snooze':if(await commit(entries,{...prefs,alerts:dismissAlert(x,a==='snooze')}))render();break;
 case 'backup':{
 const next=getSettings($('#settings'));
 if(await commit(entries,next)){reportName=next.name;reportLang=quickLang();render(false);backups()}break;
 }
 case 'export':exportBackup();break;
 case 'import':$('#loadFile').click();break;
 case 'restore':restore(sheet._copies[Number(x)].rows);break;
 case 'more':limit+=40;render(false);break;
 case 'type':case 'period':filters[tab][a==='period'?'days':a]=x;limit=40;render(false);break;
 case 'report':reportLang=x;render(false);if(!prefs.simple&&prefs.pdfLang!==x)await commit(entries,{...prefs,pdfLang:x});break;
 case 'expand':dialog(t('preview'),'<canvas id="largeProof"></canvas><div class="pager"></div>','zoom');showPage();break;
 case 'prev':case 'next':pageNum+=a==='prev'?-1:1;showPage();break;
 case 'pdf':case 'share':outputPdf(a==='share');break;
 case 'downloadSaved':download(pdfFile,pdfFile.name);closeSheet();break;
 case 'shareAgain':try{await navigator.share({files:[pdfFile]});closeSheet()}catch(err){if(err.name!=='AbortError')toast(t('sharedHint'))}break;
 }
});
sheet.addEventListener('cancel',e=>{e.preventDefault();exitDialog()});
darkMatch.addEventListener('change',()=>{applyAppearance();if(tab==='history')drawGraphs()});
let resizeTimer,day=nowDay();
window.addEventListener('resize',()=>{if(tab==='history'){clearTimeout(resizeTimer);resizeTimer=setTimeout(drawGraphs,100)}});
function tick(){
 if(sheet.open||document.hidden)return;
 if(day!==nowDay()){day=nowDay();render(false);return}
 const el=$('#remStrip');if(el){const html=reminderStrip();if(el.innerHTML!==html)el.innerHTML=html}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();tick()}});
setInterval(tick,15000);
boot().then(()=>{reportLang=prefs.pdfLang||prefs.lang;reportName=prefs.name;render()});
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
