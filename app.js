const CHAPTERS=[[0,21.554],[21.554,45.978],[45.978,78.248],[78.248,113.446],[113.446,140.198],[140.198,176.044],[176.044,212.766]];
const $=id=>document.getElementById(id),main=$('main'),modal=$('modal');
let step=-1,historyPath=[],sound=true,screen='cover',video=null,wasPlaying=false;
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
function stop(){if(video){video.pause();video=null}}
function cover(){stop();screen='cover';step=-1;historyPath=[];main.innerHTML=`<section class="hero"><div class="heroText"><p class="eyebrow">历史互动纪事 · 90 周年特别篇</p><h1>长征电报</h1><h2>一封未送达的信</h2><p class="lead">从 2026 年回望长征胜利 90 周年。沿着历史路线，听见风雪与岁月，在一次次选择中整理属于你的长征记录。</p><div class="actions"><button class="primary" id="begin">播放开场动画</button><button id="coverWall">浏览公共留言</button></div><p class="muted">约数分钟 · 建议开启声音 · 6 站互动</p></div><div class="mapbox">${ROUTE_MAP}<p>代表性地点及路线示意 · 于都至陕北</p></div></section>`;
 $('begin').onclick=()=>film(-1);$('coverWall').onclick=()=>openWall()}
function rail(){return '<div class="rail">'+SCENES.map((s,i)=>`<span class="${i===step?'active':i<step?'done':''}">${i+1} · ${s.place}</span>`).join('')+'<span>陕北</span></div>'}
const SOURCES=['media/opening.mp4','media/opening.webm'];
function film(i){
 stop();step=i;screen='film';let opening=i<0,s=opening?null:SCENES[i],range=CHAPTERS[i+1],start=range[0],end=range[1];
 main.innerHTML=`<section class="screen"><p class="eyebrow">${opening?'序章 · 时间回溯':`第 ${i+1} 站 · ${s.date}`}</p><h2>${opening?'从 2026 回到 1934':s.place+' · '+s.title}</h2>${opening?'':rail()}<div class="stage"><video id="film" playsinline webkit-playsinline preload="metadata" poster="media/poster.jpg"></video><button class="bigPlay" id="bigPlay" hidden>▶ 点击播放</button><p class="loadTip" id="loadTip">视频加载中…</p></div><div class="stageControls"><button id="pause">暂停</button><button id="replay">重播</button><button id="full">全屏</button><div class="progress"><i id="bar"></i></div><span id="time">加载中</span></div><div id="after" class="choices" hidden></div><p class="muted">本段视频播放结束后出现选择。</p></section>`;
 video=$('film');let v=video,finished=false,ready=false,frame=0,srcIndex=0;v.muted=!sound;
 const bigPlay=$('bigPlay'),loadTip=$('loadTip');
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
 v.oncanplay=()=>{if(active()){loadTip.hidden=true}};
 v.onwaiting=()=>{if(active()){loadTip.hidden=false;loadTip.textContent='缓冲中…'}};
 v.onplaying=()=>{if(active()){loadTip.hidden=true}};
 v.ontimeupdate=update;v.onplay=()=>{if(!active())return;bigPlay.hidden=true;$('pause').textContent='暂停';$('time').textContent='播放中';cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)};
 v.onpause=()=>{if(active()&&!finished){$('pause').textContent='继续';$('time').textContent='已暂停'}};
 v.onended=complete;
 v.onerror=()=>{if(!active())return;
  if(srcIndex<SOURCES.length-1){srcIndex++;ready=false;v.src=SOURCES[srcIndex]+'?edition=6';v.load();$('time').textContent='正在切换播放格式…';return}
  loadTip.hidden=true;$('time').textContent='视频加载失败，请刷新页面后重试。'};
 $('pause').onclick=()=>{if(finished){finished=false;$('after').hidden=true;v.currentTime=start;return}if(v.paused)play();else v.pause()};
 $('replay').onclick=()=>{finished=false;$('after').hidden=true;if(Math.abs(v.currentTime-start)<.02)play();else v.currentTime=start};
 $('full').onclick=()=>{if(v.webkitEnterFullscreen){v.webkitEnterFullscreen();return}let el=document.querySelector('.stage');if(document.fullscreenElement)document.exitFullscreen();else el.requestFullscreen?.()};
 v.src=SOURCES[0]+'?edition=6';v.load();
}

