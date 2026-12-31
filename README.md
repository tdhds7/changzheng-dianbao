# 长征电报 · 一封未送达的信

长征胜利 90 周年历史互动网站：6 站视频 + 分支选择 + 史实卡片 + 公共留言墙（人工审核）。

## 目录说明

| 文件 | 说明 |
|---|---|
| `index.html` / `style.css` / `app.js` | 页面、样式、交互逻辑（章节时间轴在 `app.js` 顶部的 `CHAPTERS`） |
| `data.js` | 6 站地点、日期、剧情、史实与资料来源，以及旅程地图 SVG |
| `branch.js` | 分支文案与结局标题 |
| `media/opening.mp4` | 开场动画，1280×720 H.264 + AAC，约 17.5MB（2026-12-31 由原 1920×1080 / 47MB 版压缩，完整保留时长、字幕与配音，已加 faststart；原始 1080p 版备份在 `_tools/opening_原始47MB_1080p.mp4`，`_tools` 不入库） |
| `media/poster.jpg` | 视频封面图 |
| `server.cjs` | Node 服务：静态资源 + 分段视频 + 留言接口 + `/admin` 审核后台 |
| `build.cjs` | 构建脚本：`media/opening.mp4` 存在时直接跳过 |
| `render.yaml` | Render 一键部署配置（免费实例） |
| `review.cjs` | 备用：本机命令行审核留言 |

## 本地预览

```powershell
cd 项目目录
# Node 22 需要加参数；Node 24 直接 node server.cjs
node --experimental-sqlite server.cjs
```

浏览器打开 http://127.0.0.1:8765 ，审核后台 http://127.0.0.1:8765/admin
（未设置 `ADMIN_TOKEN` 时，启动日志里会打印一个随机口令）。

## 部署到 Render（免费方案）

1. 把本目录推到 GitHub 仓库。
2. Render 控制台 → **New → Blueprint** → 选择该仓库 → Apply。
   （或 **New → Web Service**：Runtime 选 Node，Build Command 填 `npm run build`，Start Command 填 `npm start`）
3. 在 Environment 里填 `ADMIN_TOKEN`（自己定一串口令，比如 `cz1936-xiaoming`），保存并部署。
4. 部署完成后拿到 `https://long-march-interactive.onrender.com` 之类的链接，发给老师和同学。

> 首次打开较慢（免费实例休眠后需 30-60 秒唤醒），之后正常。

## 审核留言

访问 `https://你的域名/admin`，输入 `ADMIN_TOKEN`，逐条点“通过/拒绝”。通过的寄语才会出现在留言墙。

## 升级为付费方案（留言永久保存）

1. 把 `render.yaml` 的 `plan: free` 改为 `plan: starter`，并在服务下加回磁盘：

```yaml
    envVars:
      - key: DATA_DIR
        value: /var/data
    disk:
      name: messages
      mountPath: /var/data
      sizeGB: 1
```

2. 在 Render 控制台把实例类型改成 Starter（$7/月），保存后重新部署。

## 只做纯静态（不要留言墙）

留言墙需要后端。若只想展示故事：用 GitHub Pages 发布 `index.html`、`style.css`、`app.js`、`data.js`、`branch.js`、`media/opening.mp4`、`media/poster.jpg`、`favicon.svg` 即可，零成本、不休眠；此时留言墙会提示“暂时无法读取留言墙”。
