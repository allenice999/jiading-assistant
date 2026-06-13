import { getLoginStatus } from "@/utils/request/api/index.ts";
import { createWebHistory, createRouter } from "vue-router";

const routes = [
  { path: "/", redirect: "/contract-select" },
  { path: "/widget", component: () => import("../pages/widget/index.vue") },
  {
    path: "/contract-select",
    component: () => import("../pages/contract-select/index.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/login",
    component: () => import("../pages/login/index.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const token = localStorage.getItem("token");
  if (to.meta.requiresAuth && !token) {
    return {
      path: "/login",
      query: { redirect: to.fullPath },
    };
  }
  if (to.path === "/login") {
    if (token) {
      await getLoginStatus().then((res) => {
        if (!res.isValid) {
          localStorage.removeItem("token");
        } else {
          location.replace((to.query.redirect as string) || "/contract-select");
          return false;
        }
      });
    }
  }
});
export default router;
