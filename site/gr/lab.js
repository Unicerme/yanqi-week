// Each chapter has one small numerical experiment, with axes in the stated units.
const labs=[
 ['角距随赤纬变化','赤纬 δ','°','角距','″',0,90,60,1,x=>2*Math.cos(x*Math.PI/180),'固定赤经差 2″，同纬两点的小角距等于 2″ × cos δ。'],
 ['平移向量的径向分量','方位 φ','°','Vʳ','',0,360,90,1,x=>Math.cos(x*Math.PI/180),'沿单位圆平移固定的 x 方向箭头。径向分量改变，箭头本身未转动。'],
 ['潮汐随距离的衰减','距离 r / r₀','','相对强度','',1,5,2,.01,x=>x**-3,'弱场中固定分离长度，径向潮汐与 r⁻³ 成正比。以 r₀ 处的强度为 1。'],
 ['压强对曲率的贡献','压强比 p / ε','','R₀₀ / (4πε)','',0,1,.333,.001,x=>1+3*x,'取共动正交标架与 Λ = 0，固定能量密度，仅改变压强比。'],
 ['圆轨道的稳定性','轨道半径 r / M','','L² / M²','',4,14,6,.01,x=>x*x/(x-3),'Schwarzschild 类时圆轨道族。曲线最小值在 6M，对应边缘稳定圆轨道。'],
 ['恒星的表面红移','致密度 M / R','','红移 z','',0,.44,.18,.001,x=>1/Math.sqrt(1-2*x)-1,'忽略自转。将谱线从静止星面传到无穷远，恒星越致密，红移越大。'],
 ['双星的倒计时','波频率 f',' Hz','距并合',' s',20,70,30,1,x=>5/256*(Math.PI*x)**(-8/3)*(30*4.92549e-6)**(-5/3),'探测器系啁啾质量取 30 M☉。最低阶准圆近似，高频端仅用来展示标度。'],
 ['角直径距离的转折','红移 z','','Dₐ',' Gpc',0,5,2,.01,z=>{
   let sum=0;for(let i=0;i<240;i++)sum+=1/Math.sqrt(.3*(1+z*(i+.5)/240)**3+.7);
   return 299.792458/70*z/(1+z)*sum/240
 },'平直 ΛCDM，Ωₘ = 0.3、H₀ = 70 km/s/Mpc。用 240 段中点积分求共动距离，再除以 1+z。']
];
function drawLab(w){
 const [title,xn,xu,yn,yu,min,max,start,step,f,desc]=labs[w];
 const xs=Array.from({length:201},(_,i)=>min+(max-min)*i/200),ys=xs.map(f);
 const low=Math.min(...ys),high=Math.max(...ys),X=x=>68+438*(x-min)/(max-min),Y=y=>147-126*(y-low)/(high-low);
 const fmt=x=>String(+x.toFixed(4));
 const line=ys.map((y,i)=>`${X(xs[i])},${Y(y)}`).join(' ');
 const grid=[low,(low+high)/2,high].map(y=>`<path d="M68 ${Y(y)}h438" stroke="#d0e2df"/><text x="59" y="${Y(y)+6}" text-anchor="end">${fmt(y)}</text>`).join('');
 const chart=document.querySelector('figure');
 chart.innerHTML=`<div class="rule"><b>${title}</b><small>本章计算图</small></div>
 <svg viewBox="0 0 536 180" role="img" aria-label="${yn} 随 ${xn} 变化" fill="#476770" font-size="16">
 ${grid}<text x="68" y="172">${min}${xu}</text><text x="506" y="172" text-anchor="end">${max}${xu}</text>
 <polygon points="68,147 ${line} 506,147" fill="#12a58019"/>
 <polyline points="${line}" stroke="#087566" stroke-width="3" fill="none"/>
 <path id="cross" stroke-dasharray="5 4" stroke="#c66c34" stroke-width="2"/>
 <circle id="point" r="6" fill="#df7848" stroke="white" stroke-width="2"/></svg>
 <label>${xn}<input aria-label="${xn}" type="range" min="${min}" max="${max}" step="${step}" value="${start}"><output></output></label>
 <figcaption>${desc}</figcaption>`;
 const slider=chart.querySelector('input');
 slider.oninput=()=>{
   const t=+slider.value,y=f(t),p=chart.querySelector('circle');
   p.setAttribute('cx',X(t));p.setAttribute('cy',Y(y));
   document.getElementById('cross').setAttribute('d',`M68 ${Y(y)}H${X(t)}V147`);
   chart.querySelector('output').textContent=`${t}${xu} → ${yn} ${fmt(y)}${yu}`;
 };
 slider.oninput();
}
