import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL;
const baseURL = import.meta.env.PROD
  ? configuredApiUrl?.startsWith("/")
    ? configuredApiUrl
    : "/api"
  : configuredApiUrl || "http://localhost:5000/api";

const api = axios.create({
  baseURL,
  withCredentials: true,
});

export default api;
