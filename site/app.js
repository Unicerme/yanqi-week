const $=id=>document.getElementById(id);
const periods='08:30 09:20 10:25 11:15 13:30 14:20 15:25 16:15 17:05 18:30 19:20 20:15 21:05'.split(' ');
const stamp=()=>new Date(Date.now()+28800000).toISOString().slice(0,16).replace('T',' ');
const add=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const monday=d=>add(d,-((new Date(d).getUTCDay()+6)%7));
const slug=e=>encodeURIComponent(e.start+'|'+e.title);
const date=e=>e.start.slice(0,10),last=e=>(e.end||e.start).slice(0,10);
const exact=e=>/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(e.deadline);
const escape=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const time=e=>e.start+(e.end&&e.end!==e.start?' – '+(last(e)===date(e)&&e.end.length>10?e.end.slice(11):e.end):'');
let today=stamp().slice(0,10),mon=monday(today),events=[],info='',opened;
function tone(e){
 if(e.deadline==='无需预约')return 'green';
 if(!exact(e))return /线上/.test(e.place)?'iris':/雁栖湖/.test(e.place)?'sea':'sky';
 const h=(Date.parse(e.deadline.replace(' ','T')+'+08:00')-Date.now())/3600000;
 return h<=0?'past':h<=12?'red':h<=24?'orange':h<=48?'yellow':'green';
}
function short(e){
 const title=e.title.replace(/^第.+?期\s*·\s*/,'').split(' · ')[0].split('｜').at(-1).replace(/系列讲座$/,'').replace(/[“”"]/g,'');
 if(title.includes('ANSO-BIDI'))return 'ANSO-BIDI '+title.split(' ')[1];
 return title.replace('天文学术报告会','天文报告').replace(/讲座 青年学者论坛/,'讲座')
  .replace(/^国家重点研发计划项目/,'项目').replace(/^果壳(?=冰乐园|鹊桥)/,'')
  .replace(/之旅（(.+?)期）$/,' · $1期').replace(/四天三晚之旅$/,'四日游');
}
function show(items){
 opened=items;let html='';
 if(!items)html=info;
 else if(items.length>1)html='<h2>同一时段的活动</h2>'+items.map((e,i)=>`<button class="choice ${tone(e)}" data-choice="${i}">${escape(e.title)}<small>${escape(time(e))} · 截止 ${escape(e.deadline)}</small></button>`).join('');
 else {
  const e=items[0],u=e.wechat||e.url;
  const line=(k,v)=>v?`<dt>${k}</dt><dd>${escape(v)}</dd>`:'';
  html=`<h2 class="${tone(e)}">${escape(e.title)}</h2><dl>${line('活动时间',time(e))}${line('时间说明',e.timeNote)}${line('地点',e.place)}<dt>报名截止</dt><dd><span class="tag ${tone(e)}">${escape(e.deadline||'未注明')}${tone(e)==='past'?' 已截止':''}</span></dd>${line('参与对象',e.audience)}${line('报名方式',e.booking)}${line('来源',e.source)}</dl>`;
  if(/^https:\/\//.test(u))html+=`<a href="${escape(u)}" target="_blank" rel="noopener noreferrer">${u.startsWith('https://mp.weixin.qq.com/')?'微信原文':'查看原文'} ↗</a>`;
  if(/^https:\/\/mp\.weixin\.qq\.com\/s[/?]/.test(e.notice))html+=`<a href="${escape(e.notice)}" target="_blank" rel="noopener noreferrer">改期通知 ↗</a>`;
  for(const link of (e.alsoUrls||'').split('\n'))if(/^https:\/\/mp\.weixin\.qq\.com\/s[/?]/.test(link))html+=`<a class="other" href="${escape(link)}" target="_blank" rel="noopener noreferrer">同一活动的其他推文 ↗</a>`;
 }
 $('body').innerHTML=html;
 $('sheet').scrollTop=0;
 if(!$('sheet').open)$('sheet').showModal();
}
$('body').onclick=e=>{const b=e.target.closest('[data-choice]');if(b)show([opened[+b.dataset.choice]])};
$('close').onclick=()=>$('sheet').close();
$('sheet').onclick=e=>{const r=$('sheet').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('sheet').close()};
$('sheet').onclose=()=>{opened=null;if(location.hash)history.replaceState(null,'',location.pathname+location.search)};
$('about').onclick=()=>show(null);
function render(){
 const days=Array.from({length:7},(_,i)=>add(mon,i));
 $('range').textContent=mon.slice(5).replace('-','.')+' – '+days[6].slice(5).replace('-','.');
 const grid=$('grid');grid.replaceChildren();
 function tile(col,row,w,h,cls,html,items){
  const n=document.createElement(items?'button':'div');n.className=cls;n.innerHTML=html;
  n.style.gridArea=`${row}/${col}/span ${h}/span ${w}`;
  if(items){n.onclick=()=>show(items);n.title=items.map(e=>e.title+' · '+time(e)).join('\n');n.setAttribute('aria-label',n.title)}
  grid.append(n);
 }
 const rows=events.filter(e=>date(e)<=days[6]&&last(e)>=mon),bars=rows.filter(e=>date(e)!==last(e)||e.start.length<16),lanes=[];
 for(const e of bars){
  let col=Math.max(0,days.indexOf(date(e))),end=last(e)>days[6]?6:days.indexOf(last(e));
  let lane=lanes.findIndex(i=>i<col);if(lane<0)lane=lanes.length;lanes[lane]=end;
  const badge=exact(e)&&end>col?`<span>${e.deadline.slice(5)} 截止</span>`:'';
  tile(col+2,lane+2,end-col+1,1,'block strip '+tone(e)+(badge?' deadline':''),`<b>${escape(short(e))}</b>${badge}`,[e]);
 }
 const base=lanes.length+2;
 grid.style.setProperty('--lanes',lanes.length);
 grid.style.gridTemplateRows=`auto ${lanes.length?'repeat('+lanes.length+',var(--bar))':''} repeat(13,var(--row))`;
 tile(1,1,1,1,'tick','节次');
 lanes.forEach((_,i)=>tile(1,2+i,1,1,'tick','日程'));
 periods.forEach((t,j)=>tile(1,j+base,1,1,'tick',`${String(j+1).padStart(2,'0')}<span>${t}</span>`));
 days.forEach((d,i)=>{
  const mark=d===today?' today':'';
  const kind=mark||(i>4?' weekend':'');
  tile(i+2,1,1,1,'day'+kind,`周${'一二三四五六日'[i]}<span>${d.slice(5).replace('-','.')}</span>`);
  tile(i+2,base,1,13,'column'+kind,periods.map(()=>'<i></i>').join(''));
  const groups=[];
  for(const e of rows.filter(e=>date(e)===d&&!bars.includes(e))){
   const start=e.start.slice(11),end=e.end?.slice(11);
   const a=Math.max(0,periods.filter(t=>t<=start).length-1),b=end?Math.max(a+1,periods.filter(t=>t<end).length):a+1;
   const g=groups.at(-1);
   if(g&&a<g.b){g.b=Math.max(g.b,b);g.items.push(e)}else groups.push({a,b,items:[e]});
  }
  for(const {a,b,items} of groups){
   const e=items[0],stack=items.length>1;
   const where=(e.place||'').match(/线上|西区|东区|[A-Z]\d{3}/)?.[0];
   const edges=stack?`<i class="edges">${items.slice(1,4).map(v=>`<i class="${tone(v)}"></i>`).join('')}</i>`:'';
   const count=stack?`<em>${items.length}</em>`:'';
   const more=stack&&b-a>=4?`<span>另${items.length-1}场</span>`:'';
   tile(i+2,a+base,1,b-a,`block ${tone(e)} ${b-a===1?'short':''} ${stack?'stack':''}`,
     `${edges}<div class="face"><strong>${e.start.slice(11)}</strong>${count}<b>${escape(short(e))}</b>${more}${where&&!stack&&b-a>1?`<span>${where}</span>`:''}</div>`,items);
  }
 });
 $('status').textContent=rows.length?'':'这周暂无已核实的活动';
}
function navigate(n){
 mon=n?add(mon,n*7):monday(today);render();
 if(n&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  $('grid').animate?.([{opacity:.55,transform:`translateX(${n*12}px)`},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'});
}
$('prev').onclick=()=>navigate(-1);$('next').onclick=()=>navigate(1);$('home').onclick=()=>navigate(0);
for(const button of document.querySelectorAll('nav button')){
 button.addEventListener('touchend',e=>{
  if(e.touches.length||!e.cancelable)return;
  const p=e.changedTouches[0];
  if(document.elementFromPoint(p.clientX,p.clientY)!==button)return;
  e.preventDefault();button.click();
 },{passive:false});
}
let touch;
$('grid').ontouchstart=e=>touch=e.touches.length===1?e.touches[0]:null;
$('grid').ontouchcancel=()=>touch=null;
$('grid').ontouchend=e=>{
 if(!touch)return;
 let p=e.changedTouches[0],dx=p.clientX-touch.clientX,dy=p.clientY-touch.clientY;touch=null;
 if(Math.abs(dx)>48&&Math.abs(dx)>2*Math.abs(dy)){if(e.cancelable)e.preventDefault();navigate(dx>0?-1:1)}
};
function locate(){
 const key=location.hash.slice(1);
 const e=key&&events.find(e=>slug(e)===key||(e.aliases||'').split('\n').some(title=>slug({...e,title})===key));if(e)mon=monday(date(e));render();
 if(e)show([e]);else if(location.hash)$('status').textContent='该活动可能已结束或改期。';
}
Promise.all(['calendar','extra'].map(k=>fetch(k+'.json',{cache:'no-store'}).then(r=>r.json()))).then(([c,x])=>{
 events=[...new Map([...c.events,...x.events].map(e=>[e.source+'|'+slug(e),e])).values()].sort((a,b)=>a.start.localeCompare(b.start));
 info=`<h2>图例与来源</h2><p>报名剩余时间<br>🟢 超过 48 小时或免约　🟡 48 小时内<br>🟠 24 小时内　🔴 12 小时内　灰色已截止</p><p>未注明截止时间：青色为雁栖湖，紫色为线上，蓝色为其他地点。</p><p>北京时间 · 活动按覆盖的节次显示，点开查看准确时间。</p><small>校历 ${escape(c.checked)}<br>公众号 ${escape(x.checked)}</small><p>${Object.entries(x.sources||{}).map(([k,v])=>escape(k)+' · '+escape(v)).join('<br>')}</p>`;
 locate();window.onhashchange=locate;
 setInterval(()=>{const d=stamp().slice(0,10);if(d!==today)return location.reload();if(!document.hidden&&!$('sheet').open)render()},60000);
}).catch(()=>{$('status').textContent='周历加载失败，请刷新重试。'});
