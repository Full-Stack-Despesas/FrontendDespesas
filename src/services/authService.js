import api from "./api";

export async function postLogin(data) {
    const response = await api.post('/auth/login', data);
    return response.data;
}

export async function postUser(data) {
    const response = await api.post('/users', data);
    return response.data;
}