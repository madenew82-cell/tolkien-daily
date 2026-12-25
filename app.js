'use strict';
const $ = id => document.getElementById(id);
// Eastern wall-clock conversion, independent of the phone's time zone.
function easternOffset(date) {
  const year=date.getUTCFullYear();
  const firstMarch=new Date(Date.UTC(year,2,1)).getUTCDay();
  const firstNovember=new Date(Date.UTC(year,10,1)).getUTCDay();
  const start=Date.UTC(year,2,1+(7-firstMarch)%7+7,7);
  const end=Date.UTC(year,10,1+(7-firstNovember)%7,6);
  return date.getTime()>=start && date.getTime()<end ? -4 : -5;
}
function easternWall(date) { return new Date(date.getTime()+easternOffset(date)*3600000); }
function entryKey(e) { return e.date+'T'+(e.slot==='pm'?'16:00':'06:00'); }
function activeKey(date=new Date()) {
  const wall=easternWall(date),hour=wall.getUTCHours();
  if(hour<6) { wall.setUTCDate(wall.getUTCDate()-1); return wall.toISOString().slice(0,10)+'T16:00'; }
  return wall.toISOString().slice(0,10)+(hour>=16?'T16:00':'T06:00');
}
function nextRelease(date=new Date()) {
  const wall=easternWall(date),hour=wall.getUTCHours();
  if(hour>=16) wall.setUTCDate(wall.getUTCDate()+1);
  wall.setUTCHours(hour>=6 && hour<16 ? 16 : 6,0,0,0);
  const offset=easternOffset(new Date(wall.getTime()+5*3600000));
  return new Date(wall.getTime()-offset*3600000);
}
const slotLabel=e=>e.slot==='pm'?'Afternoon':'Morning';
const formatted = date=> new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const citation = e => `${e.speaker} — ${e.work}, ${e.chapter}`;
const feedURL = new URL('quotes.json',location.href.split('#')[0]).href;
let current=null,toastTimer;
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3000);}
async function copy(value){try{await navigator.clipboard.writeText(value);}catch(e){const area=document.createElement('textarea');area.value=value;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();if(!ok)throw e;}}
function quoteText(e){return `“${e.quote}”\n— ${citation(e)}\nJ.R.R. Tolkien`;}
function addArchive(entry){const el=document.createElement('article');el.className='entry';const date=document.createElement('span');date.className='date';date.textContent=formatted(entry.date)+' • '+slotLabel(entry)+' • '+entry.theme;const q=document.createElement('blockquote');q.textContent='“'+entry.quote+'”';const p=document.createElement('p');p.textContent=citation(entry);const a=document.createElement('a');a.href=entry.reference;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Reference ↗';el.append(date,q,p,a);$('archive-list').append(el);}
async function load(){const key=activeKey(),today=easternWall(new Date()).toISOString().slice(0,10);try{const res=await fetch(feedURL,{cache:'no-cache'});if(!res.ok)throw new Error('Network');const data=await res.json();if(!Array.isArray(data.entries))throw new Error('Invalid feed');const released=data.entries.filter(e=>entryKey(e)<=key).sort((a,b)=>entryKey(b).localeCompare(entryKey(a)));current=released[0];$('date').textContent=current ? ((entryKey(current)===key?'':'Latest • ')+formatted(current.date)+' • '+slotLabel(current)) : formatted(today);if(!current){$('quote').textContent='The first quote is coming soon.';}else{$('theme').textContent=current.theme;$('quote').textContent=current.quote;$('attribution').textContent='— '+current.speaker+ (current.speaker==='J.R.R. Tolkien'?'':'');$('work').textContent=current.work+' · '+current.chapter;$('copy').disabled=false;$('share').disabled=false;$('source').href=current.reference;$('source').hidden=false;$('context-text').textContent=current.context;$('context').hidden=false;$('widget-quote').textContent='“'+current.quote+'”';$('widget-source').textContent=current.speaker+' · '+current.work;$('widget-quote').parentElement.classList.toggle('long',current.quote.length>110);$('widget-quote').parentElement.classList.toggle('medium-length',current.quote.length>75&&current.quote.length<=110);}
const history=released.slice(1);$('archive-count').textContent=history.length?`${history.length} ${history.length===1?'entry':'entries'}`:'';$('archive-list').replaceChildren();if(history.length)history.forEach(addArchive);else{const p=document.createElement('p');p.className='empty';p.textContent='Past quotes will appear here as the days go by.';$('archive-list').append(p);}
}catch(err){$('date').textContent=formatted(today);$('quote').textContent='The quote feed could not be loaded.';const p=document.createElement('p');p.className='empty';p.textContent='Refresh the page to try again.';$('archive-list').replaceChildren(p);}}
$('copy').onclick=async()=>{if(current){try{await copy(quoteText(current));toast('Quote copied');}catch{toast('Copy not available');}}};
$('share').onclick=async()=>{if(!current)return;const text=quoteText(current);try{if(navigator.share){await navigator.share({title:'Tolkien Daily',text,url:location.href.split('#')[0]});}else{await copy(text+'\n'+location.href.split('#')[0]);toast('Quote and link copied');}}catch(e){if(e.name!=='AbortError')toast('Unable to share');}};
$('copy-script').onclick=async()=>{try{const res=await fetch(new URL('widget.js',location.href.split('#')[0]),{cache:'no-cache'});if(!res.ok)throw new Error('Missing script');const script=(await res.text()).replace('REPLACE_WITH_PUBLISHED_FEED_URL',feedURL);await copy(script);toast('Script copied — paste into Scriptable');}catch{toast('Could not copy; use Download script instead.');}};
load();let key=activeKey();setInterval(()=>{const next=activeKey();if(next!==key||!current||entryKey(current)!==next){key=next;load();}},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&activeKey()!==key){key=activeKey();load();}});
