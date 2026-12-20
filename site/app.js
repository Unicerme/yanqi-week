const $=id=>document.getElementById(id),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let now=new Date(Date.now()+28800000).toISOString().slice(0,16).replace('T',' '),today=now.slice(0,10),add=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10),md=d=>d.slice(5,10).replace('-','/');
let active=today,dead=false,events=[];
function pick(d){active=d;render()}
function move(n){pick(add(active,n))}
function mode(v){dead=v;render()}
const kind=e=>/雁栖湖/.test(e.place)?'':/线上|直播/.test(e.place)?'online':'other';
const dated=e=>/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(e.deadline);
function slug(e){return encodeURIComponent(e.start+'|'+e.title)}
function tone(e){if(!dated(e))return e.deadline==='无需预约'?'green':'unknown';let h=(Date.parse(e.deadline.replace(' ','T')+'+08:00')-Date.now())/3600000;return h<=0?'past':h<=12?'red':h<=24?'orange':h<=48?'yellow':'green'}
function when(e){return md(e.start)+' '+(e.start.slice(11)||e.timeNote||'时间待定')+(e.end?' – '+(e.end.slice(0,10)!==e.start.slice(0,10)?md(e.end)+' ':'')+e.end.slice(11):'')}
function card(e){let d=e.deadline||'未注明',soon=dated(e)&&d<=add(today,2)+now.slice(10);return `<article data-event="${esc(slug(e))}" class="card ${tone(e)}"><time>${esc(when(e))}</time><b>${esc(e.title)}</b>${esc(e.place)}<em class="${soon?'hot':''}">预约截止 · ${esc(d)} ${dated(e)&&d<=now?'已截止':soon?'即将截止':''}</em>${esc(e.audience)} ${esc(e.booking)}${/^https:\/\//.test(e.url)?`<a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(e.source)} ↗</a>`:''}</article>`}
function groups(items){let out=[];for(let e of items){let g=out.at(-1);if(e.start.length===16&&e.end&&g&&g.items[0].start.length===16&&e.start<g.end){g.items.push(e);if(e.end>g.end)g.end=e.end}else out.push({items:[e],end:e.end})}return out}
function group(g){let a=g.items,d=a.filter(e=>dated(e)&&e.deadline>now).map(e=>e.deadline).sort()[0];return a.length===1?card(a[0]):`<details open class="folder"><summary>📁 ${a.length} 场冲突 · ${a[0].start.slice(11)}–${g.end.slice(11)}${d?'<br>最早截止 '+d.slice(5):''}</summary>${a.map(card).join('')}</details>`}
function render(){let mon=add(active,-((new Date(active).getUTCDay()+6)%7)),days=Array.from({length:7},(_,i)=>add(mon,i)),f=$('campus').selectedIndex,all=events.filter(e=>!f||[[],[''],['','online'],['online']][f].includes(kind(e))),list=all.filter(e=>e.start.slice(0,10)<=days[6]&&(e.end||e.start).slice(0,10)>=days[0]),at=d=>list.filter(e=>e.start.slice(0,10)<=d&&(e.end||e.start).slice(0,10)>=d);
$('range').textContent=md(mon)+' – '+md(days[6]);$('week').className=dead?'':'on';$('due').className=dead?'on':'';
$('days').innerHTML=dead?'':days.map((d,i)=>`<button class="${active===d?'on':''}" onclick="pick('${d}')">${d===today?'今天':'周'+'一二三四五六日'[i]}<b>${d.slice(8)}</b>${at(d).length?'<i></i>':''}</button>`).join('');
$('note').textContent=dead?'按预约截止时间排序，含之后举办的活动。':`本周 ${list.length} 场 · 雁栖湖 ${list.filter(e=>!kind(e)).length} 场 · 截止倒计时：🟢 超过48小时或免约 🟡 48小时内 🟠 24小时内 🔴 12小时内 · 蓝色未注明，灰色已截止`;
if(dead){let dates=all.filter(dated).sort((a,b)=>a.deadline.localeCompare(b.deadline));$('board').innerHTML='<div id="list">'+(dates.map(card).join('')||'暂无明确的预约截止时间')+'<details><summary>未注明或其他预约方式</summary>'+all.filter(e=>!dated(e)).map(card).join('')+'</details></div>';return}
$('board').innerHTML='<div class="grid">'+days.map(d=>{let gs=groups(at(d));return `<section class="col ${d===active?'selected':''}">${gs.length?[0,12,18].map((h,i)=>`<div class="period">${['上午','下午','晚上'][i]}${gs.filter(g=>{let t=g.items[0].start.startsWith(d)?(g.items[0].start.length===16?+g.items[0].start.slice(11,13):19):0;return t>=h&&t<[12,18,24][i]}).map(group).join('')}</div>`).join(''):'<div class="period">暂无活动</div>'}</section>`}).join('')+'</div>'}
Promise.all(['calendar','extra'].map(k=>fetch(k+'.json',{cache:'no-store'}).then(r=>r.json()))).then(([c,x])=>{
 events=[...new Map([...c.events,...x.events].map(e=>[e.title+e.start,e])).values()].filter(e=>(e.end||e.start.slice(0,10)+' 23:59')>now).sort((a,b)=>a.start.localeCompare(b.start));
 const target=events.find(e=>slug(e)===location.hash.slice(1));
 active=target?.start.slice(0,10)||(events.find(e=>!kind(e)&&e.start.slice(0,10)<=add(today,6))||events[0])?.start.slice(0,10)||today;
 $('stamp').textContent='校历核对 '+c.checked+' · 公众号 '+(x.checked||'待核对');
 $('sources').innerHTML='<details><summary>来源与覆盖范围</summary>国科大公开活动日历 · 其他校区请确认参与资格。未注明不代表免预约。'+['果壳帮果壳','国科大吃喝玩乐学','国科大体育部','国科大教务部','国科大天文学院','国科大滑雪协会'].map(k=>'<br>'+k+' · '+esc(x.sources[k]||'未核实')).join('')+'</details>';render();
 if(target){const el=[...document.querySelectorAll('[data-event]')].find(x=>x.dataset.event===slug(target));if(el){el.classList.add('selected-event');el.scrollIntoView({block:'center'})}}
 else if(location.hash)$('note').textContent='这场活动可能已结束或改期，请查看最新周表。';
 setInterval(()=>{let t=new Date(Date.now()+28800000).toISOString().slice(0,16).replace('T',' ');if(t.slice(0,10)!==today)return location.reload();now=t;document.querySelectorAll('[data-event]').forEach(el=>{let e=events.find(i=>slug(i)===el.dataset.event);if(e){el.classList.remove('past','red','orange','yellow','green','unknown');el.classList.add(tone(e));if(dated(e)&&e.deadline<=now)el.querySelector('em').textContent='预约截止 · '+e.deadline+' 已截止'}})},60000)
}).catch(()=>{$('stamp').textContent='加载失败，请联网后刷新页面'});
