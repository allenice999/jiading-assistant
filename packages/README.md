# Shared packages

此目录用于存放多个应用共享的包，例如：

- `ui`：共享 Vue 组件
- `types`：前后端共享类型
- `config`：共享 ESLint、TypeScript、Prettier 配置
- `utils`：跨应用工具函数

新增包后，将目录加入根 `pnpm-workspace.yaml` 的 `packages/*` 匹配范围，并使用 `workspace:*` 引用。
