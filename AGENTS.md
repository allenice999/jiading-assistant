# 项目约定

## 项目定位

本项目是一个“沪深 300 期权合约筛选 + 行情观察”工具，采用 pnpm workspace 管理前后端：

- `apps/web`：Vue 3 + Vite 前端。
- `apps/api`：NestJS 后端。
- `packages`：预留共享包目录，目前暂无实际业务包。

页面中可见的“空气指数”“PM2.5”是当前展示文案，实际业务数据为中金所 IO 期权和沪深 300 指数。修改展示文案或数据口径前，必须先确认产品用途，不能仅根据页面文案推断业务含义。

## 核心功能闭环

1. 用户通过 `/login` 登录，成功后获得 JWT。
2. 用户进入 `/contract-select`，选择 IO 期权月份和行权价。
3. 已选合约支持新增、删除和拖动排序，并持久化到 JSON 文件。
4. 用户进入 `/widget` 查看已选合约行情。
5. 后端获取期权行情和沪深 300 指数行情，计算日差、月差后返回。
6. `/widget` 页面支持嵌入 iframe，并按需刷新行情快照。

## 页面职责

| 页面 | 路由 | 职责 |
| --- | --- | --- |
| 登录页 | `/login` | 用户名密码登录，保存 JWT |
| 合约选择页 | `/contract-select` | 筛选月份和行权价，维护已选合约及其顺序 |
| 行情展示页 | `/widget` | 展示指数行情和已选合约指标，支持 iframe 嵌入 |

`/` 默认重定向到 `/contract-select`。

## 后端模块职责

- `auth`：登录、本地密码校验、JWT 签发和验证。
- `contract`：期权月份、行权价和行情数据抓取，已选合约增删排序，指标计算。
- `data`：基于本地 JSON 文件的通用数据存取。
- `common`：统一响应结构、异常处理和公共类型。

全局 API 前缀为 `/api`。成功响应统一为：

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

异常响应保持 `code`、`message`、`data` 三个字段，并使用对应的 HTTP 状态码。

## API 约定

| 方法和路径 | 用途 | 鉴权 |
| --- | --- | --- |
| `POST /api/login` | 登录并签发 JWT | 公开 |
| `POST /api/login/status` | 检查登录状态 | 公开 |
| `GET /api/contract/selected-list` | 获取已选合约 | JWT |
| `GET /api/contract/date-list` | 获取期权月份 | JWT |
| `GET /api/contract/strike-price-list` | 获取指定月份的行权价列表 | JWT |
| `POST /api/contract/add` | 添加已选合约 | JWT |
| `POST /api/contract/delete` | 删除已选合约 | JWT |
| `POST /api/contract/sort` | 保存拖动后的合约顺序 | JWT |
| `GET /api/contract/widget` | 获取行情展示数据 | 公开 |

`/api/contract/widget` 当前刻意公开，以便行情组件单独嵌入；不要在没有确认嵌入鉴权方案时直接加回 JWT 守卫。

## 数据与计算约定

- 已选合约保存在后端运行目录下的 `data/contracts-selected-list.json`，当前没有数据库。
- 合约标识格式为“品种 + P + 行权价”，例如 `io2607P4600`。
- 期权月份和行权价数据来自新浪财经接口。
- 沪深 300 指数行情来自腾讯财经接口。
- 日差由最新价和涨跌幅反推昨收后计算。
- 月差使用下月相同行权价的买价减去当前月卖价。
- 金额计算应继续使用 `Decimal.js`，避免改用原生浮点数进行关键价格计算。
- 行情数据是请求时的快照；当前没有定时刷新、WebSocket 或后台推送。

## 权限与安全约定

- 当前为环境变量单用户认证，从 `AUTH_USERNAME` 和 `AUTH_PASSWORD` 读取账号密码；没有用户表、角色和注册功能。
- 不得在代码、文档、日志或提交中暴露密码、密码哈希、JWT 密钥或其他凭据。
- 后端启动时必须配置 `AUTH_USERNAME`、`AUTH_PASSWORD` 和 `JWT_SECRET`；生产环境还需配置 `FRONTEND_URL` 和 `PORT`。
- 合约维护接口需要 JWT；行情展示接口按当前产品需求保持公开。
- 修改认证、权限或数据存储方案前，必须先确认影响范围并取得明确需求。

## 当前已知限制

- `POST /api/login/status` 当前始终返回 `isValid: false`，登录状态检查存在缺陷。
- 已选列表是全局单份 JSON，没有按用户隔离，不适合多实例并发部署。
- 前端请求地址目前硬编码为 `https://jiading.allenice.com/api`，本地开发和环境切换不能直接依赖该地址。
- 任一已选合约的外部行情抓取失败，整次行情展示请求可能失败。
- 新增接口当前没有重复项拦截，可能写入重复合约。
- 仓库中暂未发现业务测试文件。

## 开发与验证约定

项目要求：

- Node.js >= 20.19.0
- pnpm 10

常用命令：

```bash
pnpm install
pnpm dev
pnpm build
pnpm lint
pnpm test
```

修改业务代码后应运行相关构建或测试，并如实报告失败原因。涉及外部行情接口或价格计算的改动，至少验证以下链路：

1. 登录后能获取已选合约。
2. 期权月份和行权价能正常加载。
3. 新增、删除、排序能持久化。
4. 行情展示能返回指数数据和已选合约数据。
5. 日差、月差和空值展示符合现有口径。
