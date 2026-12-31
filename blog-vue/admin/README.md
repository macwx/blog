# 博客管理后台（Vue 2 + Element UI）

基于 **Vue 2 + Vue CLI 4 + Element UI** 的博客管理端。完整说明与生产部署教程见仓库根目录 [README.md](../../README.md)。

## 开发与构建

```bash
npm install --registry=https://registry.npmmirror.com

# Node 17+ 运行 vue-cli-service 前需要开启 legacy OpenSSL provider（Node 16 可省略）
export NODE_OPTIONS=--openssl-legacy-provider

npm run serve      # 开发模式（端口默认 8080，冲突时自动顺延）
npm run build      # 生产构建，产物输出到 dist/
npm run lint       # 代码检查
```

## 接口代理

- 开发代理配置在 `vue.config.js`：`/api` 转发到 `http://localhost:8080`，并通过 `pathRewrite` 去掉 `/api` 前缀（与后端 Controller 路径一致）。
- 路由使用 `history` 模式，生产 Nginx 必须配置 `try_files $uri $uri/ /index.html;`，并将 `/api/` 反代到后端 `http://127.0.0.1:8080/`（`proxy_pass` 末尾带 `/` 以剥掉 `/api`）。
