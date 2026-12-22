const $=id=>document.getElementById(id);
const {days,weeks,mit}=course, end=days.length, pad=n=>String(n).padStart(2,'0');
const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
const current=()=>Math.max(1,days.filter(d=>d.date<=today()).length);
const key='lake-gr-astro:20261222';
let n,done=new Set();
try{done=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
const link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`;
const home='https://ocw.mit.edu/courses/8-962-general-relativity-spring-2020/';
const tong='https://davidtong.org/teaching/general-relativity/';
const stamp=t=>[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(pad).join(':');
const at=(v,t)=>`${v.video}&t=${t}s`;
const pages=(a,b)=>a===b?a:`${a}–${b}`;
function sources(d,v){
 const {video:l,hand:h,tong:t,frames,scope,tasks}=d.reading;
 return `<h2>原课与推导依据</h2>
 ${d.extra.length?`<div class="links extra">${d.extra.map(([url,label])=>link(url,label)).join('')}</div>`:''}
 <div class="source"><b>MIT 8.962 · 第 ${v.n} 讲　${l.scope}</b><p class="note">${v.title}</p>
 <p>${l.note}</p><div class="links">${link(at(v,l.start),`▶ ${stamp(l.start)} – ${stamp(l.end)}`)}${link(v.url,'原课与字幕')}${link(v.transcript,'英文讲稿 PDF')}${link(v.video,'完整视频')}${link(v.download,'MP4')}</div>
 <details class="boards"><summary>对照课堂板书 · ${frames.length} 个时刻</summary>${frames.map(([sec,note])=>`<p>${link(at(v,sec),stamp(sec))} ${note}</p>`).join('')}<small>时间链接指向原录像。取样可能受镜头和清晰度限制，公式请同时对照手稿。</small></details></div>
 <div class="source"><b>Scott Hughes · 配套手稿　${h.scope}</b><p>${h.note}</p><div class="links">${link(h.page_url,`讲稿 ${pad(h.lecture)} · PDF 第 ${pages(h.page,h.end_page)} 页`)}${h.figure_pages.map(p=>link(h.note_url+'#page='+p,`读图 · 第 ${p} 页`)).join('')}</div></div>
 <div class="source"><b>David Tong · Part III　${scope}</b>
 ${t.map(s=>`<p class="ref">${link(s.url,'§'+s.title)}<br>${link(s.pdf,'PDF 印刷页 '+s.pages)}${s.eq?'　节内公式 '+s.eq:''}${s.figs.map(([id,p])=>'　'+link(s.pdf.split('#')[0]+'#page='+p,'图 '+id)).join('')}</p>`).join('')}
 <small>公式范围和图号按 PDF 标注；网页版本的编号可能不同。</small>
 ${tasks.length?`<div class="links">${tasks.map(([url,k,i,name])=>link(url,`例题单 ${k} · 第 ${i} 题${name?'　'+name:''}`)).join('')}</div>`:''}</div>
 <p class="note">例题与解答为本站编写。课程大纲、整讲与原习题请见 <button id="sources">资料库 ↗</button></p>`;
}
function blocks(d){
 let k=0;
 return d.blocks.map(([type,val])=>{
  if(type==='proof'){
   const {hand:h,tong:t}=d.reading;
   return `<h2 id="proof">${val}</h2><div class="sources-inline">对读　${link(h.page_url,`Hughes ${h.lecture} · 页 ${pages(h.page,h.end_page)}`)} ${t.map(s=>link(s.pdf,`Tong §${s.title.split(' ')[0]} · ${s.pages}`)).join(' ')} ${d.extra.map(([url,label])=>link(url,label.split(' · ')[0])).join(' ')}</div>`;
  }
  if(type==='h')return `<h2>${val}</h2>`;
  if(type==='m')return `<div class="derivation"><div tabindex="0">${val}</div><small>(${d.n}.${++k})</small></div>`;
  return `<p>${val}</p>`;
 }).join('');
}
function contents(d,v,eq){
 return `<div class="kicker">第 ${d.w+1} 章　${weeks[d.w].title}　/　${pad(n)} · ${end}</div>
 <h1>${d.topic}</h1><p class="question">${d.question}</p>
 <div class="shortcuts"><button data-section="proof">展开推导 ↓</button><button data-section="lab">计算图 ↓</button><button data-section="quiz">自测与解答 ↓</button><button data-section="refsHere">原课与手稿 ↓</button></div>
 <div class="formula"><img width="${Math.round(eq.width*.61)}" alt="${d.formula}" src="data:image/png;base64,${eq.png}"></div>
 <details class="listen"><summary>跟听 · MIT 第 ${v.n} 讲　${d.reading.video.scope}</summary>
 <p>${d.reading.prompt}</p>
 ${d.reading.cues.map(([s,c])=>link(at(v,s),`${stamp(s)}　${c}`)).join('')}
 <small>按官方字幕转述，时间指向原录像。${d.reading.video.note}</small></details>
 <h2>${d.lead}</h2>${sketch(d.n)}
 <details class="listen"><summary>图解依据 · 对照原板书与手稿</summary><p>${d.reading.observed}</p>
 ${d.reading.originals.map(([u,t])=>link(u,t)).join('')}${link(at(v,d.reading.frame),'课堂原画面 · '+stamp(d.reading.frame))}<small>本站按正文符号重新绘制，比例和算例以图注为准。</small></details>
 ${blocks(d)}
 <figure id="lab"></figure>
 <div class="quiz" id="quiz"><h2>自测一 · 基本计算</h2><p>${d.exercise}</p><details><summary>展开验算</summary><p>${d.answer}</p></details></div>
 <div class="quiz advanced"><h2>自测二 · 迁移与判断</h2><p>${d.challenge}</p><details><summary>查看推理过程</summary><p>${d.solution}</p></details></div>
 <div id="refsHere">${sources(d,v)}</div>`;
}
function renderNav(){
 const d=days[n-1];
 $('progress').textContent=`已学 ${done.size} / ${end}`;document.querySelector('progress').value=done.size;
 $('weeks').innerHTML=weeks.map((w,i)=>`<button class="week" data-d="${7*i+1}" aria-current="${d.w===i}"><span>${pad(i+1)}</span>${w.title}<small>${w.goal}</small></button>`).join('');
 $('strip').innerHTML=days.filter(t=>t.w===d.w).map(t=>`<button data-d="${t.n}" aria-current="${n===t.n}" title="${t.topic}">${done.has(t.n)?'✓ ':''}${pad(t.n)}<small>${t.date.slice(5).replace('-','.')}</small></button>`).join('');
 $('finish').textContent=done.has(n)?'✓ 已学完 · 撤销':'标记学完';
 $('prev').disabled=n===1;$('next').disabled=n===end;
}
function render(){
 const wanted=Number(location.hash.slice(1));
 n=Number.isInteger(wanted)&&wanted>=1&&wanted<=end?wanted:current();
 const d=days[n-1],v=mit[d.lecture-1],eq=equations[n-1];
 document.title=`${pad(n)} · ${d.topic} | 天文与广义相对论`;
 $('date').value=d.date;renderNav();
 $('lesson').innerHTML=contents(d,v,eq);
 document.querySelectorAll('[data-series]').forEach(btn=>btn.onclick=()=>{
   const on=btn.getAttribute('aria-pressed')!=='true';
   btn.setAttribute('aria-pressed',String(on));
   document.querySelector(`[data-line="${btn.dataset.series}"]`).style.display=on?'':'none';
 });
 document.querySelectorAll('[data-section]').forEach(btn=>btn.onclick=()=>$(btn.dataset.section).scrollIntoView({block:'start'}));
 $('sources').onclick=()=>directory(true);
 drawLab(d.n);
 window.scrollTo(0,0);
}
function go(i){
 if($('drawer').open)$('drawer').close();
 if(i>=1&&i<=end){if(location.hash==='#'+i)render();else location.hash=i}
}
function directory(showSources=false){
 $('list').innerHTML=`<h2>八周 · 每日一课</h2><p class="note">${$('progress').textContent}　·　进度仅保存在本浏览器</p>
 ${weeks.map((w,i)=>`<details ${days[n-1].w===i?'open':''}><summary>${pad(i+1)}　${w.title}</summary>${days.filter(d=>d.w===i).map(d=>`<button class="entry" data-d="${d.n}" aria-current="${n===d.n}"><span>${d.date.slice(5)}</span>${done.has(d.n)?'✓ ':''}${d.topic}</button>`).join('')}</details>`).join('')}
 ${document.querySelector('aside p:last-child').outerHTML}
 <h2 id="refs">课程与习题</h2><p>Scott Hughes · MIT 研究生课，2020 春季录像；公开习题另取自 2006 年春季。</p>
 ${link(home,'MIT 8.962')}${link(home+'pages/assignments/','11 组习题')}
 <p>David Tong · 剑桥 Part III。测地线、微分几何、黎曼几何、场方程、弱场与黑洞。</p>
 ${link(tong,'六章讲义与四套习题')}
 <p>国科大 · 中文课程大纲</p>
 ${link('https://jwba.ucas.ac.cn/sc/course/courseplan/244454','田雨等 · 广义相对论')}${link('https://jwba.ucas.ac.cn/sc/course/courseplan/235497','韩文标等 · 广义相对论基础及应用')}
 ${link('https://jwba.ucas.ac.cn/sc/course/courseplan/289609','高长军等 · 广义相对论（天文方向）')}
 <p>国科大链接为课程大纲。各课附 MIT 课堂实录、官方转录、教师手写稿及剑桥讲义。标为“背景”的材料只涉及相关概念。</p>
 ${link('https://web.mit.edu/sahughes/www/8.962/SP2020/','Hughes · 手写讲义与补充材料')}
 <h2>原课索引</h2>${mit.map(v=>`<p>${link(v.url,pad(v.n)+' · '+v.title)}</p>`).join('')}`;
 $('drawer').showModal();$('drawer').scrollTop=showSources?$('refs').offsetTop-18:0;
}
$('date').min=days[0].date;$('date').max=days.at(-1).date;
$('date').onchange=e=>{const d=days.find(t=>t.date===e.target.value);if(d)go(d.n);else e.target.value=days[n-1].date};
$('prev').onclick=()=>go(n-1);$('next').onclick=()=>go(n+1);$('today').onclick=()=>go(current());
$('menu').onclick=()=>directory();$('all').onclick=()=>directory(true);
$('finish').onclick=()=>{
 if(done.has(n))done.delete(n);else done.add(n);
 try{localStorage.setItem(key,JSON.stringify([...done]))}catch{}
 renderNav();
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-d]');if(t)go(+t.dataset.d)});
window.onhashchange=render;
window.onkeydown=e=>{
 if($('drawer').open||e.target.matches('input')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft')go(n-1);if(e.key==='ArrowRight')go(n+1)
};
render();
