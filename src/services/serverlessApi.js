import axios from "axios";
import { instrument } from "../infra/activityLog";

// URL base da Azure Function. Ex.:
//   local:  http://localhost:7071/api
//   Azure:  https://<nome-da-function-app>.azurewebsites.net/api
export const FUNCTION_URL = import.meta.env.VITE_FUNCTION_URL;

const serverlessApi = axios.create({
    baseURL: FUNCTION_URL,
    headers: { "Content-Type": "application/json" },
});

// Registra cada chamada (tempo, status) para a página Infraestrutura
instrument(serverlessApi, "Function");

// Envia o mesmo JWT usado na API Express
serverlessApi.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default serverlessApi;
