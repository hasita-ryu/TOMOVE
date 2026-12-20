const $=s=>document.querySelector(s), app=$('#app');
const ORANGE='#ff542e', PARTS=['胸','背中','肩','腕','腹筋','脚','その他'], WD=['月','火','水','木','金','土','日'];
const cfg=window.TOMOVE_CONFIG||{}, preview=new URLSearchParams(location.search).get('demo')==='1', remote=Boolean(cfg.supabaseUrl&&cfg.supabaseAnonKey&&!preview), mailReady=cfg.mailReady!==false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico=(name,cls='')=>{const paths={logo:'<path d="M3 8v8M6 5v14M18 5v14M21 8v8M6 12h12"/>',home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2m4 0h2m-8 3h2"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-4.2M16 3.2a4 4 0 0 1 0 7.6"/><circle cx="9" cy="7" r="4"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2"/>',back:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m10 2-.6 3a8 8 0 0 0-2 .9L4.5 4.4 2.4 8l2.3 2a8 8 0 0 0 0 4l-2.3 2 2.1 3.6 2.9-1.5a8 8 0 0 0 2 .9l.6 3h4l.6-3a8 8 0 0 0 2-.9l2.9 1.5 2.1-3.6-2.3-2a8 8 0 0 0 0-4l2.3-2-2.1-3.6-2.9 1.5a8 8 0 0 0-2-.9L14 2z"/>',heart:'<path d="M20.8 8.6c0 4.7-8.8 10.1-8.8 10.1S3.2 13.3 3.2 8.6C3.2 3.8 9 3.1 12 7c3-3.9 8.8-3.2 8.8 1.6z"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',play:'<path d="m8 4 12 8-12 8z" fill="currentColor" stroke="none"/>',stop:'<rect x="4" y="4" width="16" height="16" rx="2"/>',edit:'<path d="m15 5 4 4M4 20l4-1 12-12-4-4L4 15z"/>',trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',eye:'<path d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>',shield:'<path d="M12 3 4 6v6c0 4 3 7 8 10 5-3 8-6 8-10V6z"/><path d="m8 12 3 3 5-6"/>',logout:'<path d="M10 17v4H3V3h7v4M9 12h13m-4-4 4 4-4 4"/>',send:'<path d="m3 3 18 9-18 9 4-9zM7 12h14"/>',check:'<path d="m5 12 4 4L19 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',vibration:'<rect x="8" y="3" width="8" height="18" rx="2"/><path d="m4 7-2 3 2 3M4 15l-2 3m18-11 2 3-2 3m0 2 2 3M11 17h2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};return '<svg class="ico '+cls+'" viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||paths.user)+'</svg>'};
const localDate=d=>{const x=new Date(d);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')};
const dayDate=s=>new Date(s+'T00:00:00');
const today=()=>localDate(new Date());
const shift=(s,n)=>{const d=dayDate(s);d.setDate(d.getDate()+n);return localDate(d)};
const weekStart=(s=today())=>{const d=dayDate(s);return shift(s,-((d.getDay()+6)%7))};
const monthStart=(s=today())=>s.slice(0,7)+'-01';
const jpDate=s=>{const d=dayDate(s);return d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日（'+'日月火水木金土'[d.getDay()]+'）'};
const shortDate=s=>{const d=dayDate(s);return (d.getMonth()+1)+'/'+d.getDate()+'（'+'日月火水木金土'[d.getDay()]+'）'};
const id=()=>crypto.randomUUID?.()||'id-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const storageKey=key=>'tomove-'+(remote&&['active','pending'].includes(key)?'remote-':'')+key;
const load=(key,def)=>{try{return JSON.parse(localStorage.getItem(storageKey(key)))??def}catch{return def}};
const save=(key,v)=>{try{localStorage.setItem(storageKey(key),JSON.stringify(v))}catch{}};
// Haptics are optional, local to this device, and never necessary for an action.
const HAPTICS={tap:10,select:14,confirm:20,hold:34,success:[23,42,16]};
let hapticsOn=load('haptics',true)!==false;
const hapticsSupported=()=>typeof navigator!=='undefined'&&typeof navigator.vibrate==='function';
function haptic(kind='tap'){
  if(!hapticsOn||!hapticsSupported()||document.hidden||navigator.userActivation?.hasBeenActive===false)return false;
  try{return navigator.vibrate(HAPTICS[kind]??HAPTICS.tap)}catch{return false}
}
function toggleHaptics(){
  if(!hapticsSupported())return;
  hapticsOn=!hapticsOn;save('haptics',hapticsOn);
  if(hapticsOn)haptic('select');
  else{try{navigator.vibrate(0)}catch{}}
  render();
}
function handleHapticClick(e){
  // Capture runs before navigation replaces the pressed button, including dialog/submit buttons.
  if(e.isTrusted===false)return;
  const button=e.target?.closest?.('button');
  if(!button||button.disabled||button.matches?.(':disabled')||button.getAttribute?.('aria-disabled')==='true'||button.hasAttribute?.('data-hold')||button.dataset?.hold!==undefined)return;
  const action=button.dataset?.action||'';
  if(action==='toggle-haptics')return;
  const selection=/^(nav|profiletab|range|rankrange|metric|requesttab|friendrange|overviewperiod|part|day|like):/.test(action);
  const confirmation=button.id==='dlg-yes'||button.classList?.contains('primary');
  haptic(selection?'select':confirmation?'confirm':'tap');
}
document.addEventListener('click',handleHapticClick,true);
function hapticSettingsRow(){
  const supported=hapticsSupported(),on=supported&&hapticsOn;
  return '<button type="button" class="list-row haptic-setting" data-action="toggle-haptics" role="switch" aria-checked="'+on+'" '+(supported?'':'disabled')+'>'+ico('vibration')+'<div class="grow">操作時の振動'+(supported?'':'<div class="small">このブラウザは非対応</div>')+'</div><span class="haptic-switch '+(on?'on':'')+'" aria-hidden="true"></span></button>';
}

let client=null, user=null, me=null, profiles=[], workouts=[], requests=[], likes=[], friendStats=[], friendTodayStats=[], requestTab='incoming', friendRange='week', overviewPeriod='months', screen='home', history=[], range='week', rankingRange='week', metric='minutes', calMonth=today().slice(0,7), selectedDay=null, active=load('active',null), draft=null, editing=null, target=null, searchValue='', searchResult=null, busy=false, toastTimer, demo=true;
const people=[{id:'demo-me',name:'あなた',username:'you'},{id:'kenta',name:'kenta',username:'kenta'},{id:'mai',name:'mai',username:'mai'},{id:'taku',name:'taku',username:'taku'},{id:'sora',name:'sora',username:'sora'},{id:'yuta',name:'yuta',username:'yuta'},{id:'rina',name:'rina',username:'rina'},{id:'hiro',name:'hiro',username:'hiro'}];
function seedDemo(){
 me=load('profile',people[0]);profiles=[me,...people.slice(1)];requests=load('requests',[...people.slice(1,5).map((p,i)=>({id:'f'+i,requester:me.id,addressee:p.id,status:'accepted'})),{id:'f4',requester:'yuta',addressee:me.id,status:'pending'},{id:'f5',requester:'rina',addressee:me.id,status:'pending'}]);let sample=[];const monday=weekStart();
 const seed=(p,nums)=>nums.forEach((n,i)=>{if(n&&shift(monday,i)<=today())sample.push({id:'demo-'+p+'-'+i,owner_id:p,workout_date:shift(monday,i),duration_seconds:n*60,measured_seconds:n*60,parts:[PARTS[(i+1)%6],PARTS[(i+3)%6]],exercises:i%2?'':'ベンチプレス、プッシュアップ',memo:'',created_at:new Date().toISOString()})});seed(me.id,[35,30,0,65,0,55,0]);seed('kenta',[45,30,40,0,50,45,0]);seed('mai',[60,0,45,0,35,20,0]);seed('taku',[0,40,0,0,45,0,0]);seed('sora',[30,0,0,35,0,0,0]);
 for(let w=1;w<5;w++)for(const p of [me.id,'kenta','mai','taku','sora'])for(let i=0;i<4;i++)sample.push({id:'prev-'+p+'-'+w+'-'+i,owner_id:p,workout_date:shift(monday,-w*7+i*2),duration_seconds:(15+((w+i)*13)%42)*60,measured_seconds:(15+((w+i)*13)%42)*60,parts:[PARTS[(i+w)%6]],exercises:'',memo:'',created_at:new Date().toISOString()});
 workouts=load('workouts',sample);likes=load('likes',[]);demo=true;
}
function persist(){if(demo){save('profile',me);save('workouts',workouts);save('requests',requests);save('likes',likes)}}
const profile=p=>profiles.find(x=>x.id===p)||{id:p,name:'ユーザー',username:'unknown'};
const friendIds=()=>requests.filter(x=>x.status==='accepted'&&(x.requester===me?.id||x.addressee===me?.id)).map(x=>x.requester===me.id?x.addressee:x.requester);
const records=(who=me?.id)=>workouts.filter(w=>w.owner_id===who).sort((a,b)=>b.workout_date.localeCompare(a.workout_date)||String(b.created_at).localeCompare(String(a.created_at)));
const inRange=(w,r)=>w.workout_date>=(r==='week'?weekStart():monthStart())&&w.workout_date<=today();
const calc=(rs)=>({seconds:rs.reduce((a,b)=>a+b.duration_seconds,0),days:new Set(rs.map(r=>r.workout_date)).size});
const sharedTotals=(who,r)=>{if(demo||who===me?.id)return calc(records(who).filter(w=>inRange(w,r)));const v=friendStats.find(f=>f.user_id===who),prefix=r==='week'?'week':'month';return {seconds:Number(v?.[prefix+'_seconds']||0),days:Number(v?.[prefix+'_days']||0)}};
// Only a saved daily total is shared; no individual workout, timestamp, or live timer.
const japanToday=()=>new Date(Date.now()+9*60*60*1000).toISOString().slice(0,10);
function friendTodaySeconds(who){
  if(!friendIds().includes(who))return null;
  if(demo)return calc(records(who).filter(w=>w.workout_date===today())).seconds;
  const stat=friendTodayStats.find(f=>f.user_id===who&&f.today_date===japanToday());
  if(!stat||stat.today_seconds==null)return null;
  const seconds=Number(stat.today_seconds);
  return Number.isSafeInteger(seconds)&&seconds>=0?seconds:null;
}
function friendTodayValue(seconds){
  if(seconds===null)return '<span class="friend-today-value unavailable">—</span>';
  const sec=seconds>0&&seconds<60;
  return '<span class="friend-today-value '+(seconds>0?'recorded':'')+'">'+(sec?seconds:showMin(seconds))+'<small>'+(sec?'秒':'分')+'</small></span>';
}
function friendTodayStatus(seconds){
  return seconds===null?'未取得':seconds===0?'未記録':'記録済み';
}
function friendTodayCard(who){
  const seconds=friendTodaySeconds(who);
  return '<section class="card friend-today-card" aria-label="今日のトレーニング"><div class="grow"><h2>今日のトレーニング</h2><div class="small">'+friendTodayStatus(seconds)+'</div></div><div class="friend-today-total">'+friendTodayValue(seconds)+'</div></section>';
}
const minutes=s=>Math.floor(s/60);
const showMin=s=>minutes(s).toLocaleString('ja-JP');
const durationLabel=s=>showMin(s)+'分'+(s%60?String(s%60)+'秒':'');
const timeString=s=>[Math.floor(s/3600),Math.floor(s%3600/60),Math.floor(s%60)].map(v=>String(v).padStart(2,'0')).join(':');
const avatar=(big=false)=>'<div class="avatar '+(big?'big':'')+'">'+ico('user')+'</div>';
const btn=(label,action,kind='primary',extra='')=>'<button class="btn '+kind+' '+extra+'" data-action="'+action+'">'+label+'</button>';
const navs=[['home','home','ホーム'],['measure','clock','計測'],['friends','users','友達'],['profile','user','プロフィール']];
const currentNav=()=>screen==='home'?'home':(screen==='measure'||screen==='timer')?'measure':screen==='friends'?'friends':(screen==='profile'||screen==='history')?'profile':'';
const header=(title,back=true,act='')=>'<header class="topbar">'+(back?'<button class="back" data-action="back" aria-label="戻る">'+ico('back')+'</button>':'')+(title?'<div class="page-title">'+esc(title)+'</div>':'<div class="brand">'+ico('logo')+'<span class="brand-word">TOMOVE</span></div>')+'<div class="top-actions">'+act+'</div></header>';
const brand=()=>'<div class="auth-logo">'+ico('logo')+'<span class="brand-word">TOMOVE</span></div>';
// The capsule is stationary; only the selected icon fills and pops in place.
const navFilledIcon=name=>{
  const shapes={
    home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2" fill="none" stroke="#292929" stroke-width="1.9"/>',
    users:'<path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2Z"/><circle cx="9" cy="7" r="4"/><path d="M16.5 3.2a4 4 0 0 1 0 7.6 6 6 0 0 0 0-7.6ZM18.6 14.8A4.4 4.4 0 0 1 22 19v2h-3.5v-2a6 6 0 0 0-1.3-3.8Z"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2Z"/>'
  };
  return '<svg class="ico nav-fill" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+shapes[name]+'</svg>';
};
const nav=()=>'<nav class="bottom-nav" aria-label="メインナビゲーション">'+navs.map(([s,i,n])=>'<button type="button" class="nav-item '+(currentNav()===s?'active':'')+'" data-action="nav:'+s+'" '+(currentNav()===s?'aria-current="page"':'')+'><span class="nav-icon">'+ico(i,'nav-outline')+navFilledIcon(i)+'</span><span class="nav-label">'+esc(n)+'</span><span class="nav-marker" aria-hidden="true"></span></button>').join('')+'</nav>';
function syncNav(el){
  const selected=currentNav();
  for(const item of el.querySelectorAll('.nav-item')){
    const isActive=item.dataset.action==='nav:'+selected,wasActive=item.classList.contains('active');
    item.classList.toggle('active',isActive);
    if(isActive){
      item.setAttribute('aria-current','page');
      if(!wasActive)item.classList.add('nav-activated');
    }else{
      item.removeAttribute('aria-current');
      item.classList.remove('nav-activated');
    }
  }
}
function renderView(out){
  const previous=app.querySelector(':scope > .bottom-nav');
  if(!previous||!currentNav()){app.innerHTML=out;return}
  const template=document.createElement('template');template.innerHTML=out;
  const nextNav=template.content.querySelector('.bottom-nav');
  if(!nextNav){app.innerHTML=out;return}
  nextNav.remove();
  for(const node of Array.from(app.childNodes))if(node!==previous)node.remove();
  app.insertBefore(template.content,previous);
  syncNav(previous);
}
const seg=(items,value,action,cls='seg')=>'<div class="'+cls+' motion-toggle" data-motion-toggle="'+action+'"><span class="motion-pill" aria-hidden="true"></span>'+items.map(([v,l])=>'<button type="button" class="'+(v===value?'active':'')+'" data-action="'+action+':'+v+'" aria-pressed="'+(v===value)+'">'+l+'</button>').join('')+'</div>';
const statGrid=(s,compact=false)=>'<div class="stat-grid '+(compact?'compact':'')+'"><div class="stat"><div class="stat-label">トレーニング日数</div><div class="stat-num">'+s.days+'<em>日</em></div></div><div class="stat"><div class="stat-label">合計時間</div><div class="stat-num">'+showMin(s.seconds)+'<em>分</em></div></div></div>';
const rangeTabs=(val,action)=>seg([['week','今週'],['month','今月']],val,action,'period');
function barChart(rs,r='week',startOverride=null){let start=startOverride||(r==='week'?weekStart():monthStart());let bins=r==='week'?7:Math.ceil(new Date(dayDate(start).getFullYear(),dayDate(start).getMonth()+1,0).getDate()/7);let values=Array.from({length:bins},(_,i)=>rs.filter(w=>r==='week'?w.workout_date===shift(start,i):w.workout_date>=shift(start,i*7)&&w.workout_date<=shift(start,Math.min(i*7+6,new Date(dayDate(start).getFullYear(),dayDate(start).getMonth()+1,0).getDate()-1))).reduce((a,b)=>a+b.duration_seconds,0));const max=Math.max(...values,60);return '<div class="chart-wrap"><div class="chart-label">'+(r==='week'?'曜日別トレーニング時間':'週ごとのトレーニング時間')+'</div><div class="bars" role="img" aria-label="'+esc(values.map((v,i)=>(r==='week'?WD[i]:i+1+'週')+' '+minutes(v)+'分').join('、'))+'">'+values.map(v=>'<div class="bar-col"><span class="small" style="font-size:10px">'+(v?showMin(v):'')+'</span><div class="bar" style="height:'+Math.max(v/max*75,2)+'px;background:'+(v?ORANGE:'#666')+'"></div></div>').join('')+'</div><div class="axis">'+values.map((_,i)=>'<span>'+(r==='week'?WD[i]:(i+1)+'週')+'</span>').join('')+'</div></div>'}
function lineChart(rs){const monthly=overviewPeriod==='months',start=weekStart(),periods=monthly?Array.from({length:6},(_,i)=>{const d=dayDate(monthStart());d.setMonth(d.getMonth()-5+i);return localDate(d)}):[-3,-2,-1,0].map(n=>shift(start,n*7));const values=periods.map(w=>rs.filter(r=>monthly?r.workout_date.startsWith(w.slice(0,7)):r.workout_date>=w&&r.workout_date<=shift(w,6)).reduce((a,r)=>a+r.duration_seconds,0));const max=Math.max(60,...values), pts=values.map((v,i)=>[20+i*(280/(values.length-1)),105-v/max*78]);const labels=periods.map(w=>monthly?String(Number(w.slice(5,7)))+'月':w.slice(5).replace('-','/'));return '<div class="card stack"><div class="section-heading"><h2>トレーニング時間の推移</h2></div>'+seg([['weeks','4週間'],['months','6か月']],overviewPeriod,'overviewperiod')+'<div class="chart-wrap"><svg class="linechart" viewBox="0 0 320 120" preserveAspectRatio="none" role="img" aria-label="'+esc(labels.map((l,i)=>l+' '+showMin(values[i])+'分').join('、'))+'"><g stroke="#6c6c6c" stroke-width="1"><path d="M8 27H310M8 53H310M8 79H310M8 105H310"/></g><polyline pathLength="1" points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#ff542e" stroke-width="3" stroke-linejoin="round"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#ff542e"/><text x="'+x+'" y="'+(y-9)+'" fill="#e9e9e9" font-size="10" text-anchor="middle">'+showMin(values[i])+'分</text>').join('')+'</svg><div class="chart-dates">'+labels.map(l=>'<span>'+esc(l)+'</span>').join('')+'</div></div></div>'}
const recordItem=w=>'<button class="list-row" data-action="detail:'+w.id+'"><span class="record-date">'+shortDate(w.workout_date)+'</span><span class="record-time">'+durationLabel(w.duration_seconds)+'</span><span class="record-parts">'+esc(w.parts.join('・')||'部位未入力')+'</span>'+ico('next','trailing')+'</button>';
const recordList=(rs,empty='まだ記録がありません')=>rs.length?'<div class="list-card">'+rs.map(recordItem).join('')+'</div>':'<div class="empty">'+empty+'</div>';
function home(){const my=records(), here=my.filter(w=>inRange(w,range));const ranking=[me.id,...friendIds()].map(p=>({p,...sharedTotals(p,rankingRange)})).sort((a,b)=>metric==='minutes'?b.seconds-a.seconds:b.days-a.days);const score=r=>metric==='minutes'?minutes(r.seconds):r.days;ranking.forEach((r,i)=>r.rank=i&&score(r)===score(ranking[i-1])?ranking[i-1].rank:i+1);return header('',false,'<button data-action="nav:profile" aria-label="プロフィール">'+avatar()+'</button>')+'<main class="stack"><section class="card stack"><div class="row between"><div class="row">'+avatar()+'<div><div class="username">'+esc(me.name==='あなた'?'あなた':me.name)+'</div><div class="small">自分の記録</div></div></div>'+rangeTabs(range,'range')+'</div>'+statGrid(calc(here))+'<div class="separator"></div>'+barChart(here,range)+'</section><section class="section"><div class="section-heading"><h2>友達ランキング</h2>'+rangeTabs(rankingRange,'rankrange')+'</div>'+seg([['minutes','時間'],['days','日数']],metric,'metric')+'<div class="leaderboard">'+ranking.map((r,i)=>'<button class="leader '+(r.p===me.id?'self':'')+'" data-action="person:'+r.p+'"><span class="rank '+(r.rank===1?'first':'')+'">'+r.rank+'</span><span class="leader-name">'+esc(r.p===me.id?'あなた':profile(r.p).name)+'</span><span class="metric">'+(metric==='minutes'?showMin(r.seconds):r.days)+'<small>'+(metric==='minutes'?'分':'日')+'</small></span>'+ico('next')+'</button>').join('')+'</div></section></main>'+nav()}
function timer(){const running=Boolean(active);return header('トレーニング計測',false,'')+'<main class="timer-page"><div><div class="small">'+(running?'経過時間':'トレーニング時間')+'</div><div class="timer" id="timer-value">'+timeString(running?Math.max(0,Math.floor((Date.now()-active.started)/1000)):0)+'</div></div><button type="button" class="timer-stop hold-button" data-hold="'+(running?'finish':'start')+'" aria-label="'+(running?'長押しで終了':'長押しで開始')+'"><svg class="hold-ring" viewBox="0 0 156 156" aria-hidden="true" focusable="false"><circle class="hold-track" cx="78" cy="78" r="72"/><circle class="hold-progress" cx="78" cy="78" r="72" pathLength="100"/></svg><span class="hold-content">'+ico(running?'stop':'play')+'<strong>'+(running?'終了':'開始')+'</strong><span class="hold-hint">長押し</span></span></button>'+(running?btn('キャンセル','cancel-timer','secondary'):'')+'</main>'+nav()}
function confirmScreen(){return header(editing?'記録の編集':'記録の確定')+'<main><form class="form" id="record-form"><div class="record-date-display"><div class="small">記録日・自動記録</div><div class="record-date-value">'+ico('calendar')+jpDate(draft.workout_date)+'</div></div><div class="field"><label>トレーニング時間</label><div class="duration-box"><div class="date-card" id="duration-view">'+durationLabel(draft.duration_seconds)+'</div><button type="button" class="icon-btn" data-action="minus-time" aria-label="1分減らす" '+(draft.duration_seconds<=0?'disabled':'')+'>'+ico('minus')+'</button><button type="button" class="icon-btn" data-action="plus-time" aria-label="計測値以内で1分戻す" '+(draft.duration_seconds>=draft.measured_seconds?'disabled':'')+'>'+ico('plus')+'</button></div><p class="field-help">計測時間 '+timeString(draft.measured_seconds)+'・計測時間を超える変更はできません。</p></div><div class="field"><label>鍛えた部位（複数選択可）</label><div class="chip-grid">'+PARTS.map(p=>'<button type="button" data-action="part:'+p+'" class="'+(draft.parts.includes(p)?'active':'')+'" aria-pressed="'+draft.parts.includes(p)+'">'+p+'</button>').join('')+'</div></div><div class="field"><label for="exercises">トレーニング種目（任意）</label><input id="exercises" name="exercises" maxlength="200" placeholder="例：ベンチプレス、プッシュアップ" value="'+esc(draft.exercises)+'"></div><div class="field"><label for="memo">メモ（任意）</label><textarea id="memo" name="memo" maxlength="1000" placeholder="今日のトレーニングについて">'+esc(draft.memo)+'</textarea></div><button class="btn primary wide" type="submit">記録を保存</button></form></main>'}
function historyContent(){const rs=records();const month=calMonth+'-01';const d=dayDate(month), offset=(d.getDay()+6)%7,end=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();const monthly=rs.filter(w=>w.workout_date.startsWith(calMonth));const set=new Set(monthly.map(w=>w.workout_date));const days=Array.from({length:offset},()=>'<span></span>').concat(Array.from({length:end},(_,i)=>{const s=calMonth+'-'+String(i+1).padStart(2,'0');return '<button class="day '+(set.has(s)?'marked ':'')+(s===today()?'today ':'')+(s===selectedDay?'selected':'')+'" data-action="day:'+s+'" aria-label="'+jpDate(s)+(set.has(s)?' 記録あり':'')+'">'+(i+1)+'</button>'}));return '<div class="card stack"><div class="section-heading"><h2>月間記録</h2></div>'+statGrid(calc(monthly),true)+barChart(monthly,'month',month)+'</div><div class="calendar"><div class="calendar-head"><button data-action="month-prev" aria-label="前の月">'+ico('back')+'</button><div class="month-title">'+d.getFullYear()+'年'+(d.getMonth()+1)+'月</div><button data-action="month-next" aria-label="次の月">'+ico('next')+'</button></div><div class="calendar-grid">'+WD.map(v=>'<span class="week-day">'+v+'</span>').join('')+days.join('')+'</div></div><section class="section" data-motion-panel="history-records"><div class="section-heading"><h2>'+(selectedDay?shortDate(selectedDay)+'の記録':'過去の記録')+'</h2>'+(selectedDay?'<button class="btn ghost small-btn" data-action="clear-day">全日</button>':'')+'</div>'+recordList(selectedDay?monthly.filter(w=>w.workout_date===selectedDay):monthly)+'</section>'}
function detail(){const w=workouts.find(x=>x.id===target&&x.owner_id===me.id);if(!w)return header('トレーニング詳細')+'<main><div class="empty">記録が見つかりません</div></main>';const p=profile(w.owner_id),isMe=p.id===me.id,liked=likes.some(l=>l.workout_id===w.id&&l.user_id===me.id),num=likes.filter(l=>l.workout_id===w.id).length;return header('トレーニング詳細')+'<main class="stack"><div class="card stack"><div class="row">'+avatar()+'<div><div class="username">'+esc(isMe?'あなた':p.name)+'</div><div class="handle">@'+esc(p.username)+'</div></div></div><div class="detail-block"><div class="row small">'+ico('calendar')+jpDate(w.workout_date)+'</div><div class="detail-time">'+showMin(w.duration_seconds)+'<small>分'+(w.duration_seconds%60?' '+(w.duration_seconds%60)+'秒':'')+'</small></div></div><div class="detail-block"><div class="row small">'+ico('logo')+'鍛えた部位</div><div class="tags">'+(w.parts.length?w.parts.map(p=>'<span class="tag">'+esc(p)+'</span>').join(''):'<span class="small">未入力</span>')+'</div></div>'+(w.exercises?'<div class="detail-block"><div class="small">トレーニング種目</div><div class="detail-value">'+esc(w.exercises)+'</div></div>':'')+(w.memo?'<div class="detail-block"><div class="small">メモ</div><div class="detail-value">'+esc(w.memo)+'</div></div>':'')+'<div class="detail-block"><button class="like-btn '+(liked?'liked':'')+'" data-action="like:'+w.id+'" '+(isMe?'disabled':'')+' aria-pressed="'+liked+'">'+ico('heart')+'いいね '+num+'</button></div></div>'+(isMe?'<div class="row">'+btn(ico('edit')+'編集','edit-record:'+w.id,'secondary','grow')+btn(ico('trash')+'削除','delete-record:'+w.id,'danger','grow')+'</div>':'')+'</main>'}
function friendsScreen(){const incoming=requests.filter(r=>r.status==='pending'&&r.addressee===me.id),friends=friendIds();return header('友達一覧',false)+'<main class="stack"><div class="list-card"><button class="list-row" data-action="go:search">'+ico('search')+'<span class="grow">友達を検索（ID）</span>'+ico('next','trailing')+'</button><button class="list-row" data-action="go:requests">'+ico('users')+'<span class="grow">友達申請</span>'+(incoming.length?'<span class="badge">'+incoming.length+'件</span>':'')+ico('next','trailing')+'</button></div><section class="section"><div class="section-heading"><h2>友達（'+friends.length+'人）</h2><span class="small friend-today-heading">今日の時間</span></div>'+(friends.length?'<div class="list-card">'+friends.map(p=>{const f=profile(p),sec=friendTodaySeconds(p);return '<button class="list-row" data-action="person:'+f.id+'">'+avatar()+'<div class="grow"><div class="username">'+esc(f.name)+'</div><div class="handle">@'+esc(f.username)+'</div></div><div class="friend-today-row" aria-label="今日のトレーニング '+(sec===null?'未取得':durationLabel(sec))+'">'+friendTodayValue(sec)+'<span class="friend-today-status">'+friendTodayStatus(sec)+'</span></div>'+ico('next','trailing')+'</button>'}).join('')+'</div>':'<div class="empty">ID検索で友達を追加できます。</div>')+'</section></main>'+nav()}
function searchScreen(){let result=searchResult;const found=result?.id,rel=found&&requests.find(r=>[r.requester,r.addressee].includes(me.id)&&[r.requester,r.addressee].includes(found));return header('友達を検索')+'<main class="stack"><form class="form" id="search-form"><div class="field"><label for="friend-id">ユーザーIDで検索</label><input id="friend-id" name="friendId" minlength="1" placeholder="例：kenta" value="'+esc(searchValue)+'" autocomplete="off" autocapitalize="none"></div><button class="btn primary wide" type="submit">'+ico('search')+'検索</button></form>'+(result?'<section class="section" data-motion-panel="search-results"><div class="section-heading"><h2>検索結果</h2></div>'+(found?'<div class="card row">'+avatar()+'<div class="grow"><div class="username">'+esc(result.name)+'</div><div class="handle">@'+esc(result.username)+'</div></div>'+(found===me.id?'<span class="small">自分</span>':rel?'<span class="small">'+(rel.status==='accepted'?'友達':'申請中')+'</span>':btn('申請','request:'+found,'primary','small-btn'))+'</div>':'<div class="empty">該当するユーザーが見つかりません。</div>')+'</section>':'')+'</main>'}
function requestsScreen(){const incoming=requests.filter(r=>r.status==='pending'&&r.addressee===me.id),out=requests.filter(r=>r.status==='pending'&&r.requester===me.id);const list=(rr,incoming)=>rr.length?'<div class="list-card">'+rr.map(r=>{const p=profile(incoming?r.requester:r.addressee);return '<div class="friend-line">'+avatar()+'<div class="grow"><div class="username">'+esc(p.name)+'</div><div class="handle">@'+esc(p.username)+'</div></div>'+(incoming?btn('承認','accept:'+r.id,'primary','small-btn')+btn('拒否','remove-request:'+r.id,'secondary','small-btn'):btn('取消','remove-request:'+r.id,'secondary','small-btn'))+'</div>'}).join('')+'</div>':'<div class="empty">申請はありません。</div>';return header('友達申請')+'<main class="stack">'+seg([['incoming','受信（'+incoming.length+'）'],['outgoing','送信（'+out.length+'）']],requestTab,'requesttab')+'<section class="section" data-motion-panel="requests">'+(requestTab==='incoming'?list(incoming,true):list(out,false))+'</section></main>'}
function profileScreen(isMe){if(!isMe)return friendProfile();const p=me,rs=records(p.id),showHistory=screen==='history';return header(isMe?'マイプロフィール':'友達プロフィール',!isMe,isMe?'<button data-action="go:settings" aria-label="設定">'+ico('settings')+'</button>':'')+'<main class="stack"><div class="profile-head">'+avatar(true)+'<div class="grow"><div class="username">'+esc(isMe&&demo?'あなた':p.name)+'</div><div class="handle">@'+esc(p.username)+(isMe?'<button class="copy-btn" data-action="copy-id" aria-label="ユーザーIDをコピー">'+ico('copy')+'</button>':'')+'</div></div>'+(isMe?btn(ico('edit')+'編集','go:edit-profile','secondary','small-btn'):'')+'</div>'+(isMe?seg([['profile','概要'],['history','履歴']],showHistory?'history':'profile','profiletab'):'')+(showHistory?historyContent():'<div class="card stack"><div class="section-heading"><h2>累計記録</h2></div>'+statGrid(calc(rs),true)+'</div>'+lineChart(rs))+(isMe?'':btn('友達を解除','unfriend:'+p.id,'ghost','wide'))+'</main>'+(isMe?nav():'')}
function friendProfile(){if(!friendIds().includes(target))return header('友達プロフィール')+'<main><div class="empty">友達ではないユーザーの記録は表示できません。</div></main>';const p=profile(target);return header('友達プロフィール')+'<main class="stack"><div class="profile-head">'+avatar(true)+'<div class="grow"><div class="username">'+esc(p.name)+'</div><div class="handle">@'+esc(p.username)+'</div></div></div>'+friendTodayCard(p.id)+'<div class="card stack"><div class="row between"><h2 style="font-size:15px;margin:0">トレーニング記録</h2>'+rangeTabs(friendRange,'friendrange')+'</div>'+statGrid(sharedTotals(p.id,friendRange),true)+'</div><div class="privacy-note">'+ico('lock')+'<span>詳細な記録は本人のみ閲覧できます。</span></div>'+btn('友達を解除','unfriend:'+p.id,'ghost','wide')+'</main>'}
function editProfile(){return header('プロフィール編集')+'<main class="stack"><div style="display:grid;justify-items:center;gap:8px">'+avatar(true)+'</div><form class="form" id="profile-form"><div class="field"><label for="name">ユーザー名</label><input id="name" name="name" maxlength="32" required value="'+esc(me.name)+'"></div><div class="field"><label for="username">ユーザーID</label><input id="username" name="username" minlength="3" maxlength="24" pattern="[a-z0-9_]{3,24}" autocomplete="off" autocapitalize="none" required value="'+esc(me.username)+'"><p class="field-help">半角英小文字・数字・アンダースコア（3〜24文字）</p></div><button class="btn primary wide" type="submit">保存</button></form></main>'}
const pwd=(field='password',placeholder='パスワード')=>'<div class="input-wrap"><input id="'+field+'" name="'+field+'" type="password" minlength="8" autocomplete="'+(screen==='login'?'current-password':'new-password')+'" placeholder="'+placeholder+'" required><button type="button" class="eye" data-action="eye:'+field+'" aria-label="パスワード表示切り替え">'+ico('eye')+'</button></div>';
function authScreen(kind){if(kind==='login')return header('',false)+'<main class="auth">'+brand()+'<h1>ログイン</h1><form class="form" id="login-form"><div class="field"><label for="email">メールアドレス</label><input name="email" id="email" type="email" autocomplete="email" placeholder="you@example.com" required></div><div class="field"><label for="password">パスワード</label>'+pwd()+'</div><button class="btn primary wide" type="submit">ログイン</button></form>'+((cfg.googleEnabled||!remote)?'<div class="or">または</div>'+btn('Googleでログイン','google','secondary','wide'):'')+'<button class="auth-link" data-action="go:reset">パスワードを忘れた場合</button><button class="auth-link" data-action="go:signup">アカウント作成</button>'+(remote?(!mailReady?'<div class="demo-note">メールによる新規登録・再設定は準備中です。</div><a class="auth-link" href="?demo=1">デモ版を見る</a>':''):'<div class="demo-note">デモ版のため、実際のアカウント登録・認証は行いません。</div>'+btn('デモを続ける','demo','secondary','wide'))+'</main>';
if(kind==='signup'||kind==='onboarding')return header(kind==='onboarding'?'プロフィール作成':'アカウント作成',kind!=='onboarding')+'<main class="auth">'+brand()+'<form class="form" id="signup-form"><div class="field"><label for="name">ユーザー名</label><input id="name" name="name" placeholder="例：たろう" maxlength="32" required></div><div class="field"><label for="username">ユーザーID</label><input id="username" name="username" minlength="3" maxlength="24" pattern="[a-z0-9_]{3,24}" autocapitalize="none" placeholder="taro" required><p class="field-help">半角英小文字・数字・アンダースコア</p></div>'+(kind==='signup'?'<div class="field"><label for="email">メールアドレス</label><input id="email" name="email" type="email" required placeholder="you@example.com"></div><div class="field"><label for="password">パスワード</label>'+pwd('password','8文字以上')+'</div>':'')+'<button class="btn primary wide" type="submit">'+(kind==='onboarding'?'プロフィールを作成':'アカウントを作成')+'</button></form>'+(remote?'':'<div class="demo-note">デモ版では新規アカウントは作成されません。</div>')+'</main>';
return header('パスワード再設定')+'<main class="auth">'+brand()+'<p class="privacy">'+(kind==='new-password'?'新しいパスワードを設定してください。':'登録済みのメールアドレスに再設定用リンクを送信します。')+'</p><form class="form" id="reset-form">'+(kind==='new-password'?'<div class="field"><label for="password">新しいパスワード</label>'+pwd()+'</div>':'<div class="field"><label for="email">メールアドレス</label><input name="email" id="email" type="email" placeholder="you@example.com" required></div>')+'<button class="btn primary wide" type="submit">'+(kind==='new-password'?'更新':'確認メールを送信')+'</button></form></main>'}
function settings(){return header('設定')+'<main class="stack"><section class="section"><h2 style="font-size:14px;margin:0">アカウント</h2><div class="list-card"><button class="list-row" data-action="go:change-email">'+ico('mail')+'<div class="grow">メールアドレス<div class="small">'+esc(user?.email||'未接続（デモ）')+'</div></div>'+ico('next','trailing')+'</button><button class="list-row" data-action="go:change-password">'+ico('lock')+'<span class="grow">パスワード変更</span>'+ico('next','trailing')+'</button></div></section><section class="section"><h2 style="font-size:14px;margin:0">アプリ</h2><div class="list-card"><button class="list-row" data-action="go:privacy">'+ico('shield')+'<span class="grow">プライバシー</span>'+ico('next','trailing')+'</button>'+hapticSettingsRow()+'</div></section><section class="section"><h2 style="font-size:14px;margin:0">その他</h2><div class="list-card"><button class="list-row" data-action="logout">'+ico('logout')+'<span class="grow">ログアウト</span></button><button class="list-row" data-action="delete-account">'+ico('trash')+'<span class="grow">アカウントを削除</span></button></div></section>'+(demo?'<div class="demo-note">現在は端末内のデモデータで動作中です。実際に友達と共有するにはSupabaseとの接続が必要です。</div>':'')+'</main>'}
function changes(kind){const email=kind==='change-email';return header(email?'メールアドレス変更':'パスワード変更')+'<main><form class="form" id="change-form"><div class="field"><label>'+ (email?'新しいメールアドレス':'新しいパスワード')+'</label>'+(email?'<input type="email" name="email" required placeholder="you@example.com">':pwd())+'</div><button class="btn primary wide" type="submit">変更</button></form></main>'}
function privacyScreen(){return header('プライバシー')+'<main class="privacy"><h2>記録の公開範囲</h2><p>トレーニングの詳細（日付、種目、部位、メモ、個別の時間）は本人だけが閲覧できます。承認済みの友達には今日の合計時間と、今週・今月の合計時間・日数だけが共有されます。ユーザーIDを知っている利用者は、友達申請のためにユーザー名とIDを検索できます。</p><h2>デモモード</h2><p>デモ記録はこのブラウザのローカルストレージに保存されます。別の端末とは同期されません。</p><h2>データ管理</h2><p>自分の記録を編集・削除できます。友達関係を解除すると、新たに相手の集計情報へアクセスできなくなります。</p></main>'}
// A shared, short motion language for non-navigation content. Animate only real changes.
const MOTION_EASE='cubic-bezier(.2,.8,.3,1)', MOTION_SPRING='cubic-bezier(.18,1.25,.36,1)';
const motionEnabled=()=>!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const motionList=(el,selector)=>Array.from(el?.querySelectorAll?.(selector)||[]);
let lastMotionView=null;
const motionViewKey=()=>({screen:screen==='timer'?'measure':screen,target:target??null});
function playEffect(el,frames,options={}){
  if(!el?.animate||!motionEnabled())return null;
  try{return el.animate(frames,{duration:230,easing:MOTION_EASE,...options})}catch{return null}
}
function relativeBox(parent,child){
  const p=parent.getBoundingClientRect(),c=child.getBoundingClientRect();
  return {left:c.left-p.left-parent.clientLeft,top:c.top-p.top-parent.clientTop,width:c.width,height:c.height};
}
function captureMotion(){
  const prev={view:lastMotionView,toggles:new Map(),leaders:new Map(),numbers:[],charts:[],selected:new Map(),panels:new Map(),month:null};
  for(const group of motionList(app,'[data-motion-toggle]')){
    const active=group.querySelector('button.active'),pill=group.querySelector('.motion-pill');
    if(active)prev.toggles.set(group.dataset.motionToggle,{action:active.dataset.action,box:relativeBox(group,group.classList.contains('motion-ready')?pill:active)});
  }
  for(const row of motionList(app,'.leader'))prev.leaders.set(row.dataset.action,{top:row.getBoundingClientRect().top,metric:row.querySelector('.metric')?.textContent});
  prev.numbers=motionList(app,'.stat-num,#duration-view,.detail-time').map(el=>el.textContent);
  prev.charts=motionList(app,'.chart-wrap').map(el=>({label:el.querySelector('[role="img"]')?.getAttribute('aria-label'),heights:motionList(el,'.bar').map(b=>b.getBoundingClientRect().height)}));
  for(const el of motionList(app,'.day,.chip-grid button,.like-btn'))prev.selected.set(el.dataset.action,el.classList.contains('active')||el.classList.contains('selected')||el.classList.contains('liked'));
  for(const el of motionList(app,'[data-motion-panel]'))prev.panels.set(el.dataset.motionPanel,el.textContent);
  prev.month=app.querySelector?.('.month-title')?.textContent??null;
  return prev;
}
function playToggles(prev){
  for(const group of motionList(app,'[data-motion-toggle]')){
    const active=group.querySelector('button.active'),pill=group.querySelector('.motion-pill');
    if(!active||!pill)continue;
    const box=relativeBox(group,active),old=prev.toggles.get(group.dataset.motionToggle);
    for(const key of ['left','top','width','height'])pill.style[key]=box[key]+'px';
    group.classList.add('motion-ready');
    if(old){
      const delta=old.box.left-box.left,scale=old.box.width/Math.max(1,box.width);
      if(old.action===active.dataset.action&&Math.abs(delta)<1&&Math.abs(scale-1)<.02)continue;
      playEffect(pill,[{transform:`translateX(${delta}px) scaleX(${scale})`},{transform:'translateX(0) scaleX(1)'}],{duration:280,easing:MOTION_SPRING});
    }
  }
}
function playCharts(prev,sameView){
  motionList(app,'.chart-wrap').forEach((chart,i)=>{
    const label=chart.querySelector('[role="img"]')?.getAttribute('aria-label'),old=sameView?prev.charts[i]:null;
    if(old?.label===label)return;
    const bars=motionList(chart,'.bar');
    bars.forEach((bar,j)=>{
      const height=bar.getBoundingClientRect().height;
      const from=old?.heights.length===bars.length?old.heights[j]/Math.max(1,height):.08;
      if(Math.abs(from-1)>.02)playEffect(bar,[{transform:`scaleY(${Math.max(.02,from)})`},{transform:'scaleY(1)'}],{duration:340,delay:Math.min(65,j*13),easing:MOTION_EASE});
      playEffect(bar.previousElementSibling,[{opacity:.28,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,delay:Math.min(80,j*12)});
    });
    const line=chart.querySelector('.linechart polyline');
    if(line){
      playEffect(line,[{strokeDasharray:'1',strokeDashoffset:'1'},{strokeDasharray:'1',strokeDashoffset:'0'}],{duration:380,easing:MOTION_EASE});
      motionList(chart,'.linechart circle,.linechart text').forEach((el,j)=>playEffect(el,[{opacity:.05},{opacity:1}],{duration:185,delay:95+Math.min(85,j*9)}));
    }
  });
}
function playViewMotion(prev){
  const next=motionViewKey(),sameView=prev.view?.screen===next.screen&&prev.view?.target===next.target;
  lastMotionView=next;
  playToggles(prev);
  if(!motionEnabled())return;
  // Page changes are immediate. Keep feedback local to the charts and interactions.
  playCharts(prev,sameView);
  if(!sameView)return;
  motionList(app,'.stat-num,#duration-view,.detail-time').forEach((el,i)=>{
    if(prev.numbers[i]!==undefined&&prev.numbers[i]!==el.textContent)playEffect(el,[{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:215,easing:MOTION_EASE});
  });
  for(const row of motionList(app,'.leader')){
    const old=prev.leaders.get(row.dataset.action);
    if(!old)continue;
    const delta=old.top-row.getBoundingClientRect().top;
    if(Math.abs(delta)>2)playEffect(row,[{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:330,easing:MOTION_SPRING});
    const metricEl=row.querySelector('.metric');
    if(old.metric!==metricEl?.textContent)playEffect(metricEl,[{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:210});
  }
  for(const el of motionList(app,'.day,.chip-grid button,.like-btn')){
    const now=el.classList.contains('active')||el.classList.contains('selected')||el.classList.contains('liked');
    if(prev.selected.has(el.dataset.action)&&prev.selected.get(el.dataset.action)!==now)playEffect(el,[{transform:'scale(.92)'},{transform:now?'scale(1.055)':'scale(1.01)',offset:.55},{transform:'scale(1)'}],{duration:240});
  }
  for(const el of motionList(app,'[data-motion-panel]')){
    if(prev.panels.get(el.dataset.motionPanel)!==el.textContent)playEffect(el,[{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:230});
  }
  const month=app.querySelector?.('.month-title');
  if(month&&prev.month!==null&&prev.month!==month.textContent){
    playEffect(month,[{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}]);
    playEffect(app.querySelector('.calendar-grid'),[{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:240});
  }
}
window.addEventListener('resize',()=>{
  for(const group of motionList(app,'[data-motion-toggle]')){
    const active=group.querySelector('button.active'),pill=group.querySelector('.motion-pill');
    if(!active||!pill)continue;
    const box=relativeBox(group,active);for(const k of ['left','top','width','height'])pill.style[k]=box[k]+'px';
  }
});
function render(){if(!app)return;const previousMotion=captureMotion();app.className='app '+(currentNav()?'has-nav':'');let out;switch(screen){case'home':out=home();break;case'measure':case'timer':out=timer();break;case'confirm':out=draft?confirmScreen():home();break;case'history':out=profileScreen(true);break;case'detail':out=detail();break;case'friends':out=friendsScreen();break;case'search':out=searchScreen();break;case'requests':out=requestsScreen();break;case'profile':out=profileScreen(true);break;case'friend-profile':out=profileScreen(false);break;case'edit-profile':out=editProfile();break;case'settings':out=settings();break;case'privacy':out=privacyScreen();break;case'change-email':case'change-password':out=changes(screen);break;case'login':case'signup':case'reset':case'new-password':case'onboarding':out=authScreen(screen);break;default:out='<main class="loading">読み込み中…</main>'}renderView(out);playViewMotion(previousMotion)}
function go(s,t=null,replace=false){if(!replace)history.push({screen,target});screen=s;target=t;render();window.scrollTo({top:0,behavior:'instant'})}
function back(){if(screen==='confirm'&&draft&&!editing){showDialog('記録を破棄しますか？','この計測結果は保存されません。',()=>{draft=null;save('pending',null);screen='measure';history=[];render()});return}if(screen==='confirm'&&editing){draft=null;editing=null}const h=history.pop();screen=h?.screen||'home';target=h?.target||null;render();window.scrollTo({top:0,behavior:'instant'})}
function toast(t){const el=$('#toast');el.className='toast';el.textContent=t;clearTimeout(toastTimer);el.getAnimations?.().forEach(a=>a.cancel());playEffect(el,[{opacity:0,transform:'translate(-50%,8px) scale(.96)'},{opacity:1,transform:'translate(-50%,0) scale(1)'}],{duration:245,easing:MOTION_SPRING});toastTimer=setTimeout(()=>{if(motionEnabled()&&el.animate){playEffect(el,[{opacity:1,transform:'translate(-50%,0) scale(1)'},{opacity:0,transform:'translate(-50%,6px) scale(.98)'}],{duration:160,fill:'forwards'});toastTimer=setTimeout(()=>{el.textContent='';el.getAnimations?.().forEach(a=>a.cancel())},160)}else el.textContent=''},3240)}
function showDialog(title,message,onYes,yes='確認',no='キャンセル'){const el=$('#dialog');el.hidden=false;el.innerHTML='<div class="dialog" role="alertdialog" aria-modal="true" aria-label="'+esc(title)+'"><h2>'+esc(title)+'</h2><p>'+esc(message)+'</p><div class="dialog-actions"><button class="btn secondary" id="dlg-no">'+esc(no)+'</button><button class="btn primary" id="dlg-yes">'+esc(yes)+'</button></div></div>';$('#dlg-no').onclick=()=>el.hidden=true;$('#dlg-yes').onclick=()=>{el.hidden=true;onYes()};$('#dlg-no').focus()}
function updateDraft(){if(screen==='confirm'&&draft){const ex=$('#exercises'),m=$('#memo');if(ex)draft.exercises=ex.value;if(m)draft.memo=m.value;if(!editing)save('pending',draft)}}
const err=e=>{const msg={invalid_credentials:'メールアドレスまたはパスワードが違います',email_not_confirmed:'確認メールを開いてからログインしてください',user_already_exists:'すでに登録されているメールアドレスです',over_email_send_rate_limit:'時間をおいてから再試行してください',weak_password:'より強いパスワードを設定してください','23505':'このユーザーIDはすでに使われています'};toast(msg[e?.code]||e?.message||String(e))};const assertResult=r=>{if(r.error)throw r.error;return r.data};
async function allRows(table,order){let out=[];for(let i=0;;i+=1000){let q=client.from(table).select('*');for(const key of order)q=q.order(key);const page=assertResult(await q.range(i,i+999))||[];out.push(...page);if(page.length<1000)break}return out}async function loadFriendToday(){
  try{const r=await client.rpc('get_friend_training_today');return Array.isArray(r.data)&&!r.error?r.data:[]}
  catch{return []}
}
async function syncRemote(){if(!client||!user)return;const caller=user.id;const [p,fs,ws,ls,stats,todayStats]=await Promise.all([allRows('profiles',['id']),allRows('friendships',['id']),allRows('workouts',['id']),allRows('likes',['workout_id','user_id']),client.rpc('get_friend_training_totals'),loadFriendToday()]);if(user?.id!==caller)return;profiles=p;requests=fs;workouts=ws.filter(w=>w.owner_id===caller);likes=ls;friendStats=assertResult(stats)||[];friendTodayStats=todayStats;me=profiles.find(p=>p.id===caller)||null}
async function mutation(fn){if(busy)return;busy=true;try{await fn();persist();render()}catch(e){err(e)}finally{busy=false}}
function start(button){
  if(active)return;
  // Persist the start at the exact moment the hold succeeds, independent of the visual feedback.
  active={started:Date.now(),workout_date:today(),owner_id:me.id};save('active',active);
  if(!button||!button.isConnected){go('timer');return}
  button.classList.add('hold-complete');button.disabled=true;
  button.setAttribute('aria-label','計測を開始しました');
  const content=button.querySelector('.hold-content');
  if(content)content.innerHTML=ico('check')+'<strong>開始</strong>';
  setTimeout(()=>{if(button.isConnected&&['measure','timer'].includes(screen))go('timer')},340);
}
function finish(endedAt=Date.now()){if(!active)return;const seconds=Math.max(0,Math.floor((endedAt-active.started)/1000));draft={id:id(),owner_id:me.id,workout_date:active.workout_date,duration_seconds:seconds,measured_seconds:seconds,parts:[],exercises:'',memo:'',created_at:new Date().toISOString()};active=null;save('active',null);save('pending',draft);history=[];go('confirm')}
async function searchUser(q){searchValue=q.trim().replace(/^@/,'').toLowerCase();if(!searchValue)return;try{searchResult=demo?(profiles.find(p=>p.username===searchValue)||{}):((assertResult(await client.rpc('find_user_by_id',{query_id:searchValue}))||[])[0]||{});render()}catch(e){err(e)}}
async function changeRequest(action,x){return mutation(async()=>{const r=requests.find(f=>f.id===x);if(action==='request'){if(!searchResult?.id||searchResult.id!==x)return;if(demo)requests.push({id:id(),requester:me.id,addressee:x,status:'pending'});else{assertResult(await client.rpc('send_friend_request',{other_id:x}));await syncRemote()}toast('友達申請を送信しました');haptic('success')}else if(action==='accept'){if(!r)return;if(demo)r.status='accepted';else{assertResult(await client.rpc('accept_friend_request',{request_id:x}));await syncRemote()}toast('友達を追加しました');haptic('success')}else if(action==='remove-request'){if(demo)requests=requests.filter(r=>r.id!==x);else{assertResult(await client.rpc('remove_friendship',{request_id:x}));await syncRemote()}toast('申請を取り消しました')}else if(action==='unfriend'){const rel=requests.find(r=>r.status==='accepted'&&[r.requester,r.addressee].includes(x));if(!rel)return;if(demo)requests=requests.filter(r=>r.id!==rel.id);else{assertResult(await client.rpc('remove_friendship',{request_id:rel.id}));await syncRemote()}go('friends',null,true)}})}
async function like(rid){return mutation(async()=>{const w=workouts.find(w=>w.id===rid);if(!w||w.owner_id===me.id)return;const old=likes.find(l=>l.workout_id===rid&&l.user_id===me.id);if(demo){if(old)likes=likes.filter(l=>l!==old);else likes.push({workout_id:rid,user_id:me.id})}else{if(old)assertResult(await client.from('likes').delete().eq('workout_id',rid).eq('user_id',me.id));else assertResult(await client.from('likes').insert({workout_id:rid,user_id:me.id}));await syncRemote()}})}
async function delRecord(rid){return mutation(async()=>{if(demo){workouts=workouts.filter(w=>w.id!==rid);likes=likes.filter(l=>l.workout_id!==rid)}else{assertResult(await client.from('workouts').delete().eq('id',rid));await syncRemote()}go('history',null,true);toast('記録を削除しました')})}
async function logout(){if(demo){screen='login';history=[];render();return}try{assertResult(await client.auth.signOut());active=null;draft=null;save('active',null);save('pending',null);me=null;user=null;screen='login';history=[];render()}catch(e){err(e)}}
// A deliberate 900 ms hold prevents unintended starts and finishes.
const HOLD_MS=900;let holdState=null;
function cancelHold(){if(!holdState)return;clearTimeout(holdState.timeout);holdState.button.classList.remove('holding');holdState=null}
function completeHold(action,button){if(!['measure','timer'].includes(screen))return;if(action==='start'&&!active){haptic('hold');start(button);return}if(action==='finish'&&active){haptic('hold');const stoppedAt=Date.now();showDialog('トレーニングを終了しますか？','終了すると、記録の確定画面へ進みます。',()=>finish(stoppedAt),'終了する','計測を続ける')}}
function beginHold(button,kind,pointer){if(button.disabled)return;cancelHold();const action=button.dataset.hold;holdState={button,kind,pointer,timeout:null};button.style.setProperty('--hold-duration',HOLD_MS+'ms');button.classList.add('holding');haptic('tap');holdState.timeout=setTimeout(()=>{if(holdState?.button!==button)return;cancelHold();if(!button.isConnected)return;completeHold(action,button)},HOLD_MS)}
app.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-hold]');if(!b||b.disabled||e.isPrimary===false||e.button!==0)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}beginHold(b,'pointer',e.pointerId)});
app.addEventListener('pointermove',e=>{if(!holdState||holdState.kind!=='pointer'||holdState.pointer!==e.pointerId)return;const r=holdState.button.getBoundingClientRect();if(e.clientX<r.left-8||e.clientX>r.right+8||e.clientY<r.top-8||e.clientY>r.bottom+8)cancelHold()});
app.addEventListener('pointerup',e=>{if(holdState?.kind==='pointer'&&holdState.pointer===e.pointerId){cancelHold();toast('長押しで操作してください')}});
app.addEventListener('pointercancel',cancelHold);app.addEventListener('lostpointercapture',cancelHold);app.addEventListener('contextmenu',e=>{if(e.target.closest('[data-hold]'))e.preventDefault()});
app.addEventListener('keydown',e=>{const b=e.target.closest('[data-hold]');if(b&&[' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)beginHold(b,'keyboard',e.key)}});
app.addEventListener('keyup',e=>{if(holdState?.kind==='keyboard'&&holdState.pointer===e.key){e.preventDefault();cancelHold();toast('長押しで操作してください')}});
app.addEventListener('focusout',e=>{if(holdState?.kind==='keyboard'&&holdState.button===e.target)cancelHold()});window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()});
app.addEventListener('input',e=>{if(screen==='confirm')updateDraft()});
app.addEventListener('click',async e=>{if(e.target.closest('[data-hold]')){e.preventDefault();return}const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const [a,...parts]=b.dataset.action.split(':'),v=parts.join(':');if(a==='nav'||a==='profiletab'){history=[];go(v,null,true)}else if(a==='go'){if(remote&&!mailReady&&['signup','reset','change-email'].includes(v)){toast('メール認証の準備中です');return}if(v==='requests')requestTab='incoming';go(v)}else if(a==='requesttab'){requestTab=v;render()}else if(a==='friendrange'){friendRange=v;render()}else if(a==='overviewperiod'){overviewPeriod=v;render()}else if(a==='toggle-haptics')toggleHaptics();else if(a==='back')back();else if(a==='range'){range=v;render()}else if(a==='rankrange'){rankingRange=v;render()}else if(a==='metric'){metric=v;render()}else if(a==='person'){if(v===me.id)go('profile');else if(friendIds().includes(v)){friendRange=screen==='home'?rankingRange:'week';go('friend-profile',v)}}else if(a==='cancel-timer')showDialog('計測をキャンセルしますか？','今の計測時間は保存されません。',()=>{active=null;save('active',null);history=[];go('measure',null,true)},'計測を破棄','計測を続ける');else if(a==='part'){updateDraft();draft.parts=draft.parts.includes(v)?draft.parts.filter(x=>x!==v):[...draft.parts,v];if(!editing)save('pending',draft);render()}else if(a==='minus-time'||a==='plus-time'){updateDraft();draft.duration_seconds=Math.max(0,Math.min(draft.measured_seconds,draft.duration_seconds+(a==='minus-time'?-60:60)));if(!editing)save('pending',draft);render()}else if(a==='month-prev'||a==='month-next'){const d=dayDate(calMonth+'-01');d.setMonth(d.getMonth()+(a==='month-prev'?-1:1));calMonth=localDate(d).slice(0,7);selectedDay=null;render()}else if(a==='day'){selectedDay=selectedDay===v?null:v;render()}else if(a==='clear-day'){selectedDay=null;render()}else if(a==='detail')go('detail',v);else if(a==='edit-record'){const w=workouts.find(w=>w.id===v&&w.owner_id===me.id);if(w){editing=v;draft={...w,parts:[...w.parts]};go('confirm')}}else if(a==='delete-record')showDialog('記録を削除しますか？','この操作は取り消せません。',()=>delRecord(v),'削除');else if(a==='like')await like(v);else if(['request','accept','remove-request'].includes(a))await changeRequest(a,v);else if(a==='unfriend')showDialog('友達を解除しますか？','相手のトレーニング記録は閲覧できなくなります。',()=>changeRequest(a,v),'解除');else if(a==='copy-id'){try{await navigator.clipboard.writeText(me.username);toast('ユーザーIDをコピーしました')}catch{const el=document.createElement('textarea');el.value=me.username;document.body.append(el);el.select();try{document.execCommand('copy')?toast('ユーザーIDをコピーしました'):toast('コピーできませんでした')}finally{el.remove()}}}else if(a==='eye'){const input=document.getElementById(v);input.type=input.type==='password'?'text':'password'}else if(a==='demo'){if(!me)seedDemo();history=[];go('home',null,true)}else if(a==='logout')showDialog('ログアウトする？','保存済みの記録は残ります。',logout,'ログアウト');else if(a==='delete-account'){showDialog(demo?'デモデータを削除しますか？':'アカウントを削除しますか？',demo?'この端末の記録をリセットします。':'プロフィール、記録、友達関係を完全に削除します。',()=>mutation(async()=>{if(demo){for(const k of ['profile','workouts','requests','likes','active','pending'])localStorage.removeItem('tomove-'+k);seedDemo();active=null;draft=null;screen='login';persist();history=[];toast('デモデータをリセットしました')}else{assertResult(await client.rpc('delete_my_account'));await client.auth.signOut();user=null;me=null;screen='login';history=[];toast('アカウントを削除しました')}}),'削除')}else if(a==='google'){if(!remote){toast('デモ版ではGoogle認証は接続されていません');return}try{assertResult(await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}}))}catch(e){err(e)}}});
app.addEventListener('submit',e=>{e.preventDefault();const form=e.target, f=Object.fromEntries(new FormData(form));if(form.id==='search-form'){searchUser(f.friendId);return}mutation(async()=>{if(form.id==='record-form'){updateDraft();if(draft.duration_seconds<1){toast('トレーニング時間が0秒です');return}if(!draft.parts.length){toast('部位を1つ以上選んでください');return}const record={...draft,exercises:f.exercises.trim(),memo:f.memo.trim()};if(demo){if(editing)workouts=workouts.map(w=>w.id===editing?record:w);else workouts.unshift(record)}else{const payload={owner_id:me.id,workout_date:record.workout_date,duration_seconds:record.duration_seconds,measured_seconds:record.measured_seconds,parts:record.parts,exercises:record.exercises,memo:record.memo};if(editing){delete payload.measured_seconds;delete payload.workout_date;delete payload.owner_id;assertResult(await client.from('workouts').update(payload).eq('id',editing))}else assertResult(await client.from('workouts').insert(payload));await syncRemote()}const wasEditing=editing;draft=null;editing=null;save('pending',null);history=[];go(wasEditing?'history':'home',null,true);toast('記録を保存しました');haptic('success')}
else if(form.id==='profile-form'){const name=f.name.trim(),username=f.username.trim().toLowerCase();if(!name){toast('ユーザー名を入力してください');return}if(demo){if(profiles.some(p=>p.id!==me.id&&p.username===username)){toast('このIDは既に使用されています');return}me={...me,name,username};profiles=profiles.map(p=>p.id===me.id?me:p)}else{assertResult(await client.from('profiles').update({name,username}).eq('id',me.id));await syncRemote()}back();toast('プロフィールを更新しました');haptic('success')}
else if(!remote){toast('デモ版です。実際の認証はまだ接続されていません')}
else if(form.id==='login-form'){const data=assertResult(await client.auth.signInWithPassword({email:f.email,password:f.password}));user=data.user;await syncRemote();restoreOwnedDraft();history=[];go(me?(draft?'confirm':active?'timer':'home'):'onboarding',null,true)}
else if(form.id==='signup-form'){if(screen==='onboarding'){assertResult(await client.from('profiles').insert({id:user.id,name:f.name.trim(),username:f.username.trim()}));await syncRemote();history=[];go('home',null,true)}else{const data=assertResult(await client.auth.signUp({email:f.email,password:f.password,options:{data:{name:f.name.trim(),username:f.username.trim()},emailRedirectTo:location.origin+location.pathname}}));if(data.session){user=data.user;await syncRemote();if(!me){assertResult(await client.from('profiles').insert({id:user.id,name:f.name.trim(),username:f.username.trim()}));await syncRemote()}history=[];go('home',null,true)}else{toast('確認メールを確認してください');go('login',null,true)}}}
else if(form.id==='reset-form'){if(screen==='new-password'){assertResult(await client.auth.updateUser({password:f.password}));await client.auth.signOut();screen='login';toast('パスワードを更新しました')}else{assertResult(await client.auth.resetPasswordForEmail(f.email,{redirectTo:location.origin+location.pathname}));toast('再設定メールを送信しました')}}
else if(form.id==='change-form'){assertResult(await client.auth.updateUser(screen==='change-email'?{email:f.email}:{password:f.password}));toast(screen==='change-email'?'確認メールをご確認ください':'パスワードを変更しました');back()}})});
setInterval(()=>{if((screen==='timer'||screen==='measure')&&active){const el=$('#timer-value');if(el)el.textContent=timeString(Math.max(0,Math.floor((Date.now()-active.started)/1000))) }},250);
function restoreOwnedDraft(){active=load('active',null);draft=load('pending',null);if(!me||active?.owner_id!==me.id)active=null;if(!me||draft?.owner_id!==me.id)draft=null;editing=null;}
async function init(){if(!remote){seedDemo();draft=load('pending',null);if(draft){screen='confirm'}else if(active){screen='timer'}render();return}demo=false;app.innerHTML='<main class="loading">読み込み中…</main>';try{const sdk=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');client=sdk.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);const recovery=location.hash.includes('type=recovery');const data=assertResult(await client.auth.getSession());user=data.session?.user||null;if(user){await syncRemote();if(recovery){screen='new-password'}else if(!me){const m=user.user_metadata||{};if(m.name&&/^[a-z0-9_]{3,24}$/.test(m.username||'')){const result=await client.from('profiles').insert({id:user.id,name:m.name.trim(),username:m.username});if(!result.error)await syncRemote()}screen=me?'home':'onboarding'}else{restoreOwnedDraft();screen=draft?'confirm':active?'timer':'home'}}else{active=null;draft=null;screen='login'}render();client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'){user=session?.user||null;screen='new-password';render()}else if(event==='SIGNED_OUT'){user=null;me=null;active=null;draft=null;editing=null;profiles=[];workouts=[];requests=[];likes=[];friendStats=[];friendTodayStats=[];searchResult=null;history=[];screen='login';render()}})}catch(e){app.innerHTML='<main class="stack"><div class="empty">Supabaseに接続できませんでした。</div>'+btn('再読み込み','retry','secondary','wide')+'</main>';app.querySelector('[data-action=retry]').onclick=()=>location.reload();err(e)}}
init();
let syncing=false;async function refreshRemote(){if(!remote||!user||busy||syncing||!['home','friends','requests','profile','friend-profile','history','detail'].includes(screen))return;syncing=true;try{await syncRemote();if(!me)return;if(screen==='friend-profile'&&!friendIds().includes(target)){screen='friends';target=null}if(screen==='detail'&&!workouts.find(w=>w.id===target)){screen='home';target=null}if(['home','friends','requests','profile','friend-profile','history','detail'].includes(screen))render()}catch(e){console.warn('TOMOVE sync failed',e.message)}finally{syncing=false}}
window.addEventListener('focus',refreshRemote);setInterval(refreshRemote,60000);
