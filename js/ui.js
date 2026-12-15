'use strict';

const $=sel=>document.querySelector(sel),main=$('#main'),sheet=$('#sheet'),bar=$('#top');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
erase:'M9 5h12v14H9l-7-7zM12 9l6 6m-6 0 6-6',
today:'M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z',
history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
reports:'M5 21V3h10l4 4v14zM14 3v5h5M9 16v-2m3 2v-5m3 5v-3',
settings:'M10 2h4l.6 2.4 2.1.9 2.2-1.2 2.9 3-1.3 2.2.8 2 2 .5v2.5l-2 .6-.9 2 1 1.9-2.6 2.6-2.1-1.2-2.2.9-.5 2h-4l-.5-2-2.1-.9-2.1 1.2-2.8-2.8 1.1-2-.8-2.1-2-.5v-3l2-.5.9-2-1.2-2 2.7-2.7 2.2 1.2 2-.8ZM16 12.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
alerts:'M5 10a7 7 0 0 1 14 0c0 6 2 6 2 7H3c0-1 2-1 2-7M10 20q2 3 4 0M12 3V2',
language:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
plus:'M12 5v14M5 12h14',close:'M6 6l12 12M18 6 6 18',check:'m5 12 4 4L19 6',next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',down:'m6 9 6 6 6-6',
lock:'M6 10h12a1 1 0 0 1 1 1v10H5V11a1 1 0 0 1 1-1M8 10V7a4 4 0 0 1 8 0v3M12 14v3',
date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
file:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
share:'M12 15V2M7 7l5-5 5 5M7 10H4v11h16V10h-3',
remove:'M3 6h18M10 3h4M6 6l1 15h10l1-15M10 10v7m4-7v7',
expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
journal:'M5 3h14v18H5a2 2 0 0 1 0-4h14M3 19V5a2 2 0 0 1 2-2M9 9h2l1-2 1 4 1-2h2',
bp:'M12 21Q1 14 2 8Q4 0 12 6Q20 0 22 8Q23 14 12 21M5 12h4l2-3 2 6 2-3h4',
gl:'M12 2Q4 10 4 14a8 8 0 0 0 16 0q0-4-8-12zM8 14q0 3 3 4',
edit:'m4 16 13-13 4 4-13 13-5 1zM14 6l4 4',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2'
};
function icon(name,size=21){return `<svg aria-hidden="true" class="icon i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`}
function art(id){
 return '<img class="art '+id+'" alt="" src="images/'+id+'.svg'+(prefs.calm?'#still':'')+'">'
}
function btn(action,html,cl='',attr=''){return `<button type="button" data-a="${action}" class="${cl}" ${attr}>${html}</button>`}
function round(action,img=action,label=t(img),cl=''){return btn(action,icon(img),'round '+cl,`aria-label="${esc(label)}" title="${esc(label)}"`)}
function choose(name,values,sel,labels,cl=''){
 return `<div class="seg ${cl}">${values.map((v,i)=>btn(name+':'+v,labels?labels[i]:t(v),'',`aria-pressed="${v===sel}"`)).join('')}</div>`
}
const optionList=(opts,sel,raw=false)=>opts.map(v=>`<option value="${v}" ${v===sel?'selected':''}>${!v?'—':raw?v:t(v)}</option>`).join('');
function field(name,value='',type='text',attrs='',title=t(name)){
 return `<label><span>${title}</span><input type="${type}" name="${name}" value="${esc(value)}" ${attrs}></label>`
}
function dropdown(name,opts,value,label=t(name),raw=false){
 return `<label><span>${label}</span><select name="${name}">${optionList(opts,value,raw)}</select></label>`
}
const toggle=(name,on,label=t(name))=>`<label class="switch"><span>${label}</span><input type="checkbox" role="switch" name="${name}" ${on?'checked':''}></label>`;
const pair=content=>`<div class="pair">${content}</div>`;
const badge=type=>`<span class="badge ${type}">${icon(type,23)}</span>`;
const val=(r,l=prefs.lang)=>r.type==='bp'?r.sys+'/'+r.dia:fmt(r.gl,l);
const amount=r=>`<bdi dir="ltr">${val(r)} <small>${r.type==='bp'?'mmHg':r.unit}</small></bdi>`;
const stamp=r=>(r.date===nowDay()?t('today'):longDay(r.date,prefs.lang,true))+' · <bdi>'+r.time+'</bdi>';
let toastTimer,lastFocus;
function toast(msg,undo=false){
 const el=$('#toast');clearTimeout(toastTimer);el.innerHTML=esc(msg)+(undo?btn('undo',t('undo'),'link'):'');
 (sheet.open?sheet:document.body).append(el);el.classList.add('show');
 toastTimer=setTimeout(()=>el.classList.remove('show'),undo?7000:3800)
}
function dialog(title,content,cl=''){
 const el=$('#toast');el.classList.remove('show');document.body.append(el);
 if(!sheet.open)lastFocus=document.activeElement;
 sheet.className=cl;sheet.dataset.stale='false';
 sheet.innerHTML=`<div class="modalHead between"><h2 id="sheetTitle">${title}</h2>${round('close')}</div><div class="modalBody">${content}</div>`;
 if(!sheet.open)sheet.showModal();
 document.body.classList.add('modal');sheet.scrollTop=0;
}
function closeSheet(){
 const el=$('#toast');document.body.append(el);el.classList.remove('show');
 sheet.close();document.body.classList.remove('modal');sheet.innerHTML='';lastFocus?.focus({preventScroll:true});
 if(sheet.dataset.stale==='true')render()
}
const links=['today','history','reports'];
function header(){
 const brand=prefs.simple&&tab!=='today'?btn('tab:today',icon('prev')+t('home'),'homeBack'):btn('tab:today','<span class="logo">'+icon('bp',27)+'</span><span>'+t('brand')+'</span>','brand');
 bar.innerHTML=`<div class="container topInner">${brand}
 ${prefs.simple?'':'<nav>'+links.map(k=>btn('tab:'+k,icon(k,20)+t(k),tab===k?'active':'',tab===k?'aria-current="page"':'')).join('')+'</nav>'}
 <div class="tools">${btn('language',icon('language',18)+prefs.lang.toUpperCase(),'lang',`aria-label="${t('language')}"`)}
 ${round('alerts','alerts',t('alerts'),prefs.alerts.some(a=>a.on)?'on':'')}${round('settings')}</div></div>`
}
function card(k){
 const r=entries.find(x=>x.type===k);
 return btn('add:'+k,`<span class="cardText"><span class="cardTitle">${t(k)}</span>
 ${r?`<span class="figure">${amount(r)}</span><span class="tiny">${stamp(r)}</span>`:`<span class="muted">${t('empty')}</span>`}
 <span class="add">${icon('plus',21)}${t('add')}</span></span>
 <span class="orb"><i></i>${art(k==='bp'?'heart':'drop')}<b></b></span>`,'card '+k,`aria-label="${t('add')} · ${t(k)}"`)
}
function row(r,detail=false){
 const info=parts(r,prefs.lang,detail).map(s=>'<bdi>'+esc(s)+'</bdi>').join(' · ');
 return btn('edit:'+r.id,`<span class="line">${badge(r.type)}<span class="grow"><strong>${t(r.type)}</strong><small>${detail?'<bdi>'+r.time+'</bdi>':stamp(r)}</small></span>
 <span class="reading">${amount(r)}${r.pulse?'<small><bdi>'+r.pulse+' bpm</bdi></small>':''}${r.context&&!detail?'<small>'+t(r.context)+'</small>':''}</span>${icon('next',18)}</span>${detail&&info?'<span class="detailText">'+info+'</span>':''}`,'row')
}
function empty(initial=false){return `<div class="empty"><div class="book">${icon('journal',31)}</div><div><h3>${t(initial?'start':entries.length?'nada':'empty')}</h3><p>${t(initial?'startHint':entries.length?'try':'add')}</p></div>${!initial&&!entries.length?btn('tab:today',icon('plus')+t('add'),'primary'):''}</div>`}
function reminderStrip(){
 const a=queue()[0];if(!a)return '';
 const due=a.at<=new Date(),date=dateKey(a.at)===nowDay()?'':longDay(dateKey(a.at),prefs.lang,true)+' · ';
 return `<section class="remStrip between panel ${due?'due':''}"><div class="line">${icon('alerts')}<div><small>${t(due?'due':'nextAlert')}</small><strong>${t(a.type)} · ${date}<bdi>${hm(a.at)}</bdi></strong></div></div>
 <div class="line">${due?btn('due:'+a.id,t('add'),'primary')+btn('snooze:'+a.id,t('snooze'),'soft')+btn('skip:'+a.id,t('skip'),'link'):round('alerts','next',t('alerts'))}</div></section>`
}
function today(){
 const intro=`<section class="welcome"><div class="scene"><img src="images/landscape.svg${prefs.calm?'#still':''}" alt=""></div>
 <div class="intro"><h1>${t(new Date().getHours()<12?'morning':new Date().getHours()<18?'afternoon':'evening')}${prefs.nickname?(prefs.lang==='ar'?'، ':', ')+esc(prefs.nickname):''}</h1><p>${longDay(nowDay())}</p></div></section>
 <div id="remStrip">${reminderStrip()}</div>`;
 if(prefs.simple)return intro+simpleHome();
 return intro+`
 <div class="cards">${card('bp')}${card('gl')}</div>
 <section class="recent"><div class="between sectionTitle"><h2>${t('recent')}</h2>${btn('tab:history',t('seeAll')+icon('next',17),'link')}</div>
 <div class="panel">${entries.length?entries.slice(0,4).map(r=>row(r)).join(''):empty(true)}</div></section>`
}
function readingForm(type,id,alertId){
 const data=entries.find(r=>r.id===id)||{},bp=type==='bp';
 const more=!prefs.simple&&!!id&&['meal','minutes','arm','posture','repeatNum','rest',...freeKeys].some(k=>data[k]!=null);
 const num=(key,max=3,extra='',label=t(key),placeholder='—')=>field(key,data[key]==null?'':fmt(data[key]),'text',`dir="ltr" inputmode="${key==='gl'?'decimal':'numeric'}" autocomplete="off" placeholder="${placeholder}" ${extra}`,label);
 const pick=k=>dropdown(k,['',...detailChoices[k]],data[k]);
 const dateFields=pair(field('date',data.date||nowDay(),'date','required max="'+nowDay()+'"')+field('time',data.time||hm(new Date()),'time','required'));
 const standard=bp?`<div class="nums">${num('sys',3,'required autofocus',t('sys')+'<small>'+t('upper')+'</small>')}${num('dia',3,'required',t('dia')+'<small>'+t('lower')+'</small>')}${num('pulse',3,'',t('pulse')+'<small>'+t('optional')+'</small>')}</div><div class="unitRow" dir="ltr"><span>mmHg</span><span>bpm</span></div>`:
 `<div class="nums sugar">${num('gl',8,'required autofocus',t('gl'))}${dropdown('unit',units,data.unit||prefs.unit,t('unit'),true)}</div>`;
 const form=`<form id="reading" class="stack ${type}" data-id="${id||''}" data-type="${type}" data-alert="${alertId||''}" novalidate>
 ${prefs.simple?monitor(type,data):standard}
 ${bp?'':prefs.simple&&matchMedia('(max-height:675px)').matches?`<label class="shortMeal"><span>${t('context')}</span><select name="context">${optionList(['',...contexts],data.context)}</select></label>`:`<div><div class="label">${t('context')}</div><div class="chips">${contexts.map(k=>`<label><input type="checkbox" name="context" value="${k}" ${data.context===k?'checked':''}><span>${t(k)}</span></label>`).join('')}</div></div>`}
 ${prefs.simple?whenBox(dateFields,data):dateFields}
 <details ${more?'open':''}><summary>${t('more')}${icon('down')}</summary><div class="stack extras">
 ${bp?pair(pick('arm')+pick('posture'))+pair(num('repeatNum',2)+num('rest',3)):pair(pick('meal')+num('minutes',4))+field('food',data.food,'text','maxlength="140" dir="auto"')}
 ${['med','symptoms','activity'].map(k=>field(k,data[k],'text','maxlength="160" dir="auto"')).join('')}
 <label>${t('notes')}<textarea name="notes" dir="auto" maxlength="600" rows="3">${esc(data.notes)}</textarea></label></div></details>
 <p role="alert" id="err" hidden></p><div class="sticky"><button type="submit" class="primary full">${icon('check')}${t(id?'saveChanges':'save')}</button>${id?btn('delete:'+id,icon('remove',17)+t('remove'),'danger full'):''}</div></form>`;
 dialog(badge(type)+'<span>'+t(id?'edit':type)+'</span>',form,'entrySheet'+(prefs.simple?' guided':''));
 if(prefs.simple){connectPad($('#reading'));return}
 const input=sheet.querySelector('input[autofocus]');input?.focus();input?.select();
}
