# Vercel Topic 图片生成器

这是线上版，适合部署到 Vercel 后给同事直接打开用户端使用。

## 功能

- 公开用户端：同事打开网页即可输入 topic。
- 批量生成：多个 topic 用 `；` 或 `;` 分隔。
- API Key 隔离：浏览器拿不到密钥，服务端只读取 Vercel 环境变量。
- 共享作品墙：配置 Vercel Blob 后，大家生成的图片会保存并展示在页面下方。

## 目录

```text
public/          用户端页面
api/generate.js 生成图片接口
api/history.js  共享作品墙接口
api/_lib/       服务端工具代码
vercel.json     Vercel 配置
```

## 部署到你的 GitHub 仓库

你的仓库是：

```text
https://github.com/yvonne01112/my-codex-pages
```

把本目录里的文件复制到该仓库根目录后提交：

```bash
git add .
git commit -m "Add topic image generator for Vercel"
git push
```

然后在 Vercel：

1. New Project
2. Import `yvonne01112/my-codex-pages`
3. Framework Preset 选择 `Other`
4. Build Command 留空或使用默认
5. Output Directory 填 `public`
6. 添加环境变量
7. Deploy

## 必填环境变量

在 Vercel Project Settings -> Environment Variables 添加：

```text
OPENAI_API_KEY=你的真实 API Key
```

可选：

```text
IMAGE_MODEL=gpt-image-2
IMAGE_SIZE=1024x1024
IMAGE_PROMPT_TEMPLATE=Create a polished image for this topic: {topic}
```

不要把真实 API Key 写进代码，也不要提交 `.env` 文件。

## 开启共享作品墙

如果希望所有同事都能浏览大家生成过的图片，在 Vercel 里创建 Blob Store，然后把它绑定到项目。Vercel 会提供：

```text
BLOB_READ_WRITE_TOKEN
```

配置后，生成接口会把图片保存到 Vercel Blob，首页的“共享作品墙”会展示最近图片。

如果不配置 Blob，图片仍能生成并在当前页面展示，但刷新或换同事浏览器后不会保留历史。

## 本地开发

安装依赖：

```bash
npm install
```

复制环境变量示例：

```bash
cp .env.example .env
```

启动：

```bash
npm run dev
```

打开：

```text
http://localhost:3000
```

## 关于后台上传代码

本地版支持后台上传并执行脚本；线上 Vercel 版没有开放这个能力。

原因是公网后台上传并执行任意代码属于高风险操作，一旦后台口令泄漏，就可能导致 API Key 和服务端执行权限被滥用。线上版把生成逻辑固化在 `api/_lib/generator.js` 中，后续改代码通过 GitHub 提交和 Vercel 重新部署完成。
