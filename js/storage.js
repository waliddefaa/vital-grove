'use strict';

const defaults={lang:langs.includes(navigator.language.slice(0,2))?navigator.language.slice(0,2):'en',pdfLang:'',theme:'auto',big:false,calm:false,unit:units[0],name:'',nickname:'',alerts:[],hide:true,
 simple:true,simpleLarge:true,reportPeriod:'month',reportType:'all',reportNotes:true};
let prefs={...defaults},entries=[],db,revision=0,available=false,warnBackup=false,channel;
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
const orderRows=(a,b)=>(b.date+b.time).localeCompare(a.date+a.time)||(b.created-a.created);
function waitFor(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function complete(tx){return new Promise((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||new Error('aborted'))})}
async function fetchState(){
 const state=await waitFor(db.transaction('journal').objectStore('journal').get('state'));
 // Journals saved before Simple Mode keep their original layout.
 if(state){entries=state.entries.sort(orderRows);prefs={...defaults,simple:false,...state.prefs};revision=state.revision}
}
async function boot(){
 try{
 const req=indexedDB.open('vital-grove-v1',1);
 req.onupgradeneeded=()=>{req.result.createObjectStore('journal');req.result.createObjectStore('copies')};
 db=await waitFor(req);await fetchState(); available=true;
 if('BroadcastChannel' in window){channel=new BroadcastChannel('vital-grove-sync');channel.onmessage=()=>sync()}
 }catch(e){available=false}
}
async function sync(){
 if(!available||busy)return;
 const old=revision;await fetchState();
 if(old!==revision){if(sheet.open){sheet.dataset.stale='true'}else render()}
}
let busy=false;
async function commit(rows=entries,settings=prefs,protect=false){
 if(!available){toast(t('storageError'));return false}
 if(busy)return false;
 busy=true;
 try{
 if(sheet.open&&sheet.dataset.stale==='true'){toast(t('conflict'));return false}
 const changed=rows!==entries;
 const tx=db.transaction(['journal','copies'],'readwrite'),writer=tx.objectStore('journal'),end=complete(tx);
 let stale=false,err=false;
 const existing=writer.get('state');
 existing.onsuccess=()=>{
 if((existing.result?.revision||0)!==revision){stale=true;return}
 try{
 writer.put({entries:rows,prefs:settings,revision:revision+1},'state');
 if(changed){
 const backups=tx.objectStore('copies');
 backups.put({when:new Date().toISOString(),rows:protect?entries:rows},nowDay());
 const keys=backups.getAllKeys();
 keys.onsuccess=()=>{for(const key of keys.result.slice(0,-7))backups.delete(key)}
 }
 }catch(e){err=true;tx.abort()}
 };
 await end;
 if(stale){await fetchState();if(sheet.open)sheet.dataset.stale='true';else render();toast(t('conflict'));return false}
 if(err)throw Error('write');
 revision++;entries=[...rows].sort(orderRows);prefs=settings;channel?.postMessage('changed');
 if(changed)navigator.storage?.persisted?.().then(v=>{if(!v&&/Firefox/.test(navigator.userAgent)===false)navigator.storage?.persist?.().catch(()=>{})}).catch(()=>{});
 return true;
 }catch(e){toast(t('failed'));return false}finally{busy=false}
}
function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>='0001-01-01'&&dateKey(new Date(d+'T12:00'))===d}
function validRow(r){
 const number=(v,max=999)=>Number.isInteger(v)&&v>0&&v<=max;
 if(!r||typeof r!=='object'||typeof r.id!=='string'||!(/^[a-f0-9]{24}$/).test(r.id)||!Number.isSafeInteger(r.created)||!validDate(r.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)||typeof r.time!=='string')return false;
 if(!types.includes(r.type))return false;
 if(r.type==='gl'&&['pulse','sys','dia','rest','repeatNum','arm','posture'].some(k=>k in r))return false;
 if(r.type==='bp'&&['gl','unit','context','meal','minutes','food'].some(k=>k in r))return false;
 if(r.type==='bp'&&(!number(r.sys)||!number(r.dia)||r.sys<=r.dia||(r.pulse!=null&&!number(r.pulse))))return false;
 if(r.type==='gl'&&(!units.includes(r.unit)||!Number.isFinite(r.gl)||r.gl<=0||r.gl>=10000||Number(r.gl.toFixed(3))!==r.gl))return false;
 for(const [key,opts] of Object.entries(detailChoices))if(r[key]!==undefined&&!opts.includes(r[key]))return false;
 for(const k of ['minutes','rest','repeatNum'])if(r[k]!==undefined&&!(Number.isInteger(r[k])&&r[k]>=0&&r[k]<10000))return false;
 for(const k of freeKeys)if(r[k]!==undefined&&(typeof r[k]!=='string'||r[k].length>600))return false;
 const allowed=['id','type','created','date','time','sys','dia','pulse','unit','gl',...Object.keys(detailChoices),...freeKeys,'minutes','rest','repeatNum'];
 return Object.keys(r).every(k=>allowed.includes(k));
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),120000)
}
function exportBackup(){
 download(new Blob([JSON.stringify({format:'VitalGrove-1',when:new Date().toISOString(),rows:entries})],{type:'application/json'}),'VitalGrove-'+nowDay()+'.json')
}
async function importFile(file){
 try{
 if(!file||file.size>5e7)throw Error();
 const src=JSON.parse(await file.text());
 if(src.format!=='VitalGrove-1')throw Error();
 await restore(src.rows);
 }catch{toast(t('invalid'))}
}
async function restore(rows){
 if(!Array.isArray(rows)||!rows.every(validRow)||new Set(rows.map(r=>r.id)).size!==rows.length){toast(t('invalid'));return}
 const ids=new Set(entries.map(r=>r.id)), add=rows.filter(r=>!ids.has(r.id));
 if(add.length&&!confirm(t('sureRestore')))return;
 if(!add.length||await commit(entries.concat(add))){closeSheet();render();toast(t('added')+' · '+add.length)}
}
const activeOn=(a,d)=>a.repeat==='daily'||(a.repeat==='weekends')===[0,6].includes(d.getDay());
function alertTime(a,stamp=new Date()){
 if(a.later&&a.later>0)return new Date(a.later);
 for(let i=0;i<8;i++){
 const day=offset(dateKey(stamp),i),d=new Date(day+'T'+a.time);
 if(activeOn(a,d)&&a.done!==day)return d;
 }
}
function queue(){return prefs.alerts.filter(a=>a.on).map(a=>({...a,at:alertTime(a)})).sort((a,b)=>a.at-b.at)}
function calendar(){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Vital Grove//Calendar 1.0//EN','CALSCALE:GREGORIAN'];
 const nowDate=new Date(),stamp=nowDate.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 for(const a of prefs.alerts.filter(a=>a.on)){
 let date;
 for(let n=0;n<8;n++){let day=offset(nowDay(),n);let d=new Date(day+'T'+a.time);if(d>=nowDate&&activeOn(a,d)){date=day;break}}
 const label=t(prefs.hide?'due':a.type);
 lines.push('BEGIN:VEVENT','UID:'+a.id+'@vitalgrove.local','DTSTAMP:'+stamp,'DTSTART:'+date.replaceAll('-','')+'T'+a.time.replace(':','')+'00','DURATION:PT5M','RRULE:FREQ='+(a.repeat==='daily'?'DAILY':'WEEKLY;BYDAY='+(a.repeat==='weekdays'?'MO,TU,WE,TH,FR':'SA,SU')),'SUMMARY:'+label,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+label,'TRIGGER:PT0S','END:VALARM','END:VEVENT')
 }
 lines.push('END:VCALENDAR','');
 download(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}),'VitalGrove.ics')
}
