import axios from "axios";

const rawBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "https://mern-db-ivory.vercel.app/api";

const normalizedBaseUrl = rawBaseUrl.replace(/\/+$/, "");

const API = axios.create({
  baseURL: normalizedBaseUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

API.interceptors.request.use(
  (config) => {
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    if (typeof config.url === "string") {
      config.url = config.url.replace(/^\/+/, "/");
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const requestUrl = String(error.config?.url || "");
    const isAuthCheckEndpoint =
      requestUrl.includes("/auth/me") || requestUrl.includes("/auth/verify");

    const isSilentGuestAuth =
      (status === 401 || (status === 404 && isAuthCheckEndpoint)) &&
      (Boolean(error.config?.skipErrorLog) || isAuthCheckEndpoint);

    if (!isSilentGuestAuth) {
      console.error("API Error Details:", {
        status,
        data: error.response?.data,
        message: error.message,
      });
    }

    const message =
      error.response?.data?.message || error.message || "Some thing Wrong!";
    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.data = error.response?.data;

    return Promise.reject(normalizedError);
  }
);

export default API;