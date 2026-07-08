import api from "./api";

export async function getCategories(){
    const response = await api.get('/categories');
    return response.data;
}

export async function getCategoriesById(id) {
    const response = await api.get(`/categories/${id}`);
    return response.data;
}

export async function postCategories(data) {
    const response = await api.post('/categories', data);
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