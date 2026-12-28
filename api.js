/* 留言接口适配层
   本地运行（node server.cjs）走 /api；
   放在 GitHub Pages 等纯静态托管时，走 Supabase 云函数（RPC），无需自建服务器。
   填好下面两个值即切换到云端模式，留空则保持本地模式。 */
const LM_API = {
  supabaseUrl: '',   // 例如 https://abcdefg.supabase.co
  anonKey: '',       // Supabase 项目的 anon public key
};

const LM = (() => {
  const cloud = () => Boolean(LM_API.supabaseUrl && LM_API.anonKey);
  const base = () => LM_API.supabaseUrl.replace(/\/+$/, '') + '/rest/v1/rpc/';

  async function rpc(name, body) {
    const r = await fetch(base() + name, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: LM_API.anonKey,
        Authorization: 'Bearer ' + LM_API.anonKey,
      },
      body: JSON.stringify(body || {}),
    });
    const text = await r.text();
    let d = null;
    try { d = text ? JSON.parse(text) : null; } catch { d = null; }
    if (!r.ok) {
      const msg = (d && (d.message || d.error)) || '服务暂时不可用，请稍后重试。';
      throw new Error(String(msg).replace(/^.*?:\s*/, ''));
    }
    return d;
  }

  async function localJson(url, opts) {
    const r = await fetch(url, opts);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || '服务暂时不可用，请稍后重试。');
    return d;
  }

  return {
    cloudMode: cloud,

    async listMessages(kind, offset) {
      if (!cloud()) {
        return localJson('/api/messages?kind=' + encodeURIComponent(kind || '') + '&offset=' + (offset || 0));
      }
      const rows = await rpc('msg_list', { p_kind: kind || null, p_offset: offset || 0 });
      const list = Array.isArray(rows) ? rows : [];
      return { items: list.slice(0, 24), more: list.length > 24 };
    },

    async submitMessage({ kind, author, message, consent }) {
      if (!cloud()) {
        return localJson('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind, author, message, consent }),
        });
      }
      if (consent !== true) throw new Error('请勾选同意公开展示。');
      return rpc('msg_submit', { p_kind: kind, p_author: author || '', p_message: message });
    },

    async adminList(token) {
      if (!cloud()) return localJson('/api/admin/list', { headers: { 'x-admin-token': token } });
      return rpc('admin_list', { p_token: token });
    },

    async adminAction(token, id, action) {
      if (!cloud()) {
        return localJson('/api/admin/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
          body: JSON.stringify({ id: Number(id), action }),
        });
      }
      return rpc('admin_action', { p_token: token, p_id: Number(id), p_action: action });
    },
  };
})();
