// 构建脚本：优先保证 media/opening.mp4 存在。
// 仓库里已带 media/opening.mp4 时直接跳过，部署不再重复拼接 197MB 的原始分片。
// 只有 mp4 缺失时，才把 parts/ 下的原始 WebM 分片拼成 media/opening.webm 兜底。
const fs = require('node:fs');
const path = require('node:path');
const { pipeline } = require('node:stream/promises');
const { Readable } = require('node:stream');

async function main() {
  const dir = path.join(__dirname, 'media');
  fs.mkdirSync(dir, { recursive: true });
  const mp4 = path.join(dir, 'opening.mp4');
  if (fs.existsSync(mp4) && fs.statSync(mp4).size > 1024 * 1024) {
    console.log('检测到 media/opening.mp4，跳过视频拼接。');
    return;
  }
  const parts = [0, 1, 2].map(i => path.join(__dirname, 'parts', 'opening.' + i));
  if (!parts.every(p => fs.existsSync(p))) {
    console.log('未找到 mp4，也未找到 parts 分片；请把 opening.mp4 放入 media/ 目录。');
    return;
  }
  const dest = path.join(dir, 'opening.webm');
  const temp = dest + '.tmp';
  async function* chunks() {
    for (const part of parts) yield* fs.createReadStream(part);
  }
  await pipeline(Readable.from(chunks()), fs.createWriteStream(temp));
  fs.renameSync(temp, dest);
  console.log('已由 parts 分片还原 media/opening.webm。');
}
main().catch(e => { console.error(e); process.exitCode = 1; });
