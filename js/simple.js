'use strict';

// The simple layout uses the same journal, validation and reporting code as the standard layout.
const reportIcon='<img class="art reportArt" alt="" src="images/report.svg">';
const quickLang=()=>prefs.pdfLang||prefs.lang;
const quickPeriod=()=>t(prefs.reportPeriod==='all'?'allDates':prefs.reportPeriod);
const quickLabel=()=>[quickPeriod(),nativeNames[langs.indexOf(quickLang())]].join(' · ');
function simpleHome(){
 const buttons=types.map(k=>{
 const r=entries.find(e=>e.type===k);
 const info=r?'<span class="lastValue"><span>'+amount(r)+'</span><span>'+stamp(r)+'</span></span>':'';
 return btn('add:'+k,`<span class="orb"><i></i>${art(k==='bp'?'heart':'drop')}<b></b></span>
 <span class="easyLabel"><strong>${t(k==='bp'?'recordBP':'recordGL')}</strong>${info}</span>${icon('next',23)}`,'easyAction '+k)
 }).join('');
 const report=btn('quick',`<span class="orb"><i></i>${reportIcon}<b></b></span><span class="easyLabel"><strong>${t('quickTitle')}</strong><span>${quickLabel()}</span></span>${icon('next',23)}`,'easyAction rpt');
 return `<div class="easyGrid">${buttons}${report}</div><div class="easyLinks">
 ${btn('tab:history',icon('history',22)+t('viewRecords'),'link')}
 ${btn('options',icon('reports',22)+t('changeReport'),'link')}</div>`
}
function whenBox(fields,r){
 return `<details class="whenBox"><summary title="${t('editTime')}"><span class="line">${icon('clock',19)}<bdi class="whenValue">${r.date?dmy(r.date):t('today')} · ${r.time||hm(new Date())}</bdi></span>${icon('edit',18)}</summary><div class="extras">${fields}</div></details>`
}
function monitor(type,data){
 const bp=type==='bp';
 const number=k=>`<input type="text" dir="ltr" inputmode="none" name="${k}" value="${data[k]==null?'':esc(fmt(data[k]))}" autocomplete="off" spellcheck="false" placeholder="—" ${k==='pulse'?'':'required'} aria-label="${t(k)}" data-number>`;
 const face=bp?`<p class="match">${t('match')}</p><div class="meter">${['sys','dia','pulse'].map((k,i)=>`
 <label class="meterLine">
 <span class="meterText"><bdi dir="ltr">${['SYS','DIA','PUL'][i]}</bdi><span>${t(['upper','lower','pulse'][i])}${i===2?' · '+t('optional'):''}</span></span>
 ${number(k)}<span class="meterUnit" dir="ltr">${i===2?'bpm':'mmHg'}</span>
 </label>`).join('')}</div>`:
 `<div class="sugarMeter"><label>${t('value')}${number('gl')}</label>${dropdown('unit',units,data.unit||prefs.unit,t('unit'),true)}</div>`;
 const keys=[...'123456789',bp?'advance':'point','0','erase'];
 return face+`<div class="pad" dir="ltr">${keys.map(k=>btn('key:'+k,k==='advance'?t('goNext')+icon('next',17):k==='point'?fmt('0.0')[1]:k==='erase'?icon('erase',26):k,'padKey '+(k==='advance'||k==='erase'?'functionKey':''),k==='erase'?'aria-label="'+t('erase')+'"':k==='point'?'aria-label="'+t('decimal')+'"':'')).join('')}</div>`
}
function connectPad(form){
 const boxes=[...form.querySelectorAll('[data-number]')],bp=form.dataset.type==='bp';
 let index=0,autoMoved=false;
 const next=form.querySelector('[data-a="key:advance"]');
 const pad=form.querySelector('.pad');
 const clear=()=>{form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));$('#err').hidden=true;$('#toast').classList.remove('show')};
 function chooseField(i,focus=false){
 index=i;autoMoved=false;
 boxes.forEach((el,j)=>el.closest('label').classList.toggle('editing',j===index));
 if(next){
 next.disabled=index===boxes.length-1;
 next.style.visibility=next.disabled?'hidden':'';
 }
 if(focus){boxes[i].focus({preventScroll:true});boxes[i].select()}
 }
 function move(){
 if(index>=boxes.length-1)return;
 if(!boxes[index].value){boxes[index].setAttribute('aria-invalid','true');toast(t('required'));return}
 chooseField(index+1,true)
 }
 function changed(el){
 clear();form.dataset.dirty='true';
 if(bp&&el.value.length===3&&index<boxes.length-1&&/^([0-9٠-٩۰-۹]{3})$/.test(el.value)){
 chooseField(index+1,true);autoMoved=true;
 }else autoMoved=false;
 }
 function key(k){
 if(k==='advance'){move();return}
 const el=boxes[index];
 if(k==='erase'&&el.value===''&&index>0&&autoMoved){
 chooseField(index-1,true);
 const prev=boxes[index];prev.value=prev.value.slice(0,-1);prev.setSelectionRange(prev.value.length,prev.value.length);
 clear();form.dataset.dirty='true';return;
 }
 const a=el.selectionStart??el.value.length,b=el.selectionEnd??a;
 let prefix=el.value.slice(0,a),suffix=el.value.slice(b);
 if(k==='erase'){if(a===b)prefix=prefix.slice(0,-1)}
 else if(k==='point'){if(/[.,٫]/.test(prefix+suffix))return;prefix=(prefix||'0')+fmt('0.0')[1]}
 else if(/^\d$/.test(k))prefix+=k;
 else return;
 const candidate=prefix+suffix;
 if(k!=='erase'&&(bp?candidate.length>3:!/^\d{0,4}([.,٫]\d{0,3})?$/.test(normalizeDigits(candidate)))){toast(t('checkNumber'));return}
 el.focus({preventScroll:true});el.value=candidate;
 el.setSelectionRange(prefix.length,prefix.length);changed(el)
 }
 boxes.forEach((el,i)=>{
 el.addEventListener('focus',()=>{chooseField(i);el.select()});
 el.addEventListener('click',()=>{chooseField(i);el.select()});
 el.addEventListener('input',()=>{chooseField(i);changed(el)});
 el.addEventListener('keydown',e=>{
 if(e.key==='Enter'){e.preventDefault();if(i<boxes.length-1)move();else form.requestSubmit()}
 if(e.key==='Backspace'&&!el.value&&index&&autoMoved){e.preventDefault();key('erase')}
 })
 });
 pad.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()});
 pad.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!busy)key(b.dataset.a.split(':')[1])});
 form.addEventListener('input',()=>{form.dataset.dirty='true'});
 form.addEventListener('change',()=>{
 const f=form.elements;
 if(f.date.value&&f.time.value)form.querySelector('.whenValue').textContent=(f.date.value===nowDay()?t('today'):dmy(f.date.value))+' · '+f.time.value;
 });
 form.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{
 if(d.open&&sheet.open&&d.isConnected)d.querySelector('summary').scrollIntoView({block:'nearest'})
 }));
 chooseField(0,true);
 sheet.scrollTop=0;
}
function receipt(r,edited){
 const note=r.pulse?t('pulse')+' · <bdi>'+r.pulse+' bpm</bdi>':r.context?t(r.context):'';
 dialog(t(r.type),`<div class="receipt">
 <div class="successMark">${icon('check',55)}</div>
 <h2 role="status" aria-live="polite">${t(edited?'corrected':'saved')}</h2>
 <div class="savedNumber">${amount(r)}</div>
 ${note?'<p>'+note+'</p>':''}
 <p><bdi>${dmy(r.date)} · ${r.time}</bdi></p>
 ${btn('finish',t('finish'),'primary full','autofocus')}
 ${btn('edit:'+r.id,icon('edit')+t('fix'),'soft full')}
 </div>`,'receiptDialog');
 sheet.querySelector('[data-a=finish]').focus({preventScroll:true})
}
function quickOptions(){
 return `<div class="prefGroup stack"><h3>${t('quickDefaults')}</h3><p>${t('quickHelp')}</p>
 <label>${t('pdfLang')}<select name="pdfLang">${['',...langs].map((l,i)=>'<option value="'+l+'" '+(prefs.pdfLang===l?'selected':'')+'>'+(i?nativeNames[i-1]:t('appDefault'))+'</option>').join('')}</select></label>
 <div class="pair"><label>${t('period')}<select name="reportPeriod">${['week','month','quarter','all'].map(k=>'<option value="'+k+'" '+(prefs.reportPeriod===k?'selected':'')+'>'+t(k==='all'?'allDates':k)+'</option>').join('')}</select></label>
 <label>${t('readings')}<select name="reportType">${['all','bp','gl'].map(k=>'<option value="'+k+'" '+(prefs.reportType===k?'selected':'')+'>'+t(k==='all'?'both':k)+'</option>').join('')}</select></label></div>
 ${toggle('reportNotes',prefs.reportNotes,t('privateNotes'))}</div>`
}
function openOptions(){
 if(sheet.open)closeSheet();
 filters.reports={...rangeState(prefs.reportPeriod),type:prefs.reportType};
 includeNotes=prefs.reportNotes;
 navigate('reports')
}
async function saveOptions(){
 const {days,type}=filters.reports;
 if(days==='custom')return;
 const name=reportName.trim();
 if(await commit(entries,{...prefs,name,reportPeriod:days,reportType:type,reportNotes:includeNotes,pdfLang:reportLang})){
 navigate('today');toast(t('optionsSaved'))
 }
}
async function quickReport(){
 if(creating)return;
 const opts={...rangeState(prefs.reportPeriod),type:prefs.reportType};
 const {rows,start,end}=selected(opts),lang=quickLang();
 const info=quickLabel()+' · '+t(opts.type==='all'?'both':opts.type);
 const change=btn('options',icon('edit',18)+t('changeReport'),'link full');
 if(!rows.length){
 dialog(t('file'),`<div class="stack emptyQuick"><div class="book">${icon('reports',32)}</div>
 <h3>${t(entries.length?'nada':'empty')}</h3><p>${entries.length?esc(info):t('firstReport')}</p>
 ${entries.length?btn('options',t('changeReport'),'primary full'):btn('finish',t('home'),'primary full')}</div>`);return
 }
 const batch=makePages([...rows].reverse(),{name:prefs.name,lang,full:prefs.reportNotes,created:nowDay(),from:start,to:end});
 pages=batch;pageNum=0;pdfFile=null;
 dialog(t('file'),`<div class="quickWrap"><div class="quickInfo"><strong>${info}</strong><small>${t(prefs.reportNotes?'withNotes':'noNotes')}</small></div>
 <div class="quickCanvas"><canvas id="largeProof" aria-label="${t('preview')}"></canvas></div>
 <div class="pager"></div><div class="quickBar">
 <div id="quickFile" role="status"><span class="working">${t('preparing')}</span></div>${change}</div></div>`,'quickDialog');
 const status=$('#quickFile');showPage();
 try{
 const data=await pdfBytes(batch,()=>!status.isConnected);
 if(!status.isConnected)return;
 pdfFile=new File([data],'Vital-Grove-'+end+'-'+lang+'.pdf',{type:'application/pdf'});
 status.innerHTML=btn('downloadSaved',icon('file')+t('pdfButton'),'primary grow')+(shareable()?btn('shareAgain',icon('share')+t('share'),'soft'):'');
 }catch{if(status.isConnected)status.textContent=t('pdfFailed')}
}
function getSettings(form){
 const fd=new FormData(form),simple=fd.has('simple');
 const next={...prefs,...Object.fromEntries(fd),simple,calm:fd.has('calm'),reportNotes:fd.has('reportNotes')};
 next.big=simple?prefs.big:fd.has('big');
 next.simpleLarge=simple?fd.has('big'):prefs.simpleLarge;
 next.name=next.name.trim();next.nickname=next.nickname.trim();
 return next
}
function exitDialog(){
 if(busy)return;
 if(sheet.querySelector('#reading[data-dirty=true]')&&!confirm(t('discard')))return;
 closeSheet();
}
