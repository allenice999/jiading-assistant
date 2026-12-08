# jiading-assistant-web

基于 pnpm workspace 的前后端 monorepo。

## 目录结构

```text
.
├── apps/
│   ├── api/          # NestJS 后端服务
│   └── web/          # Vue 3 + Vite 前端应用
├── packages/         # 预留：跨应用共享的 TypeScript 包
├── package.json
└── pnpm-workspace.yaml
```

## 命名约定

可部署应用统一放在 `apps/` 下，并按“应用职责”命名：

- `apps/web`：浏览器端应用，不绑定具体框架，后续可替换或扩展为管理端。
- `apps/api`：HTTP API 服务，后续仍可在同一应用内增加 worker、CLI 等入口。
- `packages/*`：共享组件、类型、配置和工具库。

`frontend/`、`backend/` 不是错误命名，但它们通常表示“只有一个前端和一个后端”的早期平铺结构。在 monorepo 中，`apps/web` + `apps/api` 更常见，也方便继续增加 `apps/admin`、`apps/mobile`、`apps/worker` 等应用。

## 环境要求

- Node.js >= 20.19.0
- pnpm 10

## 安装

```bash
pnpm install
```

## 开发

同时启动前端和后端：

```bash
pnpm dev
```

单独启动：

```bash
pnpm dev:web
pnpm dev:api
```

默认地址：

- Web: http://localhost:5173
- API: http://localhost:3000/api

## 构建与检查

```bash
pnpm build
pnpm build:web
pnpm build:api
pnpm lint
pnpm test
```

## 环境变量

后端环境变量位于 `apps/api/.env`，可参考 `apps/api/.env.example`。登录账号由 `AUTH_USERNAME`、`AUTH_PASSWORD` 配置；生产环境还必须配置 `JWT_SECRET`、`FRONTEND_URL`、`PORT` 等变量。`.env` 已被 Git 忽略，不要提交实际账号、密码或密钥。

## Docker 部署

Docker Compose 会启动 API，并将前端静态文件构建到 `apps/web/dist`。宿主机 Nginx 负责提供该目录并反向代理 `/api`。

1. 在 `apps/api/.env` 配置 `JWT_SECRET`、`AUTH_USERNAME`、`AUTH_PASSWORD`。
2. 构建并启动：

```bash
docker compose up -d --build
```

3. 确认 API 健康：

```bash
curl http://127.0.0.1:3000/api
```

4. 参考 `deploy/nginx/jiading-assistant.conf.example` 配置宿主机 Nginx，并将 `root` 改成项目 `apps/web/dist` 的实际绝对路径。

Compose 默认仅将 API 暴露在宿主机回环地址 `127.0.0.1:3000`。可选环境变量 `API_PORT` 用于修改宿主机端口，`PUBLIC_ORIGIN` 用于配置后端生产环境允许的前端来源。已选合约通过 Docker 命名卷 `api-data` 持久化。

## Git 历史

根仓库通过 `git subtree` 保留了原前后端仓库的提交历史：

- 后端历史位于 `apps/api`
- 前端历史位于 `apps/web`

当前仓库是唯一的 Git 仓库，后续提交统一在根目录进行。
