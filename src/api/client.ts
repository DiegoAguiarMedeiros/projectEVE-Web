import axios from "axios";
import { DEFAULT_LANG, getLang, getPath, getRouteKeyFromSegment, RouteKey } from "src/routes/paths";

const baseURL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const PUBLIC_ROUTES: RouteKey[] = [
  "signIn",
  "registration",
  "verifyEmail",
  "forgotPassword",
  "resetPassword",
];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && typeof window !== "undefined") {
      const requestUrl: string = error?.config?.url ?? "";
      if (!requestUrl.includes("/auth/login")) {
        const parts = window.location.pathname.replace(/^\//, "").split("/");
        const maybeLang = getLang(parts[0] ?? "");
        const isPrefixed = parts[0] === maybeLang && maybeLang !== DEFAULT_LANG;
        const currentLang = isPrefixed ? maybeLang : DEFAULT_LANG;
        const segment = isPrefixed ? (parts[1] ?? "") : (parts[0] ?? "");
        const routeKey = getRouteKeyFromSegment(currentLang, segment);

        if (!routeKey || !PUBLIC_ROUTES.includes(routeKey)) {
          const signInPath = getPath(currentLang, "signIn");
          if (window.location.pathname !== signInPath) {
            window.location.replace(signInPath);
          }
        }
      }
    }
    return Promise.reject(error);
  }
);
