import axios from "axios";

const apiBaseURL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "https://jiading.allenice.com/api" : "/api");

const instance = axios.create({
  baseURL: apiBaseURL,
  timeout: 1000 * 30,
  withCredentials: true,
});

instance.interceptors.request.use(
  function (config) {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.authorization = `Bearer ${token}`;
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  },
);

instance.interceptors.response.use(
  function (response) {
    // 2xx 范围内的状态码都会触发该函数。
    return response.data.data;
  },
  function (error) {
    // 超出 2xx 范围的状态码都会触发该函数。
    return Promise.reject(error);
  },
);

export function get<T>(...args: Parameters<typeof axios.get>): Promise<T> {
  return instance.get(...args) as unknown as Promise<T>;
}

export function post<T>(...args: Parameters<typeof axios.post>): Promise<T> {
  return instance.post(...args) as unknown as Promise<T>;
}
