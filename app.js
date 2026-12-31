const CHAPTERS=[[0,21.567],[21.567,46.0],[46.0,78.267],[78.267,113.467],[113.467,140.234],[140.234,176.08],[176.08,212.813]];
const $=id=>document.getElementById(id),main=$('main'),modal=$('modal');
// 留言墙总开关：纯静态托管（GitHub Pages / Netlify / Cloudflare Pages）没有后端时为 false。
// 以后恢复留言（接入 Supabase 或自建 Node 服务）时，把这里改回 true，并去掉 index.html 顶部留言按钮上的 hidden。
const WALL_ON=false;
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
const MAP_PTS=[[566,392],[398,388],[380,322],[250,300],[288,246],[372,200],[520,118]],MAP_VB=[760,480],WALK_MS=1050;
const NODES=[[1340,905],[350,912],[250,775],[190,605],[180,475],[360,312],[600,155]],MAP_IM=[1600,1110];
const LEGS=[
  [[1340,905],[1316.1,909.1],[1292.2,913.3],[1268.4,917.5],[1244.5,921.6],[1220.5,925.5],[1196.6,929.1],[1172.6,932.4],[1148.5,935.2],[1124.4,937.4],[1100.2,939.3],[1076,940.8],[1051.8,942.1],[1027.6,943.1],[1003.4,943.9],[979.1,944.5],[954.9,944.9],[930.7,945.1],[906.4,945],[882.2,944.6],[858,944],[833.7,943.1],[809.5,942.2],[785.3,941.1],[761.1,940],[736.9,938.9],[712.7,937.7],[688.5,936.3],[664.3,934.9],[640.1,933.4],[615.9,931.8],[591.7,930.2],[567.5,928.5],[543.3,926.8],[519.2,925.1],[495,923.3],[470.8,921.4],[446.7,919.6],[422.5,917.7],[398.3,915.8],[374.2,913.9],[350,912]],
  [[350,912],[347.7,908.6],[345.4,905.1],[343.1,901.7],[340.7,898.3],[338.4,894.8],[336.1,891.4],[333.8,888],[331.5,884.6],[329.1,881.2],[326.8,877.7],[324.4,874.3],[322.1,870.9],[319.7,867.6],[317.3,864.2],[314.9,860.8],[312.5,857.4],[310.1,854.1],[307.6,850.7],[305.2,847.4],[302.8,844],[300.3,840.7],[297.9,837.3],[295.4,834],[293,830.7],[290.5,827.4],[288,824.1],[285.6,820.7],[283.1,817.4],[280.6,814.1],[278,810.9],[275.5,807.6],[273,804.3],[270.4,801],[267.9,797.8],[265.3,794.5],[262.8,791.3],[260.2,788],[257.7,784.8],[255.1,781.5],[252.5,778.3],[250,775]],
  [[250,775],[248.6,770.8],[247.3,766.6],[245.9,762.4],[244.5,758.3],[243.2,754.1],[241.8,749.9],[240.4,745.7],[239,741.5],[237.7,737.3],[236.3,733.2],[234.9,729],[233.6,724.8],[232.2,720.6],[230.8,716.4],[229.5,712.2],[228.2,708],[226.8,703.8],[225.5,699.6],[224.2,695.4],[222.9,691.2],[221.5,687],[220.2,682.8],[218.8,678.7],[217.4,674.5],[215.9,670.3],[214.4,666.2],[212.9,662.1],[211.2,658],[209.4,654],[207.5,650],[205.6,646.1],[203.6,642.1],[201.7,638.2],[199.8,634.2],[198.1,630.1],[196.5,626],[195.1,621.9],[193.7,617.7],[192.5,613.5],[191.2,609.2],[190,605]],
  [[190,605],[189.7,601.8],[189.4,598.7],[189,595.5],[188.7,592.3],[188.4,589.2],[188.1,586],[187.7,582.8],[187.4,579.7],[187.1,576.5],[186.8,573.4],[186.5,570.2],[186.2,567],[185.9,563.9],[185.6,560.7],[185.3,557.5],[185,554.4],[184.7,551.2],[184.4,548],[184.1,544.9],[183.8,541.7],[183.5,538.5],[183.2,535.3],[182.9,532.2],[182.7,529],[182.4,525.8],[182.2,522.7],[182,519.5],[181.8,516.3],[181.6,513.1],[181.4,510],[181.3,506.8],[181.1,503.6],[181,500.4],[180.9,497.3],[180.7,494.1],[180.6,490.9],[180.5,487.7],[180.4,484.5],[180.2,481.4],[180.1,478.2],[180,475]],
  [[180,475],[184.2,470.8],[188.4,466.7],[192.6,462.5],[196.8,458.3],[201,454.1],[205.2,449.9],[209.4,445.8],[213.7,441.6],[217.9,437.5],[222.2,433.4],[226.4,429.3],[230.7,425.2],[235.1,421.1],[239.4,417.1],[243.7,413.1],[248.1,409],[252.5,405],[256.8,401],[261.2,397],[265.6,393.1],[270,389.1],[274.4,385.1],[278.8,381.2],[283.3,377.2],[287.7,373.3],[292.1,369.4],[296.6,365.5],[301.1,361.6],[305.6,357.7],[310.1,353.9],[314.6,350],[319.1,346.2],[323.6,342.4],[328.2,338.6],[332.7,334.8],[337.3,331],[341.8,327.2],[346.4,323.4],[350.9,319.6],[355.5,315.8],[360,312]],
  [[360,312],[365.7,308],[371.5,304],[377.2,300],[383,296],[388.7,292],[394.4,288],[400.2,284],[405.9,280],[411.7,276],[417.4,272],[423.2,268],[429,264.1],[434.7,260.1],[440.5,256.2],[446.3,252.2],[452,248.2],[457.8,244.3],[463.6,240.3],[469.3,236.3],[475.1,232.4],[480.9,228.5],[486.7,224.6],[492.5,220.7],[498.4,216.8],[504.2,213],[510.1,209.2],[516,205.5],[522,201.7],[527.9,198.1],[533.9,194.4],[539.9,190.8],[545.9,187.2],[551.9,183.6],[557.9,180],[563.9,176.4],[569.9,172.8],[575.9,169.3],[581.9,165.7],[588,162.2],[594,158.6],[600,155]]
];
function legPoints(a,b){const out=[];if(a===b)return out;
 if(a<b){for(let i=a;i<b;i++)out.push(...LEGS[i])}else{for(let i=a-1;i>=b;i--)out.push(...LEGS[i].slice().reverse())}
 return out}