function reveal(i){let box=$('after');box.hidden=false;if(i<0){box.innerHTML='<button class="primary" id="next">进入 1934 年 · 于都</button>'; $('next').onclick=()=>film(0);return}
 let opts=choices(i);box.innerHTML='<div class="panel"><p class="eyebrow">轮到你记录</p><h3>'+safe(SCENES[i].title)+' · 你的选择</h3><div class="choiceGrid">'+opts.map((o,j)=>`<button class="choice" data-choice="${j}"><b>${j?'B':'A'} · ${safe(o)}</b><small>选择后查看相关史实与记录</small></button>`).join('')+'</div></div>';
 box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(i,+b.dataset.choice));
}
function choose(i,j){let s=SCENES[i],label=choices(i)[j],beat=BRANCH_BEATS[i][i===0?0:historyPath[i-1].choice][j];historyPath[i]={choice:j,label,place:s.place,feedback:beat};screen='fact';
 main.innerHTML=`<section class="screen"><p class="eyebrow">第 ${i+1} 站 · 记录已收录</p><div class="panel"><h2>${safe(label)}</h2><p>${safe(beat)}</p><div class="fact"><p class="eyebrow">历史卡片 · ${safe(s.date)}</p><h3>${safe(s.place)} · 真实历史</h3><p>${safe(s.fact)}</p><a href="${safe(s.url)}" target="_blank" rel="noopener">查看资料来源 ↗</a></div><p class="muted">你的选择决定记录重点与后续可选线索。故事中的记录员与信件为虚构，历史事件依据资料呈现。</p><button class="primary" id="next">${i===5?'查看旅程档案':'前往 '+SCENES[i+1].place}</button></div></section>`;
 $('next').onclick=()=>i===5?ending():film(i+1);
}
function ending(){stop();screen='ending';let people=historyPath[5]?.choice===0,edition=historyPath[2].choice*2+historyPath[4].choice;
 let selected=people?[0,3,5]:[1,2,4],title=END_TITLES[edition][people?0:1];
 main.innerHTML=`<section class="screen"><p class="eyebrow">终章 · 1936 年长征胜利</p><div class="panel"><h2>${title}</h2><p class="lead">旅程已抵达陕北的历史回望。你选择了${people?'为长征中的人':'为历史关头的抉择'}留下记录。</p><div class="archive">${selected.map(i=>`<div><b>${safe(SCENES[i].place)}</b> · ${safe(SCENES[i].fact)}</div>`).join('')}</div><h3>你的记录路线</h3><div class="archive">${historyPath.map(h=>`<div><b>${safe(h.place)} · ${safe(h.label)}</b><br>${safe(h.feedback)}</div>`).join('')}</div><h3>愿意留下寄语吗？</h3><p>你可以写下对长征的感谢，或对革命先烈的缅怀。公开留言经审核后会汇入公共留言墙，供其他访问者阅读。</p><div class="actions"><button class="primary" id="write">写下寄语</button><button id="read">浏览留言墙</button><button id="finish">结束旅程</button></div><div id="formArea"></div></div></section>`;
 $('write').onclick=()=>messageForm($('formArea'));$('read').onclick=()=>openWall();$('finish').onclick=cover;
}
function messageForm(el){el.innerHTML=`<form id="messageForm"><label>寄语类型 <select id="kind"><option>感谢长征</option><option>缅怀先烈</option></select></label><label>署名（选填） <input id="author" maxlength="16" placeholder="匿名"></label><label>你的寄语（最多 100 字）<textarea id="message" maxlength="100" required></textarea></label><label><input id="consent" type="checkbox" required> 我同意审核通过后公开展示这段寄语</label><button class="primary" type="submit">提交审核</button><p id="status" role="status" class="muted"></p></form>`;
 $('messageForm').onsubmit=async e=>{e.preventDefault();let status=$('status');status.textContent='正在提交…';try{let r=await fetch('/api/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:$('kind').value,author:$('author').value,message:$('message').value,consent:$('consent').checked})});let d=await r.json();if(!r.ok)throw Error(d.error);el.innerHTML='<div class="fact">寄语已提交，审核通过后会出现在公共留言墙。</div>'}catch(err){status.textContent=err.message||'提交失败，请检查服务是否运行。'}};
}
function showModal(title,html){wasPlaying=!!video&&!video.paused;if(wasPlaying)video.pause();$('modalTitle').textContent=title;$('modalBody').innerHTML=html;modal.showModal()}
function openWall(){showModal('公共留言墙','<p class="muted">正在读取公开寄语…</p>');loadWall()}
async function loadWall(kind='',offset=0){let body=$('modalBody');try{let r=await fetch('/api/messages?kind='+encodeURIComponent(kind)+'&offset='+offset);if(!r.ok)throw Error();let d=await r.json();
 body.innerHTML=`<label>筛选 <select id="filter"><option value="">全部寄语</option><option>感谢长征</option><option>缅怀先烈</option></select></label><div class="wallGrid">${d.items.map(m=>`<article class="note"><small>${safe(m.kind)} · ${safe(m.created.slice(0,10))}</small><p>${safe(m.message)}</p><small>—— ${safe(m.author)}</small></article>`).join('')||'<p>暂时还没有公开寄语。</p>'}</div><div class="actions">${offset?'<button id="prev">上一页</button>':''}${d.more?'<button id="more">下一页</button>':''}<button id="writeWall">写寄语</button></div><div id="wallForm"></div>`;
 $('filter').value=kind;$('filter').onchange=e=>loadWall(e.target.value);if($('prev'))$('prev').onclick=()=>loadWall(kind,Math.max(0,offset-24));if($('more'))$('more').onclick=()=>loadWall(kind,offset+24);$('writeWall').onclick=()=>messageForm($('wallForm'));
 }catch{body.innerHTML='<p>暂时无法读取留言墙。请通过体验服务打开网页，并确认服务正在运行。</p>'}}
$('closeModal').onclick=()=>modal.close();modal.onclose=()=>{if(wasPlaying&&video)video.play().catch(()=>{});wasPlaying=false};
$('mapBtn').onclick=()=>showModal('长征旅程地图','<div class="mapbox">'+ROUTE_MAP+'<p>代表性地点及路线示意，陕北为旅程历史回望。</p></div>');
$('wallBtn').onclick=openWall;$('home').onclick=e=>{e.preventDefault();if(modal.open)modal.close();cover()};
$('soundBtn').onclick=()=>{sound=!sound;$('soundBtn').textContent=sound?'声音开启':'声音关闭';$('soundBtn').setAttribute('aria-pressed',String(sound));if(video)video.muted=!sound};
cover();
