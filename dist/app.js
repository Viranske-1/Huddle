"use strict";
const $ = id => document.getElementById(id);
const icons = {
 video:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4"/>',
 link:'<path d="m10 13 4-4m-5 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 2 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 -1)"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/>',
 plus:'<path d="M12 5v14M5 12h14"/>'
};
const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const roomPattern=/^[a-zA-Z0-9_-]{3,120}$/;
function roomCode(value){
 const raw=value.trim();
 if(roomPattern.test(raw)) return raw;
 try{
  const url=new URL(raw);
  const code=url.pathname.slice(1).replace(/\/$/,'');
  if(url.origin==='https://meet.jit.si' && roomPattern.test(code)) return code;
 }catch{}
 return null;
}
function read(key, fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
const stored=read('huddle-meetings',[]);
let events=Array.isArray(stored)?stored.filter(e=>e&&roomPattern.test(e.room)&&typeof e.title==='string'&&Number.isFinite(e.time)):[];
let name=String(read('huddle-name',''));
function newRoom(){return 'Huddle-'+Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')}
function show(markup){$('content').innerHTML=markup;if(!$('modal').open)$('modal').showModal()}
function details(room,title){
 const url='https://meet.jit.si/'+room;
 show('<h2 id="roomTitle"></h2><p>Share the invitation with your guests. The host signs in to Jitsi to start the call.</p><label>Invitation link<input id="invite" readonly></label><div class="actions"><button id="copy" class="secondary">Copy invitation</button><button id="enter" class="primary">Enter room</button></div>');
 $('roomTitle').textContent=title;$('invite').value=url;
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(url);$('copy').textContent='Copied'}catch{$('invite').select();$('copy').textContent='Select and copy link'}};
 $('enter').onclick=()=>openCall(url,title);
}
function openCall(url,title){
 $('modal').close();
 const section=document.createElement('section');section.className='call';
 const bar=document.createElement('div');bar.className='callbar';
 const label=document.createElement('strong');label.textContent=title;
 const direct=document.createElement('a');direct.href=url;direct.target='_blank';direct.rel='noopener';direct.textContent='Open in Jitsi';
 const leave=document.createElement('button');leave.textContent='Leave room';leave.className='secondary';
 const frame=document.createElement('iframe');frame.title='Live meeting';frame.allow='camera; microphone; fullscreen; display-capture; autoplay; clipboard-write';frame.allowFullscreen=true;
 frame.src=url+(name?'#userInfo.displayName='+encodeURIComponent(JSON.stringify(name)):'');
 bar.append(label,direct,leave);section.append(bar,frame);document.body.append(section);document.querySelector('main').hidden=true;document.querySelector('header').hidden=true;
 leave.onclick=()=>{section.remove();document.querySelector('main').hidden=false;document.querySelector('header').hidden=false;$('start').focus()};
}
function render(){
 const upcoming=events.filter(item=>item.time>Date.now()-3600000).sort((a,b)=>a.time-b.time);
 $('count').textContent=upcoming.length;$('list').replaceChildren();
 function row(title,subtitle,event){
  const el=document.createElement('div');el.className='row';
  el.innerHTML='<span class="ico">'+icon('calendar')+'</span><div><strong></strong><small></small></div>';
  el.querySelector('strong').textContent=title;el.querySelector('small').textContent=subtitle;
  if(event){const btn=document.createElement('button');btn.textContent='Open room';btn.onclick=()=>details(event.room,event.title);el.append(btn)}
  $('list').append(el);
 }
 if(!upcoming.length)row('No upcoming meetings','Meetings you schedule on this device will appear here.');
 for(const e of upcoming)row(e.title,new Date(e.time).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}),e);
}
$('schedule').onclick=()=>{
 show('<h2>Schedule a meeting</h2><form id="event"><label>Meeting name<input id="topic" required maxlength="100" placeholder="Team catch-up"></label><label>Local date and time<input type="datetime-local" id="when" required></label><button class="primary">Create invitation</button><small id="saveError" role="alert"></small></form>');
 $('event').onsubmit=e=>{e.preventDefault();const time=new Date($('when').value).getTime(),title=$('topic').value.trim();
 if(!title||!Number.isFinite(time)||time<=Date.now()){ $('saveError').textContent='Enter a meeting name and a future time.';return}
 const entry={time,title,room:newRoom()};const next=[...events,entry];if(!save('huddle-meetings',next)){ $('saveError').textContent='Browser storage is unavailable.';return}events=next;render();details(entry.room,title)};
};
$('start').onclick=()=>details(newRoom(),'Your instant meeting');
$('join').onsubmit=e=>{e.preventDefault();const room=roomCode($('code').value);
 if(!room){$('error').textContent='Enter a meeting code or a meet.jit.si room link.';return}
 $('error').textContent='';openCall('https://meet.jit.si/'+room,'Meeting room')};
function view(all){$('overview').hidden=all;$('title').textContent=all?'My meetings':'Meeting workspace';$('home').classList.toggle('active',!all);$('meetings').classList.toggle('active',all);render()}
$('home').onclick=()=>view(false);document.querySelector('.brand').onclick=()=>view(false);$('meetings').onclick=()=>view(true);
$('profile').onclick=()=>{show('<h2>Your profile</h2><form id="settings"><label>Display name<input id="display" maxlength="60" required></label><button class="primary">Save name</button><small id="profileError"></small></form>');$('display').value=name;
 $('settings').onsubmit=e=>{e.preventDefault();const value=$('display').value.trim();if(!value)return;if(!save('huddle-name',value)){$('profileError').textContent='Browser storage is unavailable.';return}name=value;avatar();$('modal').close()}};
function avatar(){$('profile').textContent=name?name.slice(0,2).toUpperCase():'Me'}
$('today').textContent=new Date().toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
avatar();render();