function animateWalker(host,pts,ms,done){let w=host.querySelector('.walker');if(!w||!pts||pts.length<2){if(done)done();return}
 const ds=[0];for(let i=1;i<pts.length;i++)ds.push(ds[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 const L=ds[ds.length-1],t0=Date.now();
 if(host._walkTimer)clearInterval(host._walkTimer);
 w.style.transition='none';w.classList.add('walking');
 const pos=s=>{let i=1;while(i<ds.length-1&&ds[i]<s)i++;const u=(s-ds[i-1])/Math.max(ds[i]-ds[i-1],1e-6);
  return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*u,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*u]};
 host._walkTimer=setInterval(()=>{const k=Math.min(1,(Date.now()-t0)/Math.max(ms,1)),p=pos(L*k);
  w.style.left=(p[0]/MAP_IM[0]*100)+'%';w.style.top=(p[1]/MAP_IM[1]*100)+'%';
  if(k>=1){clearInterval(host._walkTimer);host._walkTimer=null;w.classList.remove('walking');if(done)done()}},30)}
let reached=-1;
const POSES={wave:'media/mascot_wave.png',read:'media/mascot_read.png',letter:'media/mascot_letter.png',salute:'media/mascot_salute.png',run:'media/mascot_run.png'};
const TYPED=['一九三四年十月，江西于都。','一九三四年十二月，贵州黎平。','一九三五年一月，贵州遵义。','一九三五年六月，四川夹金山。','一九三五年六月，四川两河口。','一九三五年八月，川西草地。'];
const SEALS=['于','黎','遵','雪','议','草'];
const TRAIL=[['1934.10','于都'],['1934.12','黎平'],['1935.01','遵义'],['1935.06','夹金山'],['1935.06','两河口'],['1935.08','草地'],['1935.10','吴起镇']];
const ARCH_CARDS=[['史实档案','七站史料与出处，逐条列在各站卡片里'],['记录员手记','你的每次选择都成一页手记'],['未送达的信','一封虚构的信，最终没能送到']];
const ARCH_TEXT=[['史实档案','每一站的史实卡片都来自公开的政府与党史网站，卡片下方可点击原文溯源。故事中的记录员与信件为艺术虚构，史实部分按资料原意呈现。'],['记录员手记','你在每一站做出的选择，会被写成一段手记收进记录册。中途想回看前面选了什么、记了什么，点右上角“记录册”即可随时翻阅，不必退回地图。'],['未送达的信','这封信从于都出发，随队伍走过黎平、遵义、雪山与草地，最终没有送到收信人手里。标题里的“未送达”，正是这份记录的意义所在：写下，是为了不再遗失。']];
let ac=null;
function beep(f=520,d=.09,v=.05){if(!sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)(),o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.stop(ac.currentTime+d)}catch{}}
function typeLine(el,text){if(!el)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=text;el.classList.add('done');return}
 el.textContent='';let i=0,t=setInterval(()=>{if(!el.isConnected){clearInterval(t);return}el.textContent=text.slice(0,++i);if(i%4===0)beep(920,.018,.016);if(i>=text.length){clearInterval(t);el.classList.add('done');beep(660,.06,.03)}},46)}
const ic=(paths,cls='ic')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ST_ICONS=[
 'M3 20h18M5 20v-8l7-5 7 5v8M10 20v-5h4v5',
 'M12 3l7 6H5zM9 9v4h6V9M7 20h10M8 13v7M16 13v7',
 'M3 12l9-5 9 5M5 12v8h14v-8M10 20v-5h4v5',
 'M2 19l6-11 4 7 3-5 6 9z',
 'M3 16h18M5 16c0-5 3-8 7-8s7 3 7 8M8 16v-3M16 16v-3',
 'M4 20c0-6 2-9 3-13M9 20c0-4 1-7 2-11M14 20c0-5 1-8 2-12M19 20c0-3 1-5 2-7'
];
const ARCH_ICONS=['M6 3h8l4 4v14H6zM14 3v4h4M8 12h7M8 16h5','M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17h14','M3 6h18v12H3zM3 6l9 7 9-7'];
function timelineHtml(){return '<b class="yearTop">1934.10</b><ol class="trailV">'+TRAIL.slice(0,6).map(([d,n],i)=>`<li>${ic(ST_ICONS[i])}<span>${n}</span></li>`).join('')+'</ol><b class="yearBottom">1935.10</b>'}
function mapNode(){return `<div class="mapwalk" data-at="0">${ROUTE_MAP}<div class="walker" style="left:${NODES[0][0]/MAP_IM[0]*100}%;top:${NODES[0][1]/MAP_IM[1]*100}%"><img src="media/mascot.png" alt="小红军通信员"></div></div>`}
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
function placeWalker(host,idx,animate){let w=host.querySelector('.walker');if(!w)return;
 let lx=NODES[idx][0]/MAP_IM[0]*100,ly=NODES[idx][1]/MAP_IM[1]*100;
 host.dataset.at=idx;
 if(!animate)w.style.transition='none';w.style.left=lx+'%';w.style.top=ly+'%';
 if(!animate){void w.offsetWidth;w.style.transition=''}else{w.classList.add('walking');setTimeout(()=>w.classList.remove('walking'),WALK_MS+80)}}
