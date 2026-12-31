# 千里博客

基于 **Spring Boot 2.4 + Vue 3 + Vuetify 3** 的前后端分离开源博客系统，集成博客内容管理、RBAC 权限、Markdown 写作、评论与弹幕墙、说说、相册、在线聊天室和多种存储/搜索策略。

- GitHub：[github.com/macwx/blog](https://github.com/macwx/blog)
- Gitee：[gitee.com/macw/blog](https://gitee.com/macw/blog)
- License：Apache License 2.0

## 在线预览

| 项目 | 地址 |
|------|------|
| 博客前台 | [https://www.macw.cc](https://www.macw.cc) |
| 后台管理 | [https://blog.macw.cc](https://blog.macw.cc)（演示站不开放公共管理员账号，可本地运行或自行部署体验） |
| 接口文档 | [https://www.macw.cc/api/doc.html](https://www.macw.cc/api/doc.html) |

## 界面预览

| 首页（简约官网风） | 文章详情（侧栏目录 + 灯箱 + 评论） |
|---|---|
| ![首页预览](img/home-preview.jpg) | ![文章详情预览](img/article-preview.jpg) |

## 功能特性

- **前台设计**：纸白 / 墨黑 / 橙红简约官网风格，支持浅色 / 深色模式切换并记忆偏好；首页展示文章统计、最新更新、分类与标签概览、作者信息与 RSS 订阅入口。
- **内容阅读**：全站文章搜索与分类筛选、归档时间线、分类/标签聚合、文章侧栏粘性目录与移动端折叠目录、代码块一键复制、图片灯箱预览、点赞与上一篇/下一篇、相关推荐。
- **写作体验**：Markdown 编辑器（mavon-editor），支持 KaTeX 数学公式、Highlight.js 代码高亮、任务列表等扩展语法。
- **互动模块**：Valine 风格评论与表情回复、弹幕墙留言板、说说发布与点赞、相册瀑布流/照片墙、友链展示与申请、WebSocket 在线聊天室。
- **第三方与扩展**：QQ 第三方登录（按需加载 SDK）、Elasticsearch / MySQL 两种搜索模式切换、阿里云 OSS / 腾讯云 COS / 服务器本地三种上传方式切换、AOP 操作日志。
- **后台管理**：Vue 2 + Element UI 管理端，基于 RBAC 的动态菜单与接口权限；网站名称、作者署名、头像、广告位开关（`isAdvert`）等运行期配置全部存于网站配置中，修改即时生效。

## 技术栈

| 层级 | 目录 | 技术栈 |
|------|------|--------|
| 博客前台 | `blog-vue/blog/` | Vue 3、Vite 5、Vuetify 3、Pinia、Vue Router 4、Axios、markdown-it、KaTeX、Highlight.js |
| 管理后台 | `blog-vue/admin/` | Vue 2、Vue CLI 4、Element UI、Vuex、Axios、ECharts、mavon-editor |
| 后端服务 | `blog-springboot/` | Java 8、Spring Boot 2.4.1、Spring Security、MyBatis-Plus、Spring AMQP、WebSocket、Knife4j |
| 存储与中间件 | — | MySQL 8、Redis、RabbitMQ、Elasticsearch（可选）、阿里云 OSS / 腾讯云 COS（可选） |

## 环境要求

| 组件 | 版本要求 | 说明 |
|------|----------|------|
| JDK | 1.8 | 后端编译与运行版本 |
| Maven | 3.6+ | 后端打包工具 |
| Node.js | 18+（推荐 20 LTS） | 前台 Vite 5 要求 Node ≥ 18；后台 Vue CLI 4（webpack 4）在 Node 17+ 下构建需加 `--openssl-legacy-provider`（见下文），也可单独用 Node 16 构建后台 |
| MySQL | 8.0+ | 数据库（初始化脚本使用 `utf8mb4_0900_ai_ci` 排序规则） |
| Redis | 6.0+ | 缓存网站配置、验证码、浏览量与登录态 |
| RabbitMQ | 3.8+ | 异步处理邮箱验证码与评论邮件提醒；未运行时后端主进程仍可启动，但发送验证码、触发邮件通知的接口会报错，生产环境建议安装 |
| Nginx | 1.18+ | 托管前台与后台静态文件、反代 `/api` 与 WebSocket |
| Elasticsearch | 7.9+（可选） | 仅当后台或配置中 `search.mode` 设为 `elasticsearch` 时需要，默认 `mysql` 模式无需安装 |

---

## 一、本地开发快速开始

### 1. 初始化数据库

`blog-mysql8.sql` 内只包含表结构与数据，**不包含 `CREATE DATABASE` 和 `USE` 语句**，因此需要先建库并在导入命令中指定库名：

```sql
CREATE DATABASE blog DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

```bash
mysql -uroot -p blog < blog-mysql8.sql
```

**重置初始管理员密码**：SQL 内置管理员账号为 `admin@qq.com`，其密码哈希不对外提供通用明文。首次导入后请执行以下 SQL 将初始密码重置为 `Admin@123456`（哈希已按 Spring Security BCrypt 规则校验）：

```sql
UPDATE tb_user_auth
SET password = '$2b$10$xdIQ32jfMKZWb/LlrhdLB.As3N1uzMl9s6g3GHIniH7vI45h44cHu'
WHERE username = 'admin@qq.com';
```

> 密码哈希含 `$` 字符，请通过 SQL 文件或交互式 `mysql` 客户端执行，避免 Shell 双引号把 `$2b` 等当作变量展开。登录后台后请立即在「个人中心」修改密码，并清理 SQL 中附带的演示文章、友链与用户数据。

### 2. 配置并启动后端

`application-test.yml` 和 `application-prod.yml` 均已被 `.gitignore` 忽略，不会提交到仓库。仓库提供模板 `application-test.yml.example`：

```bash
cd blog-springboot/src/main/resources
cp application-test.yml.example application-test.yml
```

编辑 `application-test.yml`，重点检查以下配置项：

| 配置项 | 说明 |
|--------|------|
| `spring.datasource.url` / `username` / `password` | MySQL 连接地址、库名（默认 `blog`）、账号密码 |
| `spring.redis.host` / `port` / `password` | Redis 连接信息；本机无密码时保持注释 |
| `spring.rabbitmq.host` / `port` / `username` / `password` | RabbitMQ 连接信息（本机默认 `guest/guest`，非本机访问需新建 MQ 用户） |
| `spring.mail.username` / `password` | SMTP 邮箱账号与**授权码**（不是邮箱登录密码）；不启用邮件功能可保留模板值，但不要调用发验证码接口 |
| `search.mode` | 默认 `mysql`，无需 Elasticsearch |
| `upload.mode` | `local`（本地磁盘，默认）或 `oss` / `cos`；选 OSS 时填写 `upload.oss.*` 密钥 |
| `website.url` | 博客前台对外访问地址（用于邮件通知里的文章链接） |

`application.yml` 默认 `spring.profiles.active: test`，启动后端：

```bash
cd blog-springboot
mvn spring-boot:run
```

启动后接口文档地址：[http://localhost:8080/doc.html](http://localhost:8080/doc.html)。

### 3. 启动博客前台（Vue 3）

```bash
cd blog-vue/blog
npm install --registry=https://registry.npmmirror.com
npm run dev
```

- 开发端口配置在 `vite.config.js` 的 `server.port`（默认 `8080`；若与本地后端 8080 冲突，Vite 会自动顺延到 `8081`）。
- 代理配置在 `vite.config.js` 的 `server.proxy` 与 `preview.proxy`（当前默认指向线上 Nginx）：
  - `/api` 默认指向 `https://www.macw.cc`，保留 `/api` 前缀不 rewrite（由线上 Nginx 剥掉 `/api`）。
  - **对接本地后端时**必须改为本地后端地址并剥掉 `/api` 前缀（后端 Controller 本身不带 `/api` 前缀）：

```js
// blog-vue/blog/vite.config.js 中 server.proxy（preview.proxy 同理）
"/api": {
  target: "http://127.0.0.1:8080",
  changeOrigin: true,
  rewrite: (path) => path.replace(/^\/api/, ""),
},
"/clawdchat-api": {
  target: "https://www.macw.cc",
  changeOrigin: true,
},
```

### 4. 启动管理后台（Vue 2）

`blog-vue/admin/vue.config.js` 已配置 `/api` 代理到 `http://localhost:8080` 并 `pathRewrite` 剥掉 `/api` 前缀，与本地后端直接对应。

```bash
cd blog-vue/admin
npm install --registry=https://registry.npmmirror.com

# Node 17+ 需要开启 legacy OpenSSL provider（Node 16 可忽略）
export NODE_OPTIONS=--openssl-legacy-provider
npm run serve
```

Windows 环境变量设置：CMD 执行 `set NODE_OPTIONS=--openssl-legacy-provider`，PowerShell 执行 `$env:NODE_OPTIONS="--openssl-legacy-provider"`。

启动后默认访问 `http://localhost:8080`（端口被占用时自动顺延到 `8081`），使用 `admin@qq.com` 和你重置后的密码登录。

### 5. 本地上传图片访问（`upload.mode: local`）

后端本地存储逻辑为：磁盘路径 = `upload.local.path + 文件相对路径`，返回访问 URL = `upload.local.url + 文件相对路径`。两者必须能通过 Nginx 映射对应：

```yaml
upload:
  mode: local
  local:
    url: http://localhost:8081/upload/   # 前台页面所在域名 + /upload/，末尾斜杠必须保留
    path: /usr/local/upload/
```

本地开发可在本机 Nginx 加一条 `location ^~ /upload/ { alias D:/blog-upload/; }`（路径与 `upload.local.path` 对应）；嫌配置麻烦可直接改用 `upload.mode: oss`。

---

## 二、生产环境部署教程（原生 Nginx + JDK 8，不使用 Docker）

下面以 Linux 服务器（宝塔面板或原生 Nginx 均可）为例，规划三个访问入口与目录。示例域名请全部替换成你自己的域名：

| 服务 | 示例域名 | 部署位置 |
|------|----------|----------|
| 博客前台 | `www.example.com` | `/www/wwwroot/www.example.com/` |
| 管理后台 | `admin.example.com` | `/www/wwwroot/admin.example.com/` |
| 后端 JAR | `127.0.0.1:8080`（仅本机监听反代） | `/opt/blog/blog-springboot.jar` |

> **建议**：生产服务器若同时运行 MySQL、Redis、RabbitMQ 和后端 JAR，内存建议 4GB 以上，并至少配置 2GB Swap。前端构建建议在本地电脑完成再上传 `dist`，避免服务器内存不足。

### 1. 准备中间件与数据库

安装 JDK 1.8、MySQL 8.0、Redis、RabbitMQ、Nginx（可用宝塔软件商店一键安装，也可自行用包管理器安装）。创建独立数据库账号（不要使用 root 跑后端）：

```sql
CREATE DATABASE blog DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'blog'@'localhost' IDENTIFIED BY '这里换成强密码';
GRANT ALL PRIVILEGES ON blog.* TO 'blog'@'localhost';
FLUSH PRIVILEGES;
```

导入仓库 SQL（在仓库根目录执行）：

```bash
mysql -ublog -p blog < blog-mysql8.sql
```

执行上文的密码重置 SQL，并清理演示数据。RabbitMQ 若允许外网访问，请修改默认 `guest` 密码或限制其仅监听 `127.0.0.1`。

创建上传目录并授权运行后端的用户（下面 systemd 示例使用 `www` 用户）：

```bash
mkdir -p /usr/local/upload /opt/blog
chown -R www:www /usr/local/upload /opt/blog
```

### 2. 编写生产配置 `application-prod.yml`

在本地 `blog-springboot/src/main/resources/` 下新建 `application-prod.yml`（已被 `.gitignore` 忽略，不要强制提交）：

```yaml
server:
  port: 8080
  servlet:
    session:
      timeout: 21600

spring:
  datasource:
    type: com.zaxxer.hikari.HikariDataSource
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://127.0.0.1:3306/blog?serverTimezone=Asia/Shanghai&allowMultiQueries=true
    username: blog
    password: 你的数据库密码
    hikari:
      minimum-idle: 5
      idle-timeout: 180000
      maximum-pool-size: 10
      max-lifetime: 1800000
      connection-timeout: 30000
      connection-test-query: SELECT 1
  redis:
    host: 127.0.0.1
    port: 6379
    # password: 你的Redis密码
  rabbitmq:
    host: 127.0.0.1
    port: 5672
    username: guest
    password: guest
    listener:
      simple:
        retry:
          enabled: true
          max-attempts: 3
          initial-interval: 3000
  mail:
    host: smtp.qq.com
    port: 465
    username: your_email@qq.com
    password: 你的邮箱SMTP授权码
    default-encoding: UTF-8
    properties:
      mail:
        smtp:
          auth: true
          ssl:
            enable: true
          socketFactory:
            class: javax.net.ssl.SSLSocketFactory
  servlet:
    multipart:
      max-file-size: 100MB
      max-request-size: 100MB

mybatis-plus:
  mapper-locations: classpath:mapper/*.xml
  configuration:
    map-underscore-to-camel-case: true

search:
  mode: mysql

upload:
  mode: local
  local:
    url: https://www.example.com/upload/
    path: /usr/local/upload/
  oss:
    url: https://your-bucket.oss-cn-beijing.aliyuncs.com/
    endpoint: oss-cn-beijing.aliyuncs.com
    accessKeyId: your_oss_access_key_id
    accessKeySecret: your_oss_access_key_secret
    bucketName: your_bucket_name

website:
  url: https://www.example.com

qq:
  app-id: 你的QQ互联AppID
  check-token-url: https://graph.qq.com/oauth2.0/me?access_token={access_token}
  user-info-url: https://graph.qq.com/user/get_user_info?openid={openid}&access_token={access_token}&oauth_consumer_key={oauth_consumer_key}

baidu:
  url: http://data.zz.baidu.com/urls?site=www.example.com&token=你的百度推送token
```

> 若使用阿里云 OSS，把 `upload.mode` 改为 `oss` 并填好 `upload.oss.*` 即可，无需配置 Nginx 本地上传目录。`spring.profiles.active` 通过下面的启动参数指定为 `prod`，无需修改仓库里的 `application.yml`。

### 3. 打包后端并用 systemd 托管

在本地 `blog-springboot` 目录执行打包：

```bash
mvn clean package -DskipTests
```

产物为 `target/blog-springboot-0.0.1.jar`，上传到服务器 `/opt/blog/blog-springboot.jar`：

```bash
mkdir -p /opt/blog
mv /你的上传路径/blog-springboot-0.0.1.jar /opt/blog/blog-springboot.jar
chown -R www:www /opt/blog
```

新建 `/etc/systemd/system/blog-backend.service`：

```ini
[Unit]
Description=Blog Spring Boot Backend
After=network.target mysql.service redis.service

[Service]
Type=simple
User=www
WorkingDirectory=/opt/blog
ExecStart=/usr/bin/java -Xms128M -Xmx512M -Dfile.encoding=UTF-8 -jar /opt/blog/blog-springboot.jar --spring.profiles.active=prod
Restart=on-failure
RestartSec=10
SuccessExitStatus=143
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

> 若用宝塔「Java 项目」创建的 `spring_*.service`，宝塔脚本默认 `Type=forking` 且自带 PID 文件，不要与本服务的 `Type=simple` 混用在同一端口上。如果 systemd 找不到 `java`，先执行 `which java` 确认绝对路径并替换 `ExecStart` 中的 `/usr/bin/java`。

启动并自检：

```bash
systemctl daemon-reload
systemctl enable --now blog-backend
systemctl status blog-backend --no-pager
journalctl -u blog-backend -n 100 --no-pager   # 查看启动日志

curl -I http://127.0.0.1:8080/
```

`http://127.0.0.1:8080/` 返回 200 说明后端已正常监听（**直接访问 `127.0.0.1:8080/api/` 返回 404 是正常现象**：后端接口本身不带 `/api` 前缀，`/api` 前缀由 Nginx 反向代理时剥掉）。

### 4. 构建并上传前台与后台静态文件

**前台（`blog-vue/blog`）**：

```bash
cd blog-vue/blog
npm install --registry=https://registry.npmmirror.com
npm run build
# 产物在 blog-vue/blog/dist/
```

将 `dist/` **里面的所有内容**上传到服务器 `/www/wwwroot/www.example.com/`，并确保权限正确：

```bash
chown -R www:www /www/wwwroot/www.example.com
```

**后台（`blog-vue/admin`）**：

```bash
cd blog-vue/admin
npm install --registry=https://registry.npmmirror.com
export NODE_OPTIONS=--openssl-legacy-provider   # Node 17+ 必加；Node 16 不需要
npm run build
# 产物在 blog-vue/admin/dist/
```

将 `dist/` 里面的内容上传到 `/www/wwwroot/admin.example.com/`，并执行 `chown -R www:www /www/wwwroot/admin.example.com`。

> 前台与后台都使用 Vue Router `history` 模式，下面 Nginx 配置里的 `try_files $uri $uri/ /index.html;` 必须保留，否则刷新内页会 404。

### 5. 配置 Nginx 反向代理与静态资源

新建前台站点配置（例如 `/etc/nginx/conf.d/www.example.com.conf`，宝塔用户可放进面板「网站设置 → 配置文件」的 server 块内）：

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name www.example.com;

    ssl_certificate     /etc/nginx/ssl/example.com.pem;
    ssl_certificate_key /etc/nginx/ssl/example.com.key;

    root /www/wwwroot/www.example.com;
    index index.html;

    gzip on;
    gzip_min_length 1k;
    gzip_types text/plain application/javascript text/javascript text/css application/xml application/json image/svg+xml;

    # HTTP 自动跳 HTTPS（80 与 443 写在同一 server 时）
    if ($server_port != 443) {
        return 301 https://$host$request_uri;
    }

    # 后端 API 反代：proxy_pass 末尾的 / 会把 /api 剥掉，不能省略
    location ^~ /api/ {
        proxy_pass http://127.0.0.1:8080/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
    }

    # 在线聊天室 WebSocket（后台网站配置 websocketUrl 填 wss://www.example.com/websocket）
    location /websocket {
        proxy_pass http://127.0.0.1:8080/websocket;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 3600s;
    }

    # 本地上传图片映射（upload.mode=local 且 upload.local.url 为 前台域名/upload/ 时启用）
    location ^~ /upload/ {
        alias /usr/local/upload/;
        expires 7d;
    }

    # 可选：虾聊社区外链入口（首页「社区」卡片与导航跳转接口，不需要可删除）
    location /clawdchat-api/ {
        proxy_pass https://clawdchat.cn/;
        proxy_set_header Host clawdchat.cn;
    }

    # 带内容哈希的打包资源长期缓存
    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # index.html 不缓存，发版后刷新即可见，避免旧入口引用已替换的 chunk
    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

管理后台站点配置（`/etc/nginx/conf.d/admin.example.com.conf`）：

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name admin.example.com;

    ssl_certificate     /etc/nginx/ssl/example.com.pem;
    ssl_certificate_key /etc/nginx/ssl/example.com.key;

    root /www/wwwroot/admin.example.com;
    index index.html;

    if ($server_port != 443) {
        return 301 https://$host$request_uri;
    }

    location ^~ /api/ {
        proxy_pass http://127.0.0.1:8080/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

检查并重载 Nginx：

```bash
nginx -t
systemctl reload nginx
```

### 6. 配置 SSL 证书（acme.sh）

推荐使用 DNS 验证（DNS-01），不依赖 80 端口、不受部分网络到源站路由不通影响（以阿里云解析为例）：

```bash
curl https://get.acme.sh | sh
export Ali_Key="你的阿里云AccessKey"
export Ali_Secret="你的阿里云AccessKeySecret"
~/.acme.sh/acme.sh --issue --dns dns_ali -d example.com -d "*.example.com"
mkdir -p /etc/nginx/ssl
~/.acme.sh/acme.sh --install-cert -d example.com \
  --key-file /etc/nginx/ssl/example.com.key \
  --fullchain-file /etc/nginx/ssl/example.com.pem \
  --reloadcmd "systemctl reload nginx"
```

泛域名证书可同时覆盖 `www.example.com` 和 `admin.example.com`；`acme.sh` 会自动添加定时续期任务。

### 7. 上线后必做设置

1. 访问 `https://admin.example.com` 用重置后的账号登录，**第一时间修改管理员密码**，删除 SQL 自带的演示文章与演示用户。
2. 进入后台「网站管理 → 网站配置」：
   - 修改网站名称、作者笔名、网站地址（`websiteAddress`）、备案号、Logo 与头像。
   - 如需开启在线聊天室，确认 `websocketUrl` 为 `wss://你的前台域名/websocket`，并打开聊天室开关。
   - 通过后台页面保存配置会自动刷新 Redis 缓存（键名 `website_config`）。**如果直接在 MySQL 里改了 `tb_website_config` 表，需手动执行 `redis-cli DEL website_config` 才会生效。**
3. 广告位与社区入口（可选）：
   - 所有广告位统一受网站配置 `isAdvert`（广告开关）控制，后台设为关闭即可全站隐藏。
   - 前台推广素材与跳转链接位于 `blog-vue/blog/src/assets/promo/promos.js` 和 `src/assets/promo/` 图片目录，自行部署请替换成自己的产品或合规链接；不需要时可关掉 `isAdvert`。

### 8. 日常更新与常见问题排查

**更新前端（不改后端）**：

1. 本地 `npm run build` 生成新 `dist`。
2. 上传新 `dist` 文件到站点目录。建议先上传 `assets/` 等静态文件，最后再覆盖 `index.html`，这样已打开旧版页面的用户在切换路由时不会因为旧 chunk 被删而 404。
3. 若浏览器仍显示旧页面，按 `Ctrl + F5` 强刷（旧缓存策略下 `index.html` 可能有最多 5 分钟缓存）。

**更新后端**：

```bash
# 替换 /opt/blog/blog-springboot.jar 后重启
systemctl restart blog-backend
journalctl -u blog-backend -f --no-pager
```

| 现象 | 原因与处理方法 |
|------|----------------|
| 刷新内页或详情页 404 | Nginx `location /` 缺少 `try_files $uri $uri/ /index.html;`，修改后执行 `nginx -t && systemctl reload nginx` |
| 前台请求 `/api/xxx` 返回 404 | `proxy_pass` 末尾漏了 `/`（写成了 `http://127.0.0.1:8080;`）。写成 `proxy_pass http://127.0.0.1:8080/;` 才会剥掉 `/api` 前缀 |
| 后台打包报 `ERR_OSSL_EVP_UNSUPPORTED` | webpack 4 与 Node 17+ OpenSSL 3 不兼容。执行 `export NODE_OPTIONS=--openssl-legacy-provider` 后重新 build（Windows 用 `set` / `$env:`） |
| 发送邮箱验证码报错、收不到邮件 | 检查 RabbitMQ 是否在运行、`spring.rabbitmq` 账号密码是否正确（`rabbitTemplate` 投递失败会直接抛错）；RabbitMQ 正常但仍发不出邮件时，检查 SMTP 授权码与 465/587 端口是否被云安全组拦截 |
| 评论提交后未收到邮件提醒 | 评论邮件只在被回复用户绑定了邮箱且评论通过审核/免审时触发，异步走 RabbitMQ `EMAIL_QUEUE`；确认 RabbitMQ 消费者正常连接 |
| 后台修改网站配置后前台没变 | 直接改数据库不会触发缓存清理，执行 `redis-cli DEL website_config`；通过后台页面保存则会自动清缓存 |
| 后端进程在但接口 502 | 执行 `journalctl -u blog-backend -n 200` 查看是否数据库/Redis 连接失败、8080 端口被旧进程占用，或 Java 堆内存溢出（可用 `-Xmx512M` 并配置 2G Swap） |
| 图片上传后打不开 | `upload.mode: local` 时检查 `upload.local.url` 是否以 `/` 结尾、Nginx `/upload/` 的 `alias` 目录是否与 `upload.local.path` 一致，且运行后端的用户对该目录有写权限 |

## 相关文章与链接

- 部署教程（线上版）：[项目部署教程](https://www.macw.cc/articles/123)
- 项目配置说明：[项目配置介绍](https://www.macw.cc/articles/124)
- 运行环境安装：[Docker 安装运行环境](https://www.macw.cc/articles/126)

## 交流

- QQ：1055215129
- 欢迎提交 Issue 和 Pull Request。如果觉得项目对你有帮助，欢迎点个 Star。
