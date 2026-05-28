import axios from 'axios';

const API_BASE_URL = '/api/v1';

const api = axios.create({
    baseURL: API_BASE_URL,
});

export const onboardingService = {
    add: (data) => api.post('/onboarding/add', data),
    list: () => api.get('/onboarding/list'),
    get: (id) => api.get(`/onboarding/get/${id}`),
    edit: (data) => api.post('/onboarding/editOnboarding', data),
    delete: (data) => api.post('/onboarding/deleteOnboarding', data),
};

export const channelService = {
    list: () => api.get('/channels/list'),
};

export const templateService = {
    create: (data) => api.post('/templates/create', data),
    list: () => api.get('/templates/list'),
    get: (id) => api.get(`/templates/get/${id}`),
    update: (data) => api.post('/templates/update', data),
    delete: (id) => api.delete(`/templates/delete/${id}`),
    preview: (data) => api.post('/templates/preview', data),
};

export const managementService = {
    getAudits: () => api.get('/management/audits'),
};

export const masterDataService = {
    add: (data) => api.post('/master-data/add', data),
    update: (data) => api.put('/master-data/update', data),
    list: () => api.get('/master-data/list'),
    listCategories: () => api.get('/master-data/categories'),
    getByCategory: (category) => api.get(`/master-data/category/${category}`),
    get: (id) => api.get(`/master-data/get/${id}`),
    delete: (id) => api.delete(`/master-data/delete/${id}`),
};

export default api;
