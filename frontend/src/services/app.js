import axios from "axios";

const backendURI = "https://todo-ze02.onrender.com";

const api = axios.create({
  baseURL: `${backendURI}/api`,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, 
});

// Request interceptor → attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor → handle auth + server errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Unauthorized → logout
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }

    // Server down or Render cold start
    if (!error.response) {
      console.error("Server not responding or network error");
    }

    return Promise.reject(error);
  }
);

export default api;