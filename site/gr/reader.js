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
function reading(i){
 if(i===42)return link('https://arxiv.org/abs/astro-ph/9606001','引力透镜讲义');
 if(i>=36&&i<=38)return link('https://einsteintoolkit.org/thornguide/EinsteinInitialData/TOVSolver/documentation.html','Einstein Toolkit · TOV');
 if(i>=43&&i<=49)return link('https://arxiv.org/abs/1608.01940','LIGO / Virgo · GW150914');
 if(i===56)return link('https://arxiv.org/abs/1710.05835','GW170817 · 标准汽笛');
 if(i>=50)return link('https://arxiv.org/abs/astro-ph/9905116','Hogg · 宇宙学距离');
 return link('https://arxiv.org/abs/gr-qc/9712019','Carroll 讲义');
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
 $('lesson').innerHTML=`<div class="kicker">第 ${d.w+1} 章　${weeks[d.w].title}　/　${pad(n)} · ${end}</div>
 <h1>${d.topic}</h1><p class="question">${d.question}</p>
 <div class="formula"><img width="${Math.round(eq.width*.61)}" alt="${d.formula}" src="data:image/png;base64,${eq.png}"></div>
 <h2>推导</h2>${d.steps.map(t=>`<p>${t}</p>`).join('')}
 <div class="quiz"><h2>动手算一次</h2><p>${d.exercise}</p><details><summary>展开验算</summary><p>${d.answer}</p></details></div>
 <figure></figure><h2>原课与延伸阅读</h2>
 <p class="note">MIT 8.962 · 第 ${v.n} 讲（整讲） · ${v.title}</p>
 <div class="links">${link(v.url,'原课与字幕')}${link(v.video,'YouTube 原视频')}${link(v.download,'MP4 备用')}${link(d.notes,`Tong §${d.section}`)}${reading(n)}</div>
 <p class="note">每日题目为自编，录像和讲义供对照相关主题。<button id="sources">全部课次和习题 ↗</button></p>`;
 $('sources').onclick=()=>directory(true);
 drawLab(d.w);
 window.scrollTo(0,0);
}
function go(i){
 if($('drawer').open)$('drawer').close();
 if(i>=1&&i<=end){if(location.hash==='#'+i)render();else location.hash=i}
}
function directory(showSources=false){
 $('list').innerHTML=`<h2>八周 · 每日一题</h2><p class="note">${$('progress').textContent}　·　进度仅保存在本浏览器</p>
 ${weeks.map((w,i)=>`<details ${days[n-1].w===i?'open':''}><summary>${pad(i+1)}　${w.title}</summary>${days.filter(d=>d.w===i).map(d=>`<button class="entry" data-d="${d.n}" aria-current="${n===d.n}"><span>${d.date.slice(5)}</span>${done.has(d.n)?'✓ ':''}${d.topic}</button>`).join('')}</details>`).join('')}
 ${document.querySelector('aside p:last-child').outerHTML}
 <h2 id="refs">课程与习题</h2><p>Scott Hughes · MIT 研究生课，2020 春季录像；公开习题另取自 2006 年春季。</p>
 ${link(home,'MIT 8.962')}${link(home+'pages/assignments/','11 组习题')}
 <p>David Tong · 剑桥 Part III。测地线、微分几何、黎曼几何、场方程、弱场与黑洞。</p>
 ${link(tong,'六章讲义与四套习题')}
 <p>国科大 · 中文课程大纲</p>
 ${link('https://jwba.ucas.ac.cn/sc/course/courseplan/244454','田雨等 · 广义相对论')}${link('https://jwba.ucas.ac.cn/sc/course/courseplan/235497','韩文标等 · 广义相对论基础及应用')}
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
