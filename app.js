const CHAPTERS=[[0,21.567],[21.567,46.0],[46.0,78.267],[78.267,113.467],[113.467,140.234],[140.234,176.08],[176.08,212.813]];
const $=id=>document.getElementById(id),main=$('main'),modal=$('modal');
let step=-1,historyPath=[],sound=true,screen='cover',video=null,wasPlaying=false,rate=1;
try{let r=+(localStorage.getItem('lmRate')||1);if([0.75,1,1.25,1.5,2].includes(r))rate=r}catch{}
const variants=[
 null,
 [['对照出发背景与原定计划','整理群众见闻与沿途支援'],['从群众见闻理解形势变化','对照原定会合计划']],
 [['沿计划变化追问决策问题','整理当时的客观困难'],['从群众见闻关注队伍处境','整理此前决策中的问题']],
 [['沿形势研判线索保存见闻','为会议决定编写索引'],['沿历史反思线索保存见闻','为历史讨论编写索引']],
 [['追踪北上方针的形成','追踪会议后的不同意见'],['追踪会议决定与实际进程','追踪历史分歧与后续变化']],
 [['为沿途群众与队伍留下见闻','为黎平、遵义、两河口整理抉择档案'],['为长征中的人整理见闻','为历史关头的抉择留下一页']]
];
function choices(i){return i===0?SCENES[0].options:variants[i][historyPath[i-1]?.choice||0]}
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const MAP_PTS=[[505.9,310.1],[436.2,307.3],[411.6,292],[364.4,260.6],[363,256],[367.6,232.3],[425.5,198.1]],MAP_VB=[760,480],WALK_MS=1050;
let reached=-1;
function mapNode(){return `<div class="mapwalk">${ROUTE_MAP}<div class="walker" style="left:${MAP_PTS[0][0]/MAP_VB[0]*100}%;top:${MAP_PTS[0][1]/MAP_VB[1]*100}%"><img src="media/mascot.png" alt="小红军通信员"></div></div>`}
const STATION_NAMES=['于都','黎平','遵义','夹金山','两河口','草地','吴起镇'];
function markFootprints(host,unlocked){
 host.querySelectorAll('g[data-stop]').forEach(g=>{
  let n=+g.dataset.stop,c=g.querySelector('circle'),old=g.querySelector('.foot');
  if(old)old.remove();
  if(n>unlocked||!c)return;
  let x=+c.getAttribute('cx'),y=+c.getAttribute('cy'),f=document.createElementNS('http://www.w3.org/2000/svg','g');
  f.setAttribute('class','foot');
  f.innerHTML=`<ellipse cx="${x+13}" cy="${y+17}" rx="6.4" ry="3.4" transform="rotate(-22 ${x+13} ${y+17})"/><ellipse cx="${x+24}" cy="${y+10}" rx="5.4" ry="2.9" transform="rotate(-22 ${x+24} ${y+10})"/>`;
  g.appendChild(f);
 });
}
function stopDots(host,unlocked,noFoot){host.querySelectorAll('g[data-stop]').forEach(g=>{let n=+g.dataset.stop;g.classList.toggle('locked',n>unlocked);g.classList.toggle('hit',n<=unlocked)});noFoot||markFootprints(host,unlocked)}
function placeWalker(host,idx,animate){let w=host.querySelector('.walker');if(!w)return;if(!animate)w.style.transition='none';w.style.left=(MAP_PTS[idx][0]/MAP_VB[0]*100)+'%';w.style.top=(MAP_PTS[idx][1]/MAP_VB[1]*100)+'%';if(!animate){void w.offsetWidth;w.style.transition=''}else{w.classList.add('walking');setTimeout(()=>w.classList.remove('walking'),WALK_MS+80)}}
function stop(){if(video){video.pause();video=null}}
function cover(){stop();screen='cover';step=-1;historyPath=[];main.innerHTML=`<section class="hero"><div class="heroText"><p class="eyebrow">历史互动纪事 · 90 周年特别篇</p><h1>长征电报</h1><h2>一封未送达的信</h2><p class="lead">从 2026 年回望长征胜利 90 周年。沿着历史路线，听见风雪与岁月，在一次次选择中整理属于你的长征记录。</p><div class="actions"><button class="primary" id="begin">播放开场动画</button><button id="coverWall">浏览公共留言</button></div><p class="muted">约数分钟 · 建议开启声音 · 6 站互动</p></div><div class="mapbox">${mapNode()}<p>代表性地点及路线示意 · 于都至陕北</p></div></section>`;
 $('begin').onclick=()=>film(-1);$('coverWall').onclick=()=>openWall();let hero=main.querySelector('.mapwalk');if(hero){stopDots(hero,6,true);placeWalker(hero,0,false)}}