function stop(){if(video){video.pause();video=null}}
function cover(){stop();screen='cover';step=-1;historyPath=[];
 const useImg=!location.search.includes('code=1')&&window.innerWidth>=720;
 const HOWTO=`<section class="howto"><div><b>01</b><h3>看一段</h3><p>每一站是一段按配音对齐的短片，可调倍速，也可以直接跳过。</p></div><div><b>02</b><h3>做一次选择</h3><p>读完史实资料再选，我会把这一页盖进记录册，随时可以翻看。</p></div>${WALL_ON?`<div><b>03</b><h3>留下一句</h3><p>写给长征，或写给先烈。审核通过后汇入公共留言墙。</p></div>`:`<div><b>03</b><h3>收好记录</h3><p>每一次选择都会盖进记录册，随时翻看你走过的六站与手记。</p></div>`}</section>`;
 const CODE=`<section class="homeStage"><div class="stageLeft">${timelineHtml()}</div><div class="stageCenter"><div class="mapSheet"><span class="mapTitle">长征路线图</span><span class="mapSeal" aria-hidden="true">长征</span>${mapNode()}<p class="mapFoot">代表性地点及路线示意 · 于都至陕北</p></div><div class="mapCta"><button class="marchBtn" id="begin"><span class="mbArrow">▸</span><span class="mbText"><b>重走长征路</b><small>体验一段伟大的旅程 · 约数分钟 · 建议开启声音</small></span></button>${WALL_ON?'<button class="linkBtn" id="coverWall">先去公共留言墙看看</button>':''}</div></div><div class="stageRight">${ARCH_CARDS.map((c,i)=>`<button class="archCard" data-arch="${i}">${ic(ARCH_ICONS[i])}<span class="acText"><b>${c[0]}</b><small>${c[1]}</small></span><span class="archStamp">${['史实','手记','信'][i]}</span></button>`).join('')}<div class="stageMascot"><img src="${POSES.wave}" alt="Q 版小红军通信员捧着电报向你挥手"><span class="floatNote">跟我走，第一站于都</span></div></div><img class="marchStrip" src="media/march.png" alt="红军长征行军剪影"></section>`;
 // 首屏热区：[key, left%, top%, width%, height%, 提示]
 const HOTS=[
  ['mapBtn','62.9','4.2','9.2','4.2','旅程地图'],
  ...(WALL_ON?[['wall','73.4','4.2','9.0','4.2','公共留言墙']]:[]),
  ['sound','83.0','4.2','11.2','4.2','声音开关'],
  ['map','16.1','18.7','59.1','74.2','点这里开始 · 重走长征路'],
  ['arch0','79.6','17.3','18.9','11.6','史实档案'],
  ['arch1','79.6','30.4','18.9','11.6','记录员手记'],
  ['arch2','79.6','43.4','18.9','12.8','未送达的信'],
  ['map','79.9','58.0','16.2','40.5','小红军 · 出发'],
 ];
 const IMG=`<section class="imgCover"><div class="imgStage"><img src="media/ref_p0.jpg?e=93" alt="长征路线图 · 于都至陕北">
${HOTS.map(h=>`<button class="hsp" data-hot="${h[0]}" style="left:${h[1]}%;top:${h[2]}%;width:${h[3]}%;height:${h[4]}%" aria-label="${h[5]}"><span>${h[5]}</span></button>`).join('')}
</div><div class="imgCta"><button class="marchBtn" id="begin"><span class="mbArrow">▸</span><span class="mbText"><b>重走长征路</b><small>体验一段伟大的旅程</small></span></button>${WALL_ON?'<button class="linkBtn" id="coverWall">先去公共留言墙看看</button>':''}</div></section>`;
 main.innerHTML=(useImg?IMG:CODE)+HOWTO;
 $('begin').onclick=()=>film(-1);{const cw=$('coverWall');if(cw)cw.onclick=()=>openWall();}
 main.querySelectorAll('[data-arch]').forEach(b=>b.onclick=()=>{let a=ARCH_TEXT[+b.dataset.arch];showModal(a[0],'<p>'+a[1]+'</p>')});
 main.querySelectorAll('[data-hot]').forEach(b=>b.onclick=()=>{let k=b.dataset.hot;
   if(k==='map')film(-1);else if(k==='wall')openWall();else if(k==='mapBtn')openMap();else if(k==='sound')$('soundBtn').click();
   else if(k==='arch0'||k==='arch1'||k==='arch2'){let a=ARCH_TEXT[+k.slice(4)];showModal(a[0],'<p>'+a[1]+'</p>')}});
 let hero=main.querySelector('.mapwalk');if(hero){stopDots(hero,6,true);placeWalker(hero,0,false)}
 syncLedger();}
function rail(){return '<div class="chPills">'+SCENES.map((s,i)=>`<span class="${i===step?'active':i<step?'done':''}">${s.place}</span>`).join('')+'<span class="far">吴起镇</span></div>'}
// 开场视频源顺序：优先腾讯云 COS 国内加速地址（免备案默认域名，支持 Range 206；新桶默认域名虽带强制下载头，但不影响 <video> 内嵌播放，已实测）。
// 建桶上传后，把完整 URL（含 https:// 与对象键，末尾不加查询参数）填入 COS_VIDEO_URL；留空则只用 GitHub Pages 相对路径，行为与旧版一致。
const COS_VIDEO_URL='https://changzheng-dianbao-tdhds7-1591514194.cos.ap-shanghai.myqcloud.com/opening.mp4';
const VIDEO_VER='95';
const withVer=u=>/^https?:\/\//i.test(u)?u:u+'?edition='+VIDEO_VER;
const SOURCES=[...(COS_VIDEO_URL?[COS_VIDEO_URL]:[]),'media/opening.mp4','media/opening.webm'];
function film(i){
 stop();step=i;screen='film';if(i>=0)reached=Math.max(reached,i);let opening=i<0,s=opening?null:SCENES[i],range=CHAPTERS[i+1],start=range[0],end=range[1];
 const useImg=location.search.includes('imgstation')&&window.innerWidth>=720&&!opening; // 站点页默认回到代码版（与序章一致），加 ?imgstation=1 可看图片壳
 const useShell=!location.search.includes('noshell')&&window.innerWidth>=900; // 概念页外框 + 中间嵌视频（?noshell=1 回到旧版）
 const CPID=(i,opening)=>opening?'序 / 1934':'0'+(i+1)+' / '+SCENES[i].place;
 let head='',railH='',stageH='',factH='',extraH='';
 if(useImg){
  head='';
  stageH=`<div class="stStage"><img class="stBg" src="media/st_base.jpg" alt="长征电报 · 站点页底图">
   <div class="stNav"><span class="stBrand"><i>长</i><b>长征电报</b><small>CHANGZHENG DIANBAO</small></span><span class="stNavIn">${[['旅程地图','mapBtn'],...(WALL_ON?[['公共留言墙','wall']]:[]),['记录册','ledger'],['声音','sound']].map(([t,k])=>`<button class="stNavBtn" data-hot="${k}">${t}</button>`).join('')}</span></div>
   <div class="stHead"><p class="stMeta">第 ${i+1} 站 · ${s.date}</p><h2 class="stTitle">${safe(s.place)} · ${safe(s.title)}</h2><span class="stSeal" aria-hidden="true">${SEALS[i]}</span></div>
   <div class="stPills">${SCENES.map((x,k)=>`<span class="${k===i?'on':''}">${safe(x.place)}</span>`).join('')}<span class="far">吴起镇</span></div>
   <video id="film" class="stVideo" playsinline webkit-playsinline preload="metadata" poster="media/poster.jpg"></video>
   <img class="stMascot" src="${POSES.read}" alt="">
   <span class="stTag">${CPID(i,opening)}</span>
   <p class="stCap"><span class="capTag">电报</span><span id="teleText"></span></p>
   <button class="bigPlay stBigPlay" id="bigPlay" hidden>▶ 点击播放</button>
   <div class="loadTip stLoad" id="loadTip"><img src="${POSES.run}" alt=""><span id="loadTipText">视频加载中…</span></div>
   <div class="stCtl"><div class="stProg"><i id="bar"></i></div><div class="stCtlRow">
     <button class="stHit" id="pause">暂停</button>
     <button class="stHit" id="replay">重播</button>
     <button class="stHit" id="skip2">跳过</button>
     <button class="stHit" id="skip">跳过</button>
     <label class="stRate">倍速<select id="rate"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>
     <span class="stTime" id="time">加载中</span>
   </div></div>
  </div>
  <div class="stFact"><div class="stFactHead"><b>历史卡片 · ${safe(s.date)}</b><span class="stFactSeal" aria-hidden="true">史实</span></div><p>${safe(s.fact)}</p><div class="stFactFoot"><span class="stKeys">${s.tokens.map(t=>`<i>${safe(t)}</i>`).join('')}</span><a href="${s.url}" target="_blank" rel="noreferrer">原文出处 ↗</a></div></div>
  <div class="stExtra"><div class="stMile"><span class="stMileLabel">旅程进度</span><span class="stDots">${SCENES.map((x,k)=>`<i class="${k<i?'done':k===i?'on':''}"></i>`).join('')}</span><b>${i+1} / 6</b><small>${i<5?'下一站 · '+safe(SCENES[i+1].place):'终点 · 吴起镇'}</small></div><div class="stJumps"><button data-hot="ledger">记录册</button>${WALL_ON?'<button data-hot="wall">留言墙</button>':''}<button data-hot="mapBtn">旅程地图</button></div></div>
  <div class="stFill"><img src="media/march.png" alt="红军长征行军剪影"></div>`;
 }else if(useShell){
  head=`<div class="chHead"><p class="chMeta">${opening?'序章 · 时间回溯':`第 ${i+1} 站 · ${s.date}`}</p><h2 class="chTitle">${opening?'从 2026 回到 1934':s.place+' · '+s.title}</h2>${opening?'':`<span class="chSeal" aria-hidden="true">${SEALS[i]}</span>`}</div>`;
  railH='';
  factH=opening?'':`<div class="stFact"><div class="stFactHead"><b>历史卡片 · ${safe(s.date)}</b><span class="stFactSeal" aria-hidden="true">史实</span></div><p>${safe(s.fact)}</p><div class="stFactFoot"><span class="stKeys">${s.tokens.map(t=>`<i>${safe(t)}</i>`).join('')}</span><a href="${s.url}" target="_blank" rel="noreferrer">原文出处 ↗</a></div></div>`;
  extraH=opening?'':`<div class="stExtra"><div class="stMile"><span class="stMileLabel">旅程进度</span><span class="stDots">${SCENES.map((x,k)=>`<i class="${k<i?'done':k===i?'on':''}"></i>`).join('')}</span><b>${i+1} / 6</b><small>${i<5?'下一站 · '+safe(SCENES[i+1].place):'终点 · 吴起镇'}</small></div><div class="stJumps"><button data-hot="ledger">记录册</button>${WALL_ON?'<button data-hot="wall">留言墙</button>':''}<button data-hot="mapBtn">旅程地图</button></div></div>`;
  stageH=`<div class="fsStage"><video id="film" class="fsVideo" playsinline webkit-playsinline preload="metadata" poster="media/poster.jpg"></video>
   <button class="fsHot hMap" data-hot="mapBtn" aria-label="旅程地图"></button>
   ${WALL_ON?'<button class="fsHot hWall" data-hot="wall" aria-label="公共留言墙"></button>':''}
   <button class="fsHot hSound" data-hot="sound" aria-label="声音开启"></button>
   <button class="fsHot hLedger" data-hot="ledger" aria-label="记录员手记"></button>
   <button class="fsHot hArchive" data-hot="archive" aria-label="史实档案"></button>
   <button class="fsHot hLetter" data-hot="letter" aria-label="未送达的信"></button>
   ${opening?'':SCENES.map((x,k)=>`<button class="fsHot hS${k}" data-hot="s${k}" aria-label="${safe(x.place)}"></button>`).join('')}
   <div class="capBar"><span class="capTag">电报</span><p id="teleText"></p></div>
   <button class="bigPlay" id="bigPlay" hidden>▶ 点击播放</button>
   <div class="loadTip" id="loadTip"><img src="${POSES.run}" alt=""><span id="loadTipText">视频加载中…</span></div>
   <div class="filmBar"><button id="pause">暂停</button><button id="replay">重播</button><button id="skip">跳过</button><label class="rateBox">倍速 <select id="rate"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><div class="progress"><i id="bar"></i></div><span id="time">加载中</span></div></div>`;
 }else{
  head=`<div class="chHead"><p class="chMeta">${opening?'序章 · 时间回溯':`第 ${i+1} 站 · ${s.date}`}</p><h2 class="chTitle">${opening?'从 2026 回到 1934':s.place+' · '+s.title}</h2>${opening?'':`<span class="chSeal" aria-hidden="true">${SEALS[i]}</span>`}</div>`;
  railH=opening?'':rail();
  stageH=`<div class="stage filmFrame">${opening?`<span class="filmTag">${CPID(i,opening)}</span>`:""}<video id="film" playsinline webkit-playsinline preload="metadata" poster="media/poster.jpg"></video><div class="capBar"><span class="capTag">电报</span><p id="teleText"></p></div><button class="bigPlay" id="bigPlay" hidden>▶ 点击播放</button><div class="loadTip" id="loadTip"><img src="${POSES.run}" alt=""><span id="loadTipText">视频加载中…</span></div><div class="filmBar"><button id="pause">暂停</button><button id="replay">重播</button><button id="skip">跳过</button><label class="rateBox">倍速 <select id="rate"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><div class="progress"><i id="bar"></i></div><span id="time">加载中</span></div></div>`;
 }
 document.body.classList.toggle("fsMode",!!useShell);
 main.innerHTML=useShell
  ?`<section class="screen station isShell">${stageH}<div class="fsBody">${head}${factH}${extraH}<div id="after" class="choices" hidden></div></div></section>`
  :`<section class="screen station${useImg?' isImg':''}">${head}${railH}${stageH}<div id="after" class="choices" hidden></div>${useImg?'':'<p class="muted">本段视频播放结束后出现选择。</p>'}</section>`;
 main.querySelectorAll('.stNav [data-hot], .stExtra [data-hot], .fsStage [data-hot]').forEach(b=>b.onclick=()=>{let k=b.dataset.hot;
  if(k==='mapBtn')openMap();else if(k==='wall')openWall();else if(k==='ledger')openLedger();else if(k==='sound')$('soundBtn').click();
  else if(k==='archive')openArchive();else if(k==='letter')openLetter();
  if(k==='archive'||k==='letter'||k==='ledger'||k==='wall')return;
  else if(/^s\d$/.test(k))film(+k.slice(1))});
 video=$('film');typeLine($('teleText'),TYPED[Math.max(0,i)]);let v=video,finished=false,ready=false,frame=0,srcIndex=0;v.muted=!sound;v.playbackRate=rate;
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
 v.onwaiting=()=>{if(active()){loadTip.hidden=false;$('loadTipText').textContent='缓冲中…'}};
 v.onplaying=()=>{if(active()){loadTip.hidden=true;v.playbackRate=rate}};
 v.ontimeupdate=update;v.onplay=()=>{if(!active())return;v.playbackRate=rate;bigPlay.hidden=true;$('pause').textContent='暂停';$('time').textContent='播放中';cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)};
 v.onpause=()=>{if(active()&&!finished){$('pause').textContent='继续';$('time').textContent='已暂停'}};
 v.onended=complete;
 let loadTimer=0,srcToken=0;
 function setSource(idx){
  srcIndex=idx;ready=false;const my=++srcToken;
  clearTimeout(loadTimer);
  v.src=withVer(SOURCES[idx]);v.load();
  // 看门狗：若 8 秒内连元数据都没拿到（如代理把 COS 连接挂起且不触发 error），自动切下一源；拿到元数据后此定时器仅空跑一次，无副作用。
  loadTimer=setTimeout(()=>{
   if(my!==srcToken||!active()||v.readyState>=1)return;
   if(idx<SOURCES.length-1){setSource(idx+1);$('time').textContent='当前线路较慢，正在切换备用线路…';}
   else{loadTip.hidden=true;$('time').textContent='视频加载失败，请刷新页面后重试。';}
  },8000);
 }
 v.onerror=()=>{if(!active())return;
  if(srcIndex<SOURCES.length-1){setSource(srcIndex+1);$('time').textContent='正在切换播放格式…';return}
  clearTimeout(loadTimer);loadTip.hidden=true;$('time').textContent='视频加载失败，请刷新页面后重试。'};
 $('pause').onclick=()=>{if(finished){finished=false;$('after').hidden=true;v.currentTime=start;return}if(v.paused)play();else v.pause()};
 $('replay').onclick=()=>{finished=false;$('after').hidden=true;if(Math.abs(v.currentTime-start)<.02)play();else v.currentTime=start};
 setSource(0);
}

function reveal(i){let box=$('after');box.hidden=false;if(i<0){box.innerHTML='<button class="primary" id="next">进入 1934 年 · 于都</button>'; $('next').onclick=()=>film(0);return}
 let opts=choices(i);box.innerHTML='<div class="panel"><p class="eyebrow">轮到你记录</p><h3>'+safe(SCENES[i].title)+' · 你的选择</h3><div class="choiceGrid">'+opts.map((o,j)=>`<button class="choice" data-choice="${j}"><b>${j?'B':'A'} · ${safe(o)}</b><small>选择后查看相关史实与记录</small></button>`).join('')+'</div></div>';
 box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(i,+b.dataset.choice));
}
function choose(i,j){let s=SCENES[i],label=choices(i)[j],beat=BRANCH_BEATS[i][i===0?0:historyPath[i-1].choice][j];historyPath[i]={choice:j,label,place:s.place,feedback:beat};screen='fact';
 main.innerHTML=`<section class="screen factScreen"><div class="chHead"><p class="chMeta">第 ${i+1} 站 · 记录已收录</p><h2 class="chTitle">${safe(label)}</h2><span class="chSeal" aria-hidden="true">${SEALS[i]}</span></div><p class="factLead">${safe(beat)}</p><div class="factBand"><div class="fbHead"><b>历史卡片</b><small>${safe(s.date)}</small></div><div class="fbBody"><p>${safe(s.fact)}</p><a class="fbSrc" href="${safe(s.url)}" target="_blank" rel="noopener">查看资料来源 ↗</a></div><span class="fbStamp" id="stamp">已收录</span><img class="fbDecor" src="media/march.png" alt=""></div><p class="muted">你的选择决定记录重点与后续可选线索。故事中的记录员与信件为虚构，历史事件依据资料呈现。</p><p class="bandSlogan"><span class="orn">✦</span> 不忘初心 · 走好新时代的长征路 <span class="orn">✦</span></p><div class="actions"><button class="primary" id="next">${i===5?'查看旅程档案':'前往 '+SCENES[i+1].place}</button><img class="panelMascot" src="${POSES.read}" alt="Q 版小红军趴在档案堆上看记录"></div></section>`;
 $('next').onclick=i===5?ending:()=>walkStop(i);
 let st=$('stamp');if(st){setTimeout(()=>st.classList.add('in'),30);setTimeout(()=>{beep(300,.15,.06)},420)}
 syncLedger();
}
function walkStop(from){
 stop();screen='map';reached=Math.max(reached,from);let to=from+1;
 main.innerHTML=`<section class="screen walkScreen"><div class="chHead"><p class="chMeta">第 ${to+1} 站即将抵达</p><h2 class="chTitle">${SCENES[to].place} · ${SCENES[to].date}</h2></div><div class="mapSheet walkSheet"><span class="mapTitle">长征路线图</span><span class="mapSeal" aria-hidden="true">长征</span>${mapNode()}<p class="walkNote" id="walkNote">小通信员背好挎包，从${SCENES[from].place}出发</p></div><div class="actions"><button class="primary" id="arrive">直接前往 ${SCENES[to].place}</button></div></section>`;
 let host=main.querySelector('.mapwalk');stopDots(host,from);
 placeWalker(host,from,false);
 setTimeout(()=>animateWalker(host,legPoints(from,to),2200),80);
 let note=$('walkNote'),t1=setTimeout(()=>{if(note)note.textContent='沿着电报上的线索，路过一个个还没点亮的站'},Math.round(2200*.45)),t2=setTimeout(()=>{if(note)note.textContent='已抵达 '+SCENES[to].place+'，把这一段记进电报里'},2200+120);
 let t=setTimeout(()=>film(to),2600);
 $('arrive').onclick=()=>{clearTimeout(t);clearTimeout(t1);clearTimeout(t2);film(to)};
}
function ending(){stop();screen='ending';reached=5;let people=historyPath[5]?.choice===0,edition=historyPath[2].choice*2+historyPath[4].choice;
 let selected=people?[0,3,5]:[1,2,4],title=END_TITLES[edition][people?0:1];
 main.innerHTML=`<section class="screen"><p class="eyebrow">终章 · 从吴起镇到会宁</p><div class="panel"><div class="endingHead"><h2>${title}</h2><img src="${POSES.salute}" alt="Q 版小红军敬礼"></div><p class="lead">一九三五年十月，中央红军到达陕北吴起镇，这一段长征到此结束；一九三六年十月，红一、红二、红四方面军在甘肃会宁、宁夏将台堡一带胜利会师，长征宣告胜利结束。如今回望这段旅程，你选择了${people?'为长征中的人':'为历史关头的抉择'}留下记录。</p><div class="archive">${selected.map(i=>`<div><b>${safe(SCENES[i].place)}</b> · ${safe(SCENES[i].fact)}</div>`).join('')}</div><h3>你的记录路线</h3><div class="archive">${historyPath.map(h=>`<div><b>${safe(h.place)} · ${safe(h.label)}</b><br>${safe(h.feedback)}</div>`).join('')}</div>${WALL_ON?`<h3>愿意留下寄语吗？</h3><p>你可以写下对长征的感谢，或对革命先烈的缅怀。公开留言经审核后会汇入公共留言墙，供其他访问者阅读。</p>`:''}<div class="actions">${WALL_ON?'<button class="primary" id="write">写下寄语</button><button id="read">浏览留言墙</button>':''}<button id="ledgerOpen">翻阅记录册</button><button id="finish">结束旅程</button></div>${WALL_ON?'<div id="formArea"></div>':''}</div></section>`;
 if(WALL_ON){$('write').onclick=()=>messageForm($('formArea'));$('read').onclick=()=>openWall();}$('finish').onclick=cover;$('ledgerOpen').onclick=openLedger;syncLedger();
}
function messageForm(el){el.innerHTML=`<form id="messageForm" class="teleForm"><p class="formHead">写下一句寄语</p><label>寄语类型 <select id="kind"><option>感谢长征</option><option>缅怀先烈</option></select></label><label>署名（选填） <input id="author" maxlength="16" placeholder="匿名"></label><label>你的寄语（最多 100 字）<textarea id="message" maxlength="100" required></textarea></label><label><input id="consent" type="checkbox" required> 我同意审核通过后公开展示这段寄语</label><button class="primary" type="submit">提交审核</button><p id="status" role="status" class="muted"></p></form>`;
 $('messageForm').onsubmit=async e=>{e.preventDefault();let status=$('status');status.textContent='正在提交…';try{await LM.submitMessage({kind:$('kind').value,author:$('author').value,message:$('message').value,consent:$('consent').checked});el.innerHTML='<div class="fact">寄语已提交，审核通过后会出现在公共留言墙。</div>'}catch(err){status.textContent=err.message||'提交失败，请稍后再试。'}};
}
function showModal(title,html){wasPlaying=!!video&&!video.paused;if(wasPlaying)video.pause();$('modalTitle').textContent=title;$('modalBody').innerHTML=html;modal.showModal()}
function wallPage(kind='',offset=0){
 stop();screen='wall';
 main.innerHTML=`<section class="screen wallPage"><div class="wallHead"><span class="starOrn" aria-hidden="true">★</span><h1>公共留言墙</h1><span class="starOrn" aria-hidden="true">★</span><p class="wallCount" id="wallCount">正在读取…</p></div><div class="wallLayout"><div class="wallMain"><div class="wallFilter"><label>筛选 <select id="filter"><option value="">全部寄语</option><option>感谢长征</option><option>缅怀先烈</option></select></label><button id="backHome" class="linkBtn">返回首页</button></div><div class="wallGrid" id="wallGrid"></div><div class="actions" id="wallPager"></div></div><aside class="wallSide"><span class="wallVert" aria-hidden="true">山河不忘 · 精神永存</span><div class="writeCard"><span class="wcTitle">写下你的<span>寄语</span></span><p class="wcSub">让信念继续传递</p><div id="wallForm"></div><img class="telegraphArt" src="media/telegraph.png" alt="老式军用电报机与打字机"><p class="wcFoot">一份电报 · 一份敬意</p></div><img class="wallMascot" src="${POSES.letter}" alt="Q 版小红军捧着信封"></aside></div><img class="wallMarch" src="media/march.png" alt="红军长征行军剪影"><p class="bandSlogan"><span class="orn">✦</span> 不忘初心 · 走好新的长征路 <span class="orn">✦</span></p></section>`;
 $('filter').value=kind;$('filter').onchange=e=>wallPage(e.target.value,0);$('backHome').onclick=cover;
 messageForm($('wallForm'));renderWall(kind,offset);
}
async function renderWall(kind,offset){
 let grid=$('wallGrid'),pager=$('wallPager'),count=$('wallCount');if(!grid)return;
 grid.innerHTML='<p class="muted">正在读取公开寄语…</p>';
 try{let d=await LM.listMessages(kind,offset);if(!grid.isConnected)return;
  let total=typeof d.total==='number'?d.total:null;
  count.innerHTML=total===null?(d.more?'已收录 24+ 条寄语':'已收录 <b>'+d.items.length+'</b> 条寄语'):'已收录 <b>'+total+'</b> 条寄语';
  grid.innerHTML=d.items.map((m,idx)=>`<article class="note n${idx%3}" data-kind="${safe(m.kind)}"><div class="noteHead"><span class="noteTag">电 报</span><time>${safe(m.created.slice(0,10))}</time></div><p>${safe(m.message)}</p><div class="noteFoot"><span>${safe(m.kind)}</span><b>—— ${safe(m.author)}</b></div></article>`).join('')||`<div class="wallEmpty"><p>还没有人留下公开寄语。<br>右边写下第一封吧。</p></div>`;
  pager.innerHTML=`${offset?'<button id="prev">上一页</button>':''}${d.more?'<button id="more">下一页</button>':''}`;
  if($('prev'))$('prev').onclick=()=>renderWall(kind,Math.max(0,offset-24));
  if($('more'))$('more').onclick=()=>renderWall(kind,offset+24);
 }catch{grid.innerHTML='<p>暂时无法读取留言墙，请稍后再试。</p>'}
}
function openWall(){if(!WALL_ON)return;wallPage()}
$('closeModal').onclick=()=>modal.close();modal.onclose=()=>{if(wasPlaying&&video)video.play().catch(()=>{});wasPlaying=false};
$('mapBtn').onclick=()=>openMap();
function autoWalk(host,from,to,note,onDone){
 let idx=from,alive=true;host.dataset.auto='1';
 const tick=()=>{if(!alive)return;idx++;
  if(idx>to){host.dataset.auto='';if(onDone)onDone();return}
  animateWalker(host,LEGS[idx-1],WALK_MS);
  if(note)note.textContent='小通信员正向 '+STATION_NAMES[idx]+' 走去…';
  setTimeout(()=>{if(alive&&note)note.textContent='已抵达 '+STATION_NAMES[idx]},Math.round(WALK_MS*.82));
  setTimeout(tick,WALK_MS+110)};
 if(from>=to){host.dataset.auto='';if(onDone)onDone();return}
 setTimeout(tick,280);
 return ()=>{alive=false;host.dataset.auto=''};
}
function openMap(){
 let unlocked=screen==='ending'?6:Math.max(0,reached);
 showModal('长征旅程地图',`${mapNode()}<p class="walkNote" id="mapNote">${unlocked>=6?'全部站点都已解锁：点任意一站，小通信员会走过去并带你回看。':'已解锁到第 '+(Math.min(unlocked,5)+1)+' 站，亮着的站可以点，灰的还没走到。'}</p>`);
 let host=$('modalBody').querySelector('.mapwalk');stopDots(host,unlocked);
 placeWalker(host,0,false);
 let busy=false,note=$('mapNote'),stopAuto=null;
 if(unlocked>0){stopAuto=autoWalk(host,0,unlocked,note,()=>{if(note)note.textContent='小通信员已一路走到第 '+(unlocked+1)+' 站 · '+STATION_NAMES[unlocked]})}
 host.querySelectorAll('g[data-stop]').forEach(g=>{let n=+g.dataset.stop;g.onclick=()=>{if(busy||n>unlocked)return;busy=true;if(stopAuto)stopAuto();if(note)note.textContent='小通信员正向 '+STATION_NAMES[n]+' 走去';wasPlaying=false;
   const from=+host.dataset.at||0,ms=Math.max(WALK_MS,Math.round(1900*Math.min(3,Math.abs(n-from)||1)/2));
   animateWalker(host,legPoints(from,n),ms,()=>{host.dataset.at=n});
   setTimeout(()=>{if(note)note.textContent='到了 '+STATION_NAMES[n]+'，翻开这一页'},ms-160);
   setTimeout(()=>{modal.close();n>=6?ending():film(n)},ms+520)}});
}
$('wallBtn').onclick=openWall;$('home').onclick=e=>{e.preventDefault();if(modal.open)modal.close();cover()};
$('soundBtn').onclick=()=>{sound=!sound;let l=$('soundLabel');if(l)l.textContent=sound?'声音开启':'声音关闭';$('soundBtn').setAttribute('aria-pressed',String(sound));if(video)video.muted=!sound};
function syncLedger(){let n=historyPath.filter(Boolean).length,c=$('ledgerCount'),b=$('ledgerBtn');if(c)c.textContent=n+'/6';if(b)b.classList.toggle('has',n>0)}
function closeDrawer(){let d=$('drawer');if(!d||d.hidden)return;d.classList.remove('open');d.hidden=true}
function openLedger(){
 let d=$('drawer'),panel=$('drawerPanel');if(!d||!panel)return;
 let n=historyPath.filter(Boolean).length;
 panel.innerHTML=`<div class="drawerHead"><div class="dhText"><h3>记录册 <b>${n} / 6</b></h3><p>走过的地方，留下的不只是足迹</p></div><button id="closeDrawer" aria-label="关闭">×</button></div><div class="ledgerList">${SCENES.map((s,i)=>{let h=historyPath[i];
  return h?`<article class="ledgerItem"><span class="liNum">0${i+1}</span><div class="liMain"><b>${safe(h.place)}</b><p class="liLine">选择结果：${safe(h.label)}</p><p>${safe(h.feedback)}</p></div><span class="liStamp">${SEALS[i]}</span></article>`
  :`<article class="ledgerItem pending"><span class="liNum">0${i+1}</span><div class="liMain"><b>${safe(s.place)}</b><p class="liLine">${safe(s.date)}</p><p>尚未抵达，继续往前走。</p></div></article>`}).join('')}</div><div class="actions"><button class="primary" id="ledgerGo"><span aria-hidden="true">📖</span> ${n>=6?'翻阅全册 · 查看旅程档案':'翻阅全册 · 继续旅程'}</button></div><img class="ledgerMascot" src="${POSES.salute}" alt=""><p class="ledgerFoot">山河为证，信仰不灭 · 走过万水千山，只为心中的那束光</p>`;
 d.hidden=false;requestAnimationFrame(()=>d.classList.add('open'));
 $('closeDrawer').onclick=closeDrawer;d.onclick=e=>{if(e.target===d)closeDrawer()};
 $('ledgerGo').onclick=()=>{closeDrawer();let m=historyPath.filter(Boolean).length;if(m>=6)ending();else if(screen==='cover')film(0);else film(m)};
 beep(720,.05,.03);
}
const LETTER_P=[
 '一九三四年十月，于都河畔。我把这封信折好，塞进胸前的口袋：若队伍要翻雪山、过草地，就让它跟着走。',
 '信里没有写大道理，只写了一句——我们往前走，是为了让后来的人不必再走这条路。',
 '一九三五年十月，信随队伍到了陕北吴起镇，终究没有寄出。一年后的一九三六年十月，三大主力在甘肃会宁会师，长征胜利结束；这封信仍夹在记录册最后一页，替那些没来得及寄出的话，留到了今天。'
];
function openArchive(){
 const html=SCENES.map((s,i)=>`<article class="arcItem"><span class="arcNum">0${i+1}</span><div><b>${safe(s.place)} · ${safe(s.date)}</b><p>${safe(s.fact)}</p><a href="${s.url}" target="_blank" rel="noreferrer">原文出处 ↗</a></div></article>`).join('');
 showModal('史实档案 · 六站纪要',`<div class="arcList">${html}</div><p class="muted">以上为公开史料摘要，点击各站「原文出处」可查看来源。</p>`);
}
function openLetter(){
 showModal('未送达的信',LETTER_P.map(t=>`<p class="letterP">${safe(t)}</p>`).join('')+'<p class="muted">故事人物与信件为艺术虚构。</p>');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer()});
$('ledgerBtn').onclick=openLedger;
function openIntro(){
  showModal('启程之前 · 旅程时间说明',`
    <div class="introWrap">
      <p class="introLead">这是一段可以亲手参与的互动长征故事。开始前，先用一分钟理清它的时间坐标。</p>
      <div class="introRanges">
        <div class="introRange introRangeMain">
          <span class="irTag">本旅程截取</span>
          <b class="irDates">1934.10 — 1935.10</b>
          <span class="irPath">江西于都 → 黎平 · 遵义 → 夹金山 · 两河口 · 草地 → 陕北吴起镇</span>
        </div>
        <div class="introRange introRangeTail">
          <span class="irTag">长征整体</span>
          <b class="irDates">1934.10 — 1936.10</b>
          <span class="irPath">1936 年 10 月，红一、红二、红四方面军在甘肃会宁、宁夏将台堡一带胜利会师，长征胜利结束</span>
        </div>
      </div>
      <p class="introP">长征历时两年，而你将走过的，是其中最关键的一年：1934 年 10 月，中央红军（红一方面军）从江西于都出发，于 <b>1935 年 10 月到达陕北吴起镇</b>，中央红军的这一段长征到此结束。</p>
      <p class="introP">1936 年的<b>会宁会师</b>是长征的历史尾声，会在结局与旅程地图的注记中出现；你亲手走完的六站主线，停在 1935 年的吴起镇。</p>
      <p class="introRole">你将扮演一名随行的小红军通信员，带着一封尚未寄出的信，在六个历史关头做出选择——你的每个决定，都会改变这封信的去向与结局。</p>
      <div class="introFooter">
        <div class="introBtns">
          <button class="primary" id="introStart" type="button">开始旅程 · 从于都出发</button>
          <button class="introGhost" id="introHome" type="button">先在首页看看</button>
        </div>
        <p class="introHint">约数分钟 · 建议开启声音 · 右上角可随时打开「旅程地图」</p>
      </div>
    </div>`);
  $('introStart').onclick=()=>{modal.close();film(-1);};
  $('introHome').onclick=()=>modal.close();
}
cover();
setTimeout(openIntro,420);

/* 首屏用概念图铺底时，隐藏真实顶栏（图里自带顶栏），空间被真实热区接管 */
new MutationObserver(()=>{document.body.classList.toggle('imgcover',!!main.querySelector('.imgCover, .imgStation, .stStage'))}).observe(main,{childList:true});
document.body.classList.toggle('imgcover',!!main.querySelector('.imgCover, .imgStation, .stStage'));
