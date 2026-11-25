import api from "./api";
import serverlessApi, { FUNCTION_URL } from "./serverlessApi";

// Quando VITE_FUNCTION_URL estiver definida, consultar e cadastrar categorias
// passa a ser feito pela função serverless (Azure Functions) em vez da API Express.
export const usingServerless = Boolean(FUNCTION_URL);

export async function getCategories(){
    const response = usingServerless
        ? await serverlessApi.get('/categorias')
        : await api.get('/categories');
    return response.data;
}

export async function getCategoriesById(id) {
    const response = await api.get(`/categories/${id}`);
    return response.data;
}

export async function postCategories(data) {
    const response = usingServerless
        ? await serverlessApi.post('/categorias', data)
        : await api.post('/categories', data);
    return response.data;
}

export async function putCategories(id, data) {
    const response = await api.put(`/categories/${id}`, data);
    return response.data;
}

export async function deleteCategories(id) {
    const response = await api.delete(`/categories/${id}`);
    return
}