function rail(){return '<div class="rail">'+SCENES.map((s,i)=>`<span class="${i===step?'active':i<step?'done':''}">${i+1} · ${s.place}</span>`).join('')+'<span>陕北</span></div>'}
const SOURCES=['media/opening.mp4','media/opening.webm'];
function film(i){
 stop();step=i;screen='film';if(i>=0)reached=Math.max(reached,i);let opening=i<0,s=opening?null:SCENES[i],range=CHAPTERS[i+1],start=range[0],end=range[1];
 main.innerHTML=`<section class="screen"><p class="eyebrow">${opening?'序章 · 时间回溯':`第 ${i+1} 站 · ${s.date}`}</p><h2>${opening?'从 2026 回到 1934':s.place+' · '+s.title}</h2>${opening?'':rail()}<div class="stage"><video id="film" playsinline webkit-playsinline preload="metadata" poster="media/poster.jpg"></video><button class="bigPlay" id="bigPlay" hidden>▶ 点击播放</button><p class="loadTip" id="loadTip">视频加载中…</p></div><div class="stageControls"><button id="pause">暂停</button><button id="replay">重播</button><button id="full">全屏</button><button id="skip">跳过</button><label class="rateBox">倍速 <select id="rate"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><div class="progress"><i id="bar"></i></div><span id="time">加载中</span></div><div id="after" class="choices" hidden></div><p class="muted">本段视频播放结束后出现选择。</p></section>`;
 video=$('film');let v=video,finished=false,ready=false,frame=0,srcIndex=0;v.muted=!sound;v.playbackRate=rate;
 const bigPlay=$('bigPlay'),loadTip=$('loadTip'),rateSel=$('rate'),skipBtn=$('skip');
 rateSel.value=String(rate);
 rateSel.onchange=()=>{rate=+rateSel.value||1;if(video===v)v.playbackRate=rate;try{localStorage.setItem('lmRate',rate)}catch{}};
 skipBtn.onclick=()=>{if(!active()||finished)return;complete()};
 function active(){return video===v&&v.isConnected}
 function complete(){if(!active()||finished)return;finished=true;v.pause();$('bar').style.width='100%';$('time').textContent='播放结束';$('pause').textContent='继续';reveal(i)}
 function update(){if(!active())return;let p=Math.max(0,Math.min(1,(v.currentTime-start)/(end-start)));$('bar').style.width=(p*100)+'%';
  if(ready&&!finished&&v.currentTime>=end-.035)complete();
 }
 function tick(){if(!active()||finished)return;update();if(!v.paused)frame=requestAnimationFrame(tick)}
 function play(){if(!active())return;let r=v.play();if(r&&r.catch)r.catch(()=>{if(!active())return;$('time').textContent='点击播放按钮开始';$('pause').textContent='继续';bigPlay.hidden=false;bigPlay.textContent='▶ 点击播放'})}
 bigPlay.onclick=()=>{bigPlay.hidden=true;play()};
 v.onloadedmetadata=()=>{if(!active())return;if(start>.01){v.currentTime=start}else{ready=true;play()}};
 v.onseeked=()=>{if(!active())return;ready=true;play()};
 v.oncanplay=()=>{if(active()){loadTip.hidden=true;v.playbackRate=rate}};
 v.onwaiting=()=>{if(active()){loadTip.hidden=false;loadTip.textContent='缓冲中…'}};
 v.onplaying=()=>{if(active()){loadTip.hidden=true;v.playbackRate=rate}};
 v.ontimeupdate=update;v.onplay=()=>{if(!active())return;v.playbackRate=rate;bigPlay.hidden=true;$('pause').textContent='暂停';$('time').textContent='播放中';cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)};
 v.onpause=()=>{if(active()&&!finished){$('pause').textContent='继续';$('time').textContent='已暂停'}};
 v.onended=complete;
 v.onerror=()=>{if(!active())return;
  if(srcIndex<SOURCES.length-1){srcIndex++;ready=false;v.src=SOURCES[srcIndex]+'?edition=12';v.load();$('time').textContent='正在切换播放格式…';return}
  loadTip.hidden=true;$('time').textContent='视频加载失败，请刷新页面后重试。'};
 $('pause').onclick=()=>{if(finished){finished=false;$('after').hidden=true;v.currentTime=start;return}if(v.paused)play();else v.pause()};
 $('replay').onclick=()=>{finished=false;$('after').hidden=true;if(Math.abs(v.currentTime-start)<.02)play();else v.currentTime=start};
 $('full').onclick=()=>{if(v.webkitEnterFullscreen){v.webkitEnterFullscreen();return}let el=document.querySelector('.stage');if(document.fullscreenElement)document.exitFullscreen();else el.requestFullscreen?.()};
 v.src=SOURCES[0]+'?edition=12';v.load();
}

