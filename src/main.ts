import { createApp } from "vue";
import App from "./App.vue";
import router from "./router/index.ts";
import "ant-design-vue/dist/reset.css";
import "./assets/css/index.css";

const app = createApp(App);
app.use(router);

app.mount("#app");
