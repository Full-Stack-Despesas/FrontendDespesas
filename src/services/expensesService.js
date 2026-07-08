import api from "./api";

export async function getExpenses(filters) {
    const response = await api.get(`/expenses`, { params: filters });
    console.log("fetching dados")
    console.log(filters);
    console.log(response.data);
    return response.data;
}

export async function postExpenses(data) {
    const response = await api.post('/expenses', data);
    return response.data;
}

export async function putExpenses(id, data) {
    const response = await api.put(`/expenses/${id}`, data);
    return response.data;
}

export async function deleteExpenses(id) {
    const response = await api.delete(`/expenses/${id}`);
    return
}