const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = process.env.DATA_DIR || __dirname;
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'messages.sqlite'));
db.exec("CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, author TEXT NOT NULL, message TEXT NOT NULL, created TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending')");

const kinds = ['感谢长征', '缅怀先烈'];
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || crypto.randomBytes(9).toString('hex');

/* ---------- 工具 ---------- */
function json(res, code, data) {
  const body = Buffer.from(JSON.stringify(data), 'utf8');
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
};

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const staticFiles = new Set([
  'index.html', 'style.css', 'app.js', 'api.js', 'data.js', 'branch.js', 'admin.html',
  'favicon.svg', 'media/opening.mp4', 'media/opening.webm', 'media/poster.jpg', 'media/mascot.png',
  'media/mascot_wave.png', 'media/mascot_read.png', 'media/mascot_letter.png', 'media/mascot_salute.png', 'media/mascot_run.png',
  'media/march.png', 'media/telegraph.png',
  'mock.html', 'media/ref_p0.jpg', 'media/ref_p1.jpg', 'media/ref_p2.jpg', 'media/ref_p3.jpg', 'media/st_base.jpg', 'media/route_map.jpg', 'media/film_shell.jpg',
]);

const compressible = new Set(['.html', '.js', '.css', '.svg', '.txt']);
const gzipCache = new Map();

function sendFile(req, res, rel) {
  const full = path.join(__dirname, rel);
  let stat;
  try { stat = fs.statSync(full); } catch { res.writeHead(404, securityHeaders); return res.end('Not found'); }
  const ext = path.extname(rel);
  const isMedia = ext === '.mp4' || ext === '.webm';
  const headers = {
    ...securityHeaders,
    'Content-Type': types[ext] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    // 视频长缓存；页面与脚本每次都必须重新取（内测期用 no-store，避免本地预览吃旧缓存）
    'Cache-Control': isMedia ? 'public, max-age=604800' : 'no-store, max-age=0, must-revalidate',
  };

  // 分段请求（拖动进度条、手机边下边播都依赖它）
  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!m) { res.writeHead(416, headers); return res.end(); }
    let start, end;
    if (m[1] === '') {                      // bytes=-N 末尾 N 字节
      const back = Math.min(Number(m[2]) || 0, stat.size);
      start = stat.size - back; end = stat.size - 1;
    } else {
      start = Number(m[1]);
      end = m[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1;
    }
    if (!Number.isFinite(start) || start > end || start >= stat.size) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${stat.size}` });
      return res.end();
    }
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1 });
    if (req.method === 'HEAD') return res.end();
    return fs.createReadStream(full, { start, end }).pipe(res);
  }

  // 文本类资源开启 gzip，手机流量更省
  const accept = String(req.headers['accept-encoding'] || '');
  if (compressible.has(ext) && accept.includes('gzip')) {
    let buf = gzipCache.get(rel);
    if (!buf || buf.mtime !== stat.mtimeMs) {
      buf = { mtime: stat.mtimeMs, data: zlib.gzipSync(fs.readFileSync(full), { level: 6 }) };
      gzipCache.set(rel, buf);
    }
    res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': buf.data.length, Vary: 'Accept-Encoding' });
    return res.end(req.method === 'HEAD' ? undefined : buf.data);
  }

  res.writeHead(200, { ...headers, 'Content-Length': stat.size });
  if (req.method === 'HEAD') return res.end();
  return fs.createReadStream(full).pipe(res);
}

/* ---------- 简易留言频率限制（每 IP 10 分钟 5 条） ---------- */
const hits = new Map();
function tooMany(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}
function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
}

/* ---------- 审核后台页面 ---------- */
function adminPage() {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>留言审核 · 长征电报</title>
<style>body{margin:0;background:#f4ecdf;color:#31271e;font-family:"Microsoft YaHei","PingFang SC",sans-serif}
main{max-width:820px;margin:auto;padding:20px 16px 60px}h1{font-size:22px;font-family:KaiTi,serif}
.card{background:#fff9ee;border:1px solid #d5c3a7;border-radius:10px;padding:14px;margin:10px 0}
.card p{margin:6px 0;line-height:1.7}.meta{color:#6e6152;font-size:13px}
button{font:inherit;padding:9px 16px;border-radius:8px;border:1px solid #bda27a;background:#f9f1e2;cursor:pointer;margin-right:8px;margin-top:8px}
.ok{background:#80352a;color:#fff5e3;border-color:#80352a}.no{background:#e8dcc8}
input{font:inherit;padding:9px;border:1px solid #d5c3a7;border-radius:8px;width:100%;max-width:320px;background:#fff}
.tip{color:#6e6152;font-size:14px;line-height:1.8}textarea{width:100%;max-width:420px;font:inherit;padding:9px;border-radius:8px;border:1px solid #d5c3a7}</style>
</head><body><main>
<h1>留言审核台</h1>
<div id="gate"><p class="tip">请输入审核口令（部署时设置的 ADMIN_TOKEN）。</p>
<input id="token" type="password" placeholder="审核口令"><button class="ok" id="go">进入</button></div>
<div id="list" hidden></div>
</main>
<script>
const q=new URLSearchParams(location.search);
let token=q.get('token')||sessionStorage.getItem('lmToken')||'';
document.getElementById('token').value=token;
document.getElementById('go').onclick=()=>{token=document.getElementById('token').value.trim();sessionStorage.setItem('lmToken',token);load()};
if(token)load();
async function load(){
  document.getElementById('gate').hidden=true;
  const box=document.getElementById('list');box.hidden=false;box.innerHTML='<p class="tip">正在读取…</p>';
  try{
    const r=await fetch('/api/admin/list',{headers:{'x-admin-token':token}});
    if(!r.ok){const d=await r.json().catch(()=>({}));box.innerHTML='<p class="tip">'+(d.error||'口令不正确')+'</p>';document.getElementById('gate').hidden=false;return}
    const d=await r.json();
    let html='<p class="tip">待审核 '+d.pending.length+' 条 / 已通过 '+d.approved+' 条</p>';
    if(!d.pending.length)html+='<p class="tip">暂时没有待审核的寄语。</p>';
    html+=d.pending.map(m=>'<div class="card"><p class="meta">#'+m.id+' · '+esc(m.kind)+' · '+esc(m.created.slice(0,16).replace('T',' '))+'</p><p>'+esc(m.message)+'</p><p class="meta">—— '+esc(m.author)+'</p><button class="ok" data-ok="'+m.id+'">通过</button><button class="no" data-no="'+m.id+'">拒绝</button></div>').join('');
    box.innerHTML=html;
    box.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>act(b.dataset.ok,'approve'));
    box.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>act(b.dataset.no,'reject'));
  }catch(e){box.innerHTML='<p class="tip">读取失败，请刷新重试。</p>'}
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function act(id,action){
  const r=await fetch('/api/admin/action',{method:'POST',headers:{'Content-Type':'application/json','x-admin-token':token},body:JSON.stringify({id:Number(id),action})});
  if(!r.ok){const d=await r.json().catch(()=>({}));alert(d.error||'操作失败');return}
  load();
}
</script></body></html>`;
}

/* ---------- 服务 ---------- */
const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    const p = decodeURIComponent(u.pathname);

    if (p === '/healthz') { res.writeHead(200, securityHeaders); return res.end('ok'); }

    if (p === '/api/messages' && req.method === 'GET') {
      const kind = u.searchParams.get('kind') || '';
      const offset = Math.max(0, Math.min(100000, Math.floor(Number(u.searchParams.get('offset')) || 0)));
      if (kind && !kinds.includes(kind)) return json(res, 400, { error: '请选择有效的寄语类型。' });
      const rows = kind
        ? db.prepare("SELECT id,kind,author,message,created FROM messages WHERE status='approved' AND kind=? ORDER BY id DESC LIMIT 25 OFFSET ?").all(kind, offset)
        : db.prepare("SELECT id,kind,author,message,created FROM messages WHERE status='approved' ORDER BY id DESC LIMIT 25 OFFSET ?").all(offset);
      const total = kind
        ? db.prepare("SELECT COUNT(*) AS n FROM messages WHERE status='approved' AND kind=?").get(kind).n
        : db.prepare("SELECT COUNT(*) AS n FROM messages WHERE status='approved'").get().n;
      return json(res, 200, { items: rows.slice(0, 24), more: rows.length > 24, total });
    }

    if (p === '/api/messages' && req.method === 'POST') {
      if (tooMany(clientIp(req))) return json(res, 429, { error: '提交太频繁了，请过一会儿再试。' });
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 8192) return json(res, 413, { error: '寄语内容过长。' });
      }
      let d; try { d = JSON.parse(body); } catch { return json(res, 400, { error: '寄语格式有误。' }); }
      const message = String(d.message || '').trim();
      const author = String(d.author || '').trim() || '匿名';
      if (!kinds.includes(d.kind) || d.consent !== true || !message || message.length > 100 || author.length > 16)
        return json(res, 400, { error: '请检查寄语字数、类型及公开展示选项。' });
      db.prepare("INSERT INTO messages(kind,author,message,created,status) VALUES(?,?,?,?,'pending')").run(d.kind, author, message, new Date().toISOString());
      return json(res, 201, { status: 'pending' });
    }

    // ---- 审核接口（需要 ADMIN_TOKEN） ----
    if (p.startsWith('/api/admin/')) {
      const token = String(req.headers['x-admin-token'] || u.searchParams.get('token') || '');
      if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) return json(res, 401, { error: '口令不正确。' });
      if (p === '/api/admin/list' && req.method === 'GET') {
        const pending = db.prepare("SELECT id,kind,author,message,created FROM messages WHERE status='pending' ORDER BY id").all();
        const approved = db.prepare("SELECT COUNT(*) AS n FROM messages WHERE status='approved'").get().n;
        return json(res, 200, { pending, approved });
      }
      if (p === '/api/admin/action' && req.method === 'POST') {
        let body = '';
        for await (const chunk of req) body += chunk;
        let d; try { d = JSON.parse(body); } catch { return json(res, 400, { error: '参数有误。' }); }
        if (!['approve', 'reject'].includes(d.action) || !Number.isInteger(d.id)) return json(res, 400, { error: '参数有误。' });
        const r = db.prepare("UPDATE messages SET status=? WHERE id=? AND status='pending'").run(d.action === 'approve' ? 'approved' : 'rejected', d.id);
        return json(res, 200, { changed: r.changes });
      }
      return json(res, 404, { error: '接口不存在。' });
    }

    if (p === '/admin') {
      return sendFile(req, res, 'admin.html');
    }

    if (p === '/' || p === '/index.html') {
      if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, securityHeaders); return res.end(); }
      return sendFile(req, res, 'index.html');
    }

    const rel = p.replace(/^\/+/, '');
    if (staticFiles.has(rel)) {
      if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, securityHeaders); return res.end(); }
      return sendFile(req, res, rel);
    }

    res.writeHead(404, { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('页面不存在');
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: '服务暂时不可用，请稍后重试。' });
    else res.end();
  }
});

const PORT = Number(process.env.PORT) || 8765;
const HOST = process.env.HOST || '127.0.0.1';
server.listen(PORT, HOST, () => {
  console.log(`长征电报体验已启动：http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  console.log(`留言审核后台：/admin  审核口令：${ADMIN_TOKEN}`);
  console.log(`数据目录：${DATA_DIR}`);
});