function reveal(i){let box=$('after');box.hidden=false;if(i<0){box.innerHTML='<button class="primary" id="next">进入 1934 年 · 于都</button>'; $('next').onclick=()=>film(0);return}
 let opts=choices(i);box.innerHTML='<div class="panel"><p class="eyebrow">轮到你记录</p><h3>'+safe(SCENES[i].title)+' · 你的选择</h3><div class="choiceGrid">'+opts.map((o,j)=>`<button class="choice" data-choice="${j}"><b>${j?'B':'A'} · ${safe(o)}</b><small>选择后查看相关史实与记录</small></button>`).join('')+'</div></div>';
 box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(i,+b.dataset.choice));
}
function choose(i,j){let s=SCENES[i],label=choices(i)[j],beat=BRANCH_BEATS[i][i===0?0:historyPath[i-1].choice][j];historyPath[i]={choice:j,label,place:s.place,feedback:beat};screen='fact';
 main.innerHTML=`<section class="screen"><p class="eyebrow">第 ${i+1} 站 · 记录已收录</p><div class="panel"><h2>${safe(label)}</h2><p>${safe(beat)}</p><div class="fact"><p class="eyebrow">历史卡片 · ${safe(s.date)}</p><h3>${safe(s.place)} · 真实历史</h3><p>${safe(s.fact)}</p><a href="${safe(s.url)}" target="_blank" rel="noopener">查看资料来源 ↗</a></div><p class="muted">你的选择决定记录重点与后续可选线索。故事中的记录员与信件为虚构，历史事件依据资料呈现。</p><button class="primary" id="next">${i===5?'查看旅程档案':'前往 '+SCENES[i+1].place}</button></div></section>`;
 $('next').onclick=i===5?ending:()=>walkStop(i);
}
function walkStop(from){
 stop();screen='map';reached=Math.max(reached,from);let to=from+1;
 main.innerHTML=`<section class="screen"><p class="eyebrow">第 ${to+1} 站即将抵达</p><h2>${SCENES[to].place} · ${SCENES[to].date}</h2><div class="mapbox">${mapNode()}<p class="walkNote" id="walkNote">小通信员背好挎包，从${SCENES[from].place}出发</p></div><div class="actions"><button class="primary" id="arrive">直接前往 ${SCENES[to].place}</button></div></section>`;
 let host=main.querySelector('.mapwalk');stopDots(host,from);
 placeWalker(host,from,false);
 requestAnimationFrame(()=>requestAnimationFrame(()=>placeWalker(host,to,true)));
 let note=$('walkNote'),t1=setTimeout(()=>{if(note)note.textContent='沿着电报上的线索，路过一个个还没点亮的站'},Math.round(WALK_MS*.45)),t2=setTimeout(()=>{if(note)note.textContent='已抵达 '+SCENES[to].place+'，把这一段记进电报里'},WALK_MS+120);
 let t=setTimeout(()=>film(to),2600);
 $('arrive').onclick=()=>{clearTimeout(t);clearTimeout(t1);clearTimeout(t2);film(to)};
}
function ending(){stop();screen='ending';reached=5;let people=historyPath[5]?.choice===0,edition=historyPath[2].choice*2+historyPath[4].choice;
 let selected=people?[0,3,5]:[1,2,4],title=END_TITLES[edition][people?0:1];
 main.innerHTML=`<section class="screen"><p class="eyebrow">终章 · 1936 年长征胜利</p><div class="panel"><h2>${title}</h2><p class="lead">旅程已抵达陕北的历史回望。你选择了${people?'为长征中的人':'为历史关头的抉择'}留下记录。</p><div class="archive">${selected.map(i=>`<div><b>${safe(SCENES[i].place)}</b> · ${safe(SCENES[i].fact)}</div>`).join('')}</div><h3>你的记录路线</h3><div class="archive">${historyPath.map(h=>`<div><b>${safe(h.place)} · ${safe(h.label)}</b><br>${safe(h.feedback)}</div>`).join('')}</div><h3>愿意留下寄语吗？</h3><p>你可以写下对长征的感谢，或对革命先烈的缅怀。公开留言经审核后会汇入公共留言墙，供其他访问者阅读。</p><div class="actions"><button class="primary" id="write">写下寄语</button><button id="read">浏览留言墙</button><button id="finish">结束旅程</button></div><div id="formArea"></div></div></section>`;
 $('write').onclick=()=>messageForm($('formArea'));$('read').onclick=()=>openWall();$('finish').onclick=cover;
}
function messageForm(el){el.innerHTML=`<form id="messageForm"><label>寄语类型 <select id="kind"><option>感谢长征</option><option>缅怀先烈</option></select></label><label>署名（选填） <input id="author" maxlength="16" placeholder="匿名"></label><label>你的寄语（最多 100 字）<textarea id="message" maxlength="100" required></textarea></label><label><input id="consent" type="checkbox" required> 我同意审核通过后公开展示这段寄语</label><button class="primary" type="submit">提交审核</button><p id="status" role="status" class="muted"></p></form>`;
 $('messageForm').onsubmit=async e=>{e.preventDefault();let status=$('status');status.textContent='正在提交…';try{await LM.submitMessage({kind:$('kind').value,author:$('author').value,message:$('message').value,consent:$('consent').checked});el.innerHTML='<div class="fact">寄语已提交，审核通过后会出现在公共留言墙。</div>'}catch(err){status.textContent=err.message||'提交失败，请稍后再试。'}};
}
function showModal(title,html){wasPlaying=!!video&&!video.paused;if(wasPlaying)video.pause();$('modalTitle').textContent=title;$('modalBody').innerHTML=html;modal.showModal()}
function openWall(){showModal('公共留言墙','<p class="muted">正在读取公开寄语…</p>');loadWall()}
async function loadWall(kind='',offset=0){let body=$('modalBody');try{let d=await LM.listMessages(kind,offset);
 body.innerHTML=`<label>筛选 <select id="filter"><option value="">全部寄语</option><option>感谢长征</option><option>缅怀先烈</option></select></label><div class="wallGrid">${d.items.map(m=>`<article class="note"><small>${safe(m.kind)} · ${safe(m.created.slice(0,10))}</small><p>${safe(m.message)}</p><small>—— ${safe(m.author)}</small></article>`).join('')||'<p>暂时还没有公开寄语。</p>'}</div><div class="actions">${offset?'<button id="prev">上一页</button>':''}${d.more?'<button id="more">下一页</button>':''}<button id="writeWall">写寄语</button></div><div id="wallForm"></div>`;
 $('filter').value=kind;$('filter').onchange=e=>loadWall(e.target.value);if($('prev'))$('prev').onclick=()=>loadWall(kind,Math.max(0,offset-24));if($('more'))$('more').onclick=()=>loadWall(kind,offset+24);$('writeWall').onclick=()=>messageForm($('wallForm'));
 }catch{body.innerHTML='<p>暂时无法读取留言墙，请稍后再试。</p>'}}
