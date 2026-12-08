import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import Components from "unplugin-vue-components/vite";
import { AntDesignVueResolver } from "unplugin-vue-components/resolvers";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import vueDevTools from "vite-plugin-vue-devtools";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    Components({
      resolvers: [
        AntDesignVueResolver({
          importStyle: false, // css in js
        }),
      ],
    }),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),

      "@components": path.resolve(import.meta.dirname, "./src/components"),
      "@utils": path.resolve(import.meta.dirname, "./src/utils"),
      "@assets": path.resolve(import.meta.dirname, "./src/assets"),
    },
  },
  server: {
    host: "0.0.0.0", // 允许外部访问
    port: 5173,
    // 跨域配置
    cors: {
      origin: ["https://jiading.allenice.com:8080", "http://localhost:5173"],
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    },
    strictPort: true, // 端口被占用时不尝试其他端口
    // HMR 配置
    hmr: {
      protocol: "ws", // WebSocket 协议
      host: "localhost", // HMR 主机
      port: 5173, // HMR 端口
    },
    // iframe 相关配置
    headers: {
      // 移除框架限制
      "X-Frame-Options": "",
    },
    // 允许的主机
    allowedHosts: ["jiading.allenice.com", ".allenice.com", "localhost"],
  },
});
