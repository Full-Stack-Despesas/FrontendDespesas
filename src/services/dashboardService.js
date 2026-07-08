import api from "./api";

export async function totalExpenses(){
    const response = await api.get('/dashboard/total-expenses');
    return response.data;
}

export async function countExpenses() {
    const response = await api.get('/dashboard/expenses-count');
    return response.data;
}

export async function categoryTotal() {
    const response = await api.get('/dashboard/expenses-by-category');
    return response.data;
}

export async function lastExpenses(limit) {
    const response = await api.get(`/dashboard/last/${limit}`);
    return response.data;
}