const $=s=>document.querySelector(s), app=$('#app'), q=$('#q');
const paths={
 search:'<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
 bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.6L5 21V4a1 1 0 0 1 1-1Z"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 cube:'<path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
 star:'<path d="m10 2 2.25 6.75L19 11l-6.75 2.25L10 20l-2.25-6.75L1 11l6.75-2.25zM19 1v6m-3-3h6M20 16v5m-2.5-2.5h5"/>',
 left:'<path d="m15 5-7 7 7 7"/>', right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',
 sort:'<path d="M3 6h18M3 12h13M3 18h8"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 share:'<path d="m9 15 6-6m-3-3 2-2a4.24 4.24 0 0 1 6 6l-3 3m-5 5-2 2a4.24 4.24 0 0 1-6-6l3-3"/>',
 pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',check:'<path d="m4 12 5 5L20 6"/>',
 folder:'<path d="M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'
};
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${paths[k]}</svg>`;
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const get=id=>projects.find(p=>p.id===id),pic=p=>'./assets/'+(p.id==='hug'?'hug-card':p.id)+'.webp';
const topic=['全部',...new Set(projects.map(p=>p.cat))], slides=['hug','focus','touch'];
const storage=(k,init)=>{try{return JSON.parse(localStorage.getItem('pinlab.'+k))??init}catch{return init}};
function save(k,val){try{localStorage.setItem('pinlab.'+k,JSON.stringify(val));return true}catch{return false}}
let saved=new Set(storage('saved',[])),view=storage('view','grid'),category='全部',sort='default',pos=0,page='',interval,timer,notice;
function message(t){clearTimeout(notice);$('#toast').textContent=t;$('#toast').classList.add('on');notice=setTimeout(()=>$('#toast').classList.remove('on'),2300)}
function fav(p,full=false){
 const yes=saved.has(p.id),text=yes?'已收藏':'收藏';
 return `<button class="fav ${full?'secondary':''}" aria-label="${yes?'取消收藏':'收藏'}${p.title}" aria-pressed="${yes}" data-save="${p.id}">${icon('bookmark')}${full?text:''}</button>`
}
function hero(){
 const p=get(slides[pos]);
 $('#hero').className='hero hero-'+p.id;
 $('#hero').innerHTML=`<div class="scene"><img fetchpriority="high" src="./assets/${p.id}.webp" alt="${p.alt}"></div>
 <div class="copy"><div class="featured">${icon('star')}精选项目</div>
 <h1>${p.title}</h1><p>${p.intro}</p>
 <a class="cta" href="#project/${p.id}">${icon('cube')}查看项目</a></div>
 <div class="dots">${slides.map((id,i)=>`<button aria-label="显示${get(id).title}" aria-pressed="${i===pos}" data-slide="${i}"></button>`).join('')}</div>
 <div class="step"><button aria-label="上一个项目" data-slide="-">${icon('left')}</button><button aria-label="下一个项目" data-slide="+">${icon('right')}</button></div>`
}
function card(p){
 return `<article class="card"><a href="#project/${p.id}"><div class="cover"><img loading="lazy" src="${pic(p)}" alt="${p.alt}"></div>
 <div class="cardbody"><h3>${p.title}</h3><p>${p.intro}</p><div class="meta"><span>${p.tags[0]}</span><b></b><span>${p.stage}</span></div></div></a>${fav(p)}</article>`
}
function library(){
 let mine=page==='saved',term=q.value.trim().toLowerCase();
 if(!mine)$('#hero').hidden=!!term;
 $('#title').textContent=mine?'我的收藏':term?'搜索结果':'探索项目';
 let list=projects.filter(p=>(!mine||saved.has(p.id))&&(category==='全部'||category===p.cat)&&term.split(/\s+/).every(w=>[p.title,p.intro,p.cat,p.stage,...p.tags,...p.specs.flat()].join(' ').toLowerCase().includes(w)));
 if(sort==='az')list.sort((a,b)=>a.title.localeCompare(b.title,'zh-CN'));
 if(sort==='stage'){
  const stages=['研发中','数值仿真','交互原型','方案设计','概念设计'];
  list.sort((a,b)=>stages.indexOf(a.stage)-stages.indexOf(b.stage))
 }
 $('#amount').textContent=list.length;
 document.querySelectorAll('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',category===btn.dataset.filter));
 document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',view===btn.dataset.view));
 $('#cards').className='cards '+view;
 let blank=mine&&!saved.size;
 $('#cards').innerHTML=list.length?list.map(card).join(''):`<div class="empty">${icon(blank?'bookmark':'search')}<h3>${blank?'还没有收藏项目':'没有匹配的项目'}</h3><p>${blank?'点击项目封面上的书签，即可保存在当前浏览器中。':'换个关键词，或清除分类筛选。'}</p>${blank?'<a class="secondary" href="#home">浏览项目库</a>':'<button class="secondary" data-clear>清除筛选</button>'}</div>`;
}
function overview(){
 let mine=page==='saved';
 app.innerHTML=`${mine?'':'<section id="hero" aria-label="精选项目" aria-live="polite"></section>'}
 <section class="explore"><div class="sectiontitle"><h2 id="title"></h2><span id="amount" aria-live="polite"></span></div>
 <div class="toolbar"><div class="filters">${topic.map(t=>`<button data-filter="${t}">${t}</button>`).join('')}</div>
 <div class="display"><label class="sort">${icon('sort')}<select aria-label="项目排序" id="sort"><option value="default">默认排序</option><option value="az">名称排序</option><option value="stage">按进度排</option></select>${icon('down')}</label>
 <div class="views"><button aria-label="网格视图" data-view="grid">${icon('grid')}</button><button aria-label="列表视图" data-view="list">${icon('list')}</button></div></div></div>
 <div id="cards"></div>${mine?'<p class="hint">收藏仅保存在这个浏览器中。</p>':''}</section>`;
 if(!mine)hero();$('#sort').value=sort;$('#sort').onchange=e=>{sort=e.target.value;library()};library()
}
const crumb=(name,parent='home',label='项目库')=>`<div class="crumb"><a href="#${parent}">${label}</a>${icon('right')}${name}</div>`;
function detail(p){
 app.innerHTML=`${crumb(p.title)}
 <article class="detail"><div class="photo"><img src="${pic(p)}" alt="${p.alt}"><small>${p.id==='field'?'场线示意':'概念渲染'}</small></div>
 <section class="summary"><div class="meta"><span>${p.cat}</span><b></b>${p.stage}</div><h1>${p.title}</h1>
 <p>${p.intro}</p><dl>${p.specs.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>
 <div class="buttons"><a class="cta" href="./files/${p.id}.zip" download>${icon('download')}下载资料</a>${fav(p,true)}<button class="secondary" data-share aria-label="复制项目链接">${icon('share')}</button></div>
 <small>${p.id==='field'?'含 Python 计算脚本、CSV 数据和模型说明':p.stage==='研发中'?'含设计笔记和测试记录表，不含工程文件及固件':'含设计笔记与交互测试表，暂无制板文件'}</small></section></article>
 <div class="columns"><section><h2>设计笔记</h2>${p.notes.map(n=>`<h3>${n[0]}</h3><p>${n[1]}</p>`).join('')}
 ${logs.filter(l=>l.project===p.id).map(l=>`<a class="inline" href="#log/${l.id}">阅读日志 · ${l.title}</a>`).join('')}</section>
 <section class="demo"><h2>${icon('pulse')}${p.id==='field'?'仿真数据':'交互演示'}</h2><p>${p.demo}</p><div id="demo"></div></section></div>
 <div class="related"><h2>相关项目</h2><div class="cards grid">${p.related.map(id=>card(get(id))).join('')}</div></div>`;
 demo(p.id)
}
let disposeDemo;
function pawDemo(box){
 const voices=[
  {name:'招呼',tones:[[460,710],[680,980]]},
  {name:'撒娇',tones:[[600,940],[940,430],[530,370]]},
  {name:'疑惑',tones:[[340,290],[330,820]]},
  {name:'抗议',tones:[[260,140],[225,120],[180,95]]}
 ];
 box.innerHTML='<div class="paw">'+voices.map(v=>'<button aria-pressed="false">'+v.name+'</button>').join('')+
  '<button class="palm" aria-label="停止播放">停止</button></div>'+
  '<output aria-live="polite"></output><div class="buttons"><button class="secondary change"></button><button class="secondary restore">恢复默认</button></div>'+
  '<input type="file" accept="audio/*" hidden><small>音频仅在本机试听，离开项目页后清除。</small>';
 const pads=box.querySelectorAll('.paw button:not(.palm)'),out=box.querySelector('output');
 const picker=box.querySelector('input'),change=box.querySelector('.change'),restore=box.querySelector('.restore');
 let selected=0,ctx,current;
 function stop(){
  if(current){current.onended=null;current.stop();current.disconnect();current=null}
  pads.forEach(btn=>btn.classList.remove('playing'));
 }
 function select(i){
  stop();
  selected=i;
  pads.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
  const v=voices[i];
  change.textContent='替换「'+v.name+'」';
  restore.disabled=!v.clip;
  out.textContent=v.name+' · '+(v.file||'默认音效');
 }
 // Short pitch sweeps give each pad a distinct call without loading external audio.
 function chirp(tones){
  const duration=.19,rate=ctx.sampleRate;
  const buf=ctx.createBuffer(1,Math.ceil(rate*duration*tones.length),rate);
  const samples=buf.getChannelData(0);
  let phase=0;
  for(let j=0;j<samples.length;j++){
   const t=j/rate/duration, [start,end]=tones[Math.floor(t)],fraction=t%1;
   phase+=2*Math.PI*(start+(end-start)*fraction)/rate;
   samples[j]=.25*Math.sin(Math.PI*fraction)**2*(Math.sin(phase)+.19*Math.sin(2*phase));
  }
  return buf;
 }
 function audio(){
  ctx??=new AudioContext();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{out.textContent='请允许浏览器播放音频'});
  return ctx;
 }
 function play(i){
  select(i);
  try{
   current=audio().createBufferSource();
   const v=voices[i];
   current.buffer=v.clip||chirp(v.tones);
   current.connect(ctx.destination);
   pads[i].classList.add('playing');
   current.onended=stop;
   current.start();
  }catch{stop();out.textContent='当前浏览器无法播放音频'}
 }
 pads.forEach((btn,i)=>btn.onclick=()=>play(i));
 box.querySelector('.palm').onclick=()=>{stop();out.textContent='已停止播放'};
 change.onclick=()=>picker.click();
 picker.onchange=async()=>{
  const file=picker.files[0];
  if(!file)return;
  picker.value='';
  stop();
  if(file.size>5*1024*1024){out.textContent='请选择 5 MB 以内的音频';return}
  const i=selected;
  change.disabled=true;
  out.textContent='正在读取音频…';
  try{
   const clip=await audio().decodeAudioData(await file.arrayBuffer());
   voices[i].clip=clip;
   voices[i].file=file.name;
   if(selected===i)select(i);
  }catch{out.textContent='无法读取，请换一个 MP3 或 WAV 文件'}
  finally{change.disabled=false}
 };
 restore.onclick=()=>{delete voices[selected].file;delete voices[selected].clip;select(selected)};
 disposeDemo=()=>{stop();ctx?.close()};
 select(0);
}

function pitchDemo(box){
 const notes=['C4','E4','G4','A4'],steps=[-9,-5,-2,0];
 box.innerHTML=`<div class="choices">${notes.map(n=>'<button>'+n+'</button>').join('')}</div>
 <div class="meter"><output></output><div class="scale"><i></i></div>
 <div class="ticks"><span>−50</span><span>0</span><span>+50</span></div></div>
 <input type="range" min="-50" max="50" value="22" aria-label="音高偏差（音分）">
 <div class="buttons"><button class="cta">对比试听</button><button class="secondary">归零</button></div>`;
 const slider=box.querySelector('input'),play=box.querySelector('.cta'),keys=box.querySelectorAll('.choices button');
 let target=3,base,freq,ctx,tones=[];
 function stop(){
  for(const tone of tones){tone.onended=null;tone.stop()}
  tones=[];play.textContent='对比试听'
 }
 function update(){
  stop();
  const cents=Number(slider.value);
  base=440*2**(steps[target]/12);
  freq=base*2**(cents/1200);
  const label=Math.abs(cents)<=5?'准':cents>0?'偏高':'偏低';
  const offset=(cents>0?'+':'')+cents+' 音分';
  slider.setAttribute('aria-valuetext',offset);
  keys.forEach((b,i)=>b.setAttribute('aria-pressed',i===target));
  box.querySelector('.scale i').style.left=(50+cents)+'%';
  box.querySelector('output').innerHTML='<strong>'+freq.toFixed(2)+' Hz</strong>'+label+' · '+offset;
 }
 keys.forEach((b,i)=>b.onclick=()=>{target=i;update()});
 box.querySelector('.secondary').onclick=()=>{slider.value=0;update()};
 slider.oninput=update;
 play.onclick=async()=>{
  if(tones.length)return stop();
  try{
   ctx??=new AudioContext();
   await ctx.resume();
   if(!box.isConnected||tones.length)return;
   const now=ctx.currentTime;
   for(const [i,hz] of [base,freq].entries()){
    const osc=ctx.createOscillator(),gain=ctx.createGain(),t=now+i*.85;
    osc.frequency.value=hz;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.13,t+.025);
    gain.gain.setValueAtTime(.13,t+.61);
    gain.gain.linearRampToValueAtTime(0,t+.68);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);osc.stop(t+.7);tones.push(osc)
   }
   play.textContent='停止试听';
   tones[1].onended=()=>{tones=[];play.textContent='对比试听'}
  }catch{stop();message('请检查浏览器的音频播放权限')}
 };
 disposeDemo=()=>{stop();ctx?.close()};
 update()
}
function maglevDemo(box){
 box.innerHTML=`<svg class="maglev" viewBox="-140 -104 280 208" role="group" tabindex="0" aria-label="浮子俯视图，用方向键移动，松开后自动纠偏">
 <circle r="92" fill="#263044"/><circle r="76" fill="#e0e7f0"/>
 ${[0,90,180,270].map(a=>'<g transform="rotate('+a+')"><circle cy="53" r="19" fill="#ae5325"/><circle cy="53" r="14" fill="none" stroke="#fda363" stroke-width="6"/><circle cy="53" r="8" fill="#687282"/></g>').join('')}
 <path d="M-121 0H121M0 -98V98" stroke="#8190a5" stroke-dasharray="3 4"/>
 <circle class="puck" r="24" fill="#fff" stroke="#acbccd" stroke-width="2"/>
 <path class="force" stroke="#f2551d" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
 </svg><output></output><div class="buttons"><button class="cta">轻推浮子</button><button class="secondary" aria-pressed="true">自动纠偏开</button></div>`;
 const board=box.querySelector('svg'),toggle=box.querySelector('.secondary');
 let x=0,y=0,active=true,raf,hold,drag=null;
 function cancelReturn(){
  cancelAnimationFrame(raf);
  clearTimeout(hold)
 }
 function draw(){
  const r=Math.hypot(x,y),arrow=box.querySelector('.force');
  box.querySelector('.puck').setAttribute('transform','translate('+x+' '+y+')');
  arrow.setAttribute('transform','translate('+x+' '+y+') rotate('+Math.atan2(-y,-x)*180/Math.PI+')');
  arrow.setAttribute('d',active&&r>10?'M0 0H'+r+'m-6 -5 6 5 -6 5':'');
  const direction=(x>1?'左':x< -1?'右':'')+(y>1?'上':y< -1?'下':'');
  box.querySelector('output').textContent=!direction?'浮子居中':active?'向'+direction+'纠偏':'纠偏已关 · 保留偏移'
 }
 function move(a,b){
  cancelReturn();
  const scale=Math.max(1,Math.hypot(a,b)/66);
  x=a/scale;y=b/scale;draw()
 }
 function release(){
  cancelReturn();
  if(!active||drag!==null)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
   hold=setTimeout(()=>move(0,0),1400);
   return
  }
  const a=x,b=y,start=performance.now();
  function frame(t){
   const u=Math.min(1,Math.max(0,(t-start)/1450));
   // Illustrative return curve, independent of hardware tuning.
   const k=(1-u)**2*(1+2*u);
   x=a*k;y=b*k;draw();
   if(u<1)raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
 }
 function point(e){
  if(e.pointerId!==drag)return;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());
  move(p.x,p.y)
 }
 board.onpointerdown=e=>{drag=e.pointerId;board.setPointerCapture(drag);point(e)};
 board.onpointermove=point;
 board.onlostpointercapture=e=>{if(e.pointerId===drag){drag=null;release()}};
 const directions={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]};
 board.onkeydown=e=>{const dir=directions[e.key];if(dir){e.preventDefault();move(x+dir[0],y+dir[1])}};
 board.onkeyup=e=>{if(directions[e.key])release()};
 board.onblur=release;
 box.querySelector('.cta').onclick=()=>{move(54,-32);release()};
 toggle.onclick=()=>{
  active=!active;toggle.setAttribute('aria-pressed',active);
  toggle.textContent=active?'自动纠偏开':'自动纠偏关';draw();release()
 };
 disposeDemo=cancelReturn;
 draw()
}
function demo(id){
 let box=$('#demo');
 if(id==='pitch')return pitchDemo(box);
 if(id==='maglev')return maglevDemo(box);
 if(id==='pawvoice')return pawDemo(box);
 if(id==='focus'){
 box.innerHTML='<output id="time">25:00</output><input type="range" aria-label="计时分钟数" min="1" max="60" value="25"><div class="buttons"><button class="cta">开始</button><button class="secondary">复位</button></div>';
 let range=box.querySelector('input'),start=box.querySelector('.cta'),left=1500,end=0;
 function count(){if(end)left=Math.max(0,Math.ceil((end-Date.now())/1000));if(!left){end=0;start.textContent='重新开始';range.disabled=false}
 $('#time').textContent=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':')}
 range.oninput=box.querySelector('.secondary').onclick=()=>{end=0;range.disabled=false;left=range.value*60;start.textContent='开始';count()};
 start.onclick=()=>{if(end){count();end=0;range.disabled=false;start.textContent='继续'}else{if(!left)left=range.value*60;end=Date.now()+left*1000;start.textContent='暂停';range.disabled=true}};
 interval=setInterval(count,200)
 }else if(id==='dice'){
 box.innerHTML='<div class="die">'+Array(9).fill('<i></i>').join('')+'</div><output></output><button class="cta">掷骰子</button>';
 let b=box.querySelector('button'),dots=box.querySelectorAll('i');
 function roll(v){dots.forEach((d,i)=>d.classList.toggle('lit',['4','08','048','0268','02468','023568'][v-1].includes(i)));box.querySelector('output').textContent=v+' 点'}
 roll(5);b.onclick=()=>{b.disabled=true;let tick=matchMedia('(prefers-reduced-motion: reduce)').matches?0:6;
 const next=()=>{roll(Math.floor(Math.random()*6)+1);if(tick-->0)timer=setTimeout(next,72);else b.disabled=false}; next()}
 }else if(id==='field'){
 box.innerHTML='<div class="choices">'+[1,3,6,10].map(v=>'<button>'+v+' mm</button>').join('')+'</div><output></output>';
 const redraw=i=>{let [a,b]=[[17.025,96.832],[7.989,32.960],[4.713,16.214],[2.996,9.354]][i];
 box.querySelectorAll('button').forEach((btn,j)=>{btn.onclick=()=>redraw(j);btn.setAttribute('aria-pressed',i===j)});
 box.querySelector('output').innerHTML=[a,b].map((v,j)=>`<div class="result">${j?10:1} mm 宽 <strong>${v.toFixed(2)} pF/m</strong><div><i style="width:${v}%"></i></div></div>`).join('')+`电容变化相差 ${(b/a).toFixed(2)} 倍`};redraw(1)
 }else{
 const labels={hug:['头部','左手','右手','躯干'],touch:['左前臂','左上臂','右前臂','右上臂'],flex:['上臂','前臂']}[id];
 box.innerHTML='<div class="choices">'+labels.map(l=>'<button aria-pressed="false">'+l+'</button>').join('')+'</div><output></output><button class="reset">重置</button>';
 let sel=[],keys=box.querySelectorAll('.choices button');
 const show=()=>{keys.forEach((key,i)=>{key.setAttribute('aria-pressed',sel.includes(i));key.onclick=()=>{sel=sel.includes(i)?sel.filter(n=>n!==i):[...sel,i];show()}});
 let result=sel.map(j=>labels[j]).join(' + ')||'等待触摸';
 if(id==='touch')result='输出　'+labels.map((_,j)=>Number(sel.includes(j))).join('  ');
 if(id==='flex'&&sel.length===2)result=sel[0]?'从手掌向肩膀抚摸':'从肩膀向手掌抚摸';
 if(id==='hug'&&sel.length){let parts=[];if(sel.includes(0))parts.push('摸头');if([1,2,3].every(j=>sel.includes(j)))parts.push('拥抱');else{if(sel.includes(1)||sel.includes(2))parts.push(sel.includes(1)&&sel.includes(2)?'牵双手':sel.includes(1)?'握左手':'握右手');if(sel.includes(3))parts.push('轻拍身体')}result=parts.join(' + ')}
 box.querySelector('output').textContent=result};
 box.querySelector('.reset').onclick=()=>{sel=[];show()};show()
 }
}
function journal(){app.innerHTML=`<section class="reading"><h1>开发日志</h1>${logs.map(l=>`<a class="post" href="#log/${l.id}"><img alt="" src="${pic(get(l.project))}"><div><small>${l.date||'2026.12.16'}　·　${l.tag}</small><h2>${l.title}</h2><p>${l.summary}</p></div></a>`).join('')}</section>`}
function read(l){
 app.innerHTML=crumb(l.title,'journal','开发日志')+`<article class="reading essay"><small>${l.date||'2026.12.16'}　·　${l.tag}</small><h1>${l.title}</h1>${l.body.map(t=>'<p>'+t+'</p>').join('')}<a class="cta" href="#project/${l.project}">${icon('cube')}查看${get(l.project).title}</a></article>`
}
function about(){
 app.innerHTML=`<article class="reading essay"><img class="brand" alt="" src="./assets/pin.svg"><h1>关于引脚工坊</h1>
 <p>PinLab 是我们的硬件项目库。我们从日常的小问题出发，画电路、写程序，也把还没有答案的问题记下来。</p>
 <h2>从一次触摸开始</h2><p>摸一下毛绒玩偶的手，它能知道摸的是哪一段吗？从这个问题开始，我们尝试分段感应线、关节触摸板，再用二维静电模型比较不同的电极宽度。</p>
 <h2>项目进度与资料</h2><p>概念与方案设计展示正在推敲的结构。交互原型可以在网页里操作，数值仿真附有可复算的数据和脚本。当前产品图为 AI 辅助生成的概念渲染，外形和电路以今后的实物验证为准。</p>
 <p>每个项目的资料都可以直接下载。书签只保存在当前浏览器里，换设备或清除网站数据后不会同步。</p>
 <a class="cta" href="#home">${icon('folder')}浏览项目</a></article>`
}
function closeNav(){$('header').classList.remove('menu');$('#menu').setAttribute('aria-expanded','false')}
function route(){
 disposeDemo?.();disposeDemo=null;
 clearInterval(interval);clearTimeout(timer);closeNav();
 let [key,id]=(location.hash.slice(1)||'home').split('/');let p=get(id),l=logs.find(x=>x.id===id);page=key;
 if(!['home','saved'].includes(key)){q.value='';$('header').classList.remove('searching')}
 if(key==='project'&&p)detail(p);
 else if(key==='journal')journal();
 else if(key==='log'&&l)read(l);
 else if(key==='about')about();
 else{if(key!=='saved')page='home';overview()}
 let nav=page==='log'?'journal':page==='project'?'home':page;
 document.querySelectorAll('#nav a,.saved').forEach(a=>{if(a.hash==='#'+nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=({home:'硬件项目库',saved:'我的收藏',journal:'开发日志',about:'关于工坊',project:p?.title,log:l?.title}[page]||'项目库')+' · PinLab 引脚工坊';
 window.scrollTo(0,0)
}
app.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;let d=b.dataset;
 if(d.slide){pos=d.slide==='+'?(pos+1)%slides.length:d.slide==='-'?(pos+slides.length-1)%slides.length:Number(d.slide);hero();if(e.detail===0)$('#hero [data-slide="'+d.slide+'"]').focus()}
 if(d.filter){category=d.filter;library()}
 if(d.view){view=d.view;save('view',view);library()}
 if('clear' in d){q.value='';category='全部';library()}
 if(d.save){let id=d.save;if(saved.has(id))saved.delete(id);else saved.add(id);
 message(save('saved',[...saved])?(saved.has(id)?'已加入我的收藏':'已取消收藏'):'仅在本次浏览中保存');
 if(page==='saved')library();else b.outerHTML=fav(get(id),b.classList.contains('secondary'))}
 if('share' in d){try{await navigator.clipboard.writeText(location.href);message('项目链接已复制')}catch{prompt('复制项目链接',location.href)}}
})
$('#menu').onclick=()=>{$('header').classList.remove('searching');$('#menu').setAttribute('aria-expanded',$('header').classList.toggle('menu'))};
function focusSearch(){closeNav();$('header').classList.add('searching');q.focus()}
$('#mobileSearch').onclick=()=>{if($('header').classList.contains('searching')){q.value='';$('header').classList.remove('searching');if(['home','saved'].includes(page))library()}else focusSearch()}
q.oninput=()=>{if(!['home','saved'].includes(page)){category='全部';location.hash='home'}else{library();window.scrollTo(0,0)}};
q.onkeydown=e=>{if(e.key==='Enter')q.blur()};
document.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==q&&!e.ctrlKey&&!e.metaKey){e.preventDefault();focusSearch()}if(e.key==='Escape'){closeNav();$('header').classList.remove('searching');q.value='';q.blur();if(['home','saved'].includes(page))library()}})
document.addEventListener('click',e=>{
 let a=e.target.closest('a');if(!a)return;
 if(['#home','#saved'].includes(a.hash)){category='全部';q.value='';$('header').classList.remove('searching');if(a.hash===(location.hash||'#home'))route()}closeNav()});
window.addEventListener('hashchange',route);route()
