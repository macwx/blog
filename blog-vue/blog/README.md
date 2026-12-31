# blog 前台（Vue 3 + Vite + Vuetify）

基于 **Vue 3 + Vite 5 + Vuetify 3** 的博客前台单页应用。完整项目说明、环境配置与部署教程见仓库根目录 [README](../../README.md)。

## 环境要求

- Node.js **18+**（推荐 20 / 22 LTS）
- npm 9+（国内网络建议使用 npmmirror 源）

## 开发

```bash
npm install --registry=https://registry.npmmirror.com
npm run dev        # 开发模式，访问 http://localhost:8080
```

## 生产构建

```bash
npm run build      # 产物输出到 dist/
npm run preview    # 本地预览构建产物
```

## 接口代理

- 开发环境代理配置在 `vite.config.js` 的 `server.proxy`（`preview.proxy` 同规则）：
  - `/api` 默认代理到 `https://www.macw.cc`（保留 `/api` 前缀，由 Nginx 剥掉）。对接本地后端时需改为 `http://127.0.0.1:8080` 并加 `rewrite: (path) => path.replace(/^\/api/, "")`。
  - `/clawdchat-api` 代理到 `https://www.macw.cc`（虾聊社区接口转发）。
- 开发端口默认 `8080`，被占用时 Vite 自动顺延到 `8081`。
- 生产环境由 Nginx 将 `/api/` 反代到后端 `http://127.0.0.1:8080/`（`proxy_pass` 末尾带 `/` 剥掉前缀），并配置 `try_files $uri $uri/ /index.html;` 支持 history 路由，详见根目录 README 部署章节。

## 关键依赖版本

| 依赖 | 版本 |
|------|------|
| vue | ^3.4.0 |
| vuetify | ^3.5.0 |
| vue-router | ^4.3.0 |
| pinia | ^2.1.7 |
| vite | ^5.2.0 |
| axios | ^1.7.0 |
| markdown-it | ^14.0.0 |
| highlight.js | ^11.9.0 |

> 完整依赖列表见 `package.json`；Vue 2 历史配置备份见 `package.json.vue2.bak`。