$('closeModal').onclick=()=>modal.close();modal.onclose=()=>{if(wasPlaying&&video)video.play().catch(()=>{});wasPlaying=false};
$('mapBtn').onclick=()=>openMap();
function openMap(){
 let unlocked=screen==='ending'?6:Math.max(0,reached);
 showModal('长征旅程地图',`${mapNode()}<p class="walkNote" id="mapNote">${unlocked>=6?'全部站点都已解锁：点任意一站，小通信员会走过去并带你回看。':'已解锁到第 '+(Math.min(unlocked,5)+1)+' 站，亮着的站可以点，灰的还没走到。'}</p>`);
 let host=$('modalBody').querySelector('.mapwalk');stopDots(host,unlocked);placeWalker(host,screen==='ending'?6:Math.max(0,step),false);
 let busy=false,note=$('mapNote');
 host.querySelectorAll('g[data-stop]').forEach(g=>{let n=+g.dataset.stop;g.onclick=()=>{if(busy||n>unlocked)return;busy=true;if(note)note.textContent='小通信员正向 '+STATION_NAMES[n]+' 走去';placeWalker(host,n,true);wasPlaying=false;
   setTimeout(()=>{if(note)note.textContent='到了 '+STATION_NAMES[n]+'，翻开这一页'},WALK_MS-160);
   setTimeout(()=>{modal.close();n>=6?ending():film(n)},WALK_MS+520)}});
}
$('wallBtn').onclick=openWall;$('home').onclick=e=>{e.preventDefault();if(modal.open)modal.close();cover()};
$('soundBtn').onclick=()=>{sound=!sound;$('soundBtn').textContent=sound?'声音开启':'声音关闭';$('soundBtn').setAttribute('aria-pressed',String(sound));if(video)video.muted=!sound};
cover();
