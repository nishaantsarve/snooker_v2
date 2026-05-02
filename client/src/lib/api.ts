import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// ============ TABLES ============
export const tablesApi = {
  getAll: () => api.get('/tables').then((r) => r.data),
  getById: (id: number) => api.get(`/tables/${id}`).then((r) => r.data),
  create: (data: any) => api.post('/tables', data).then((r) => r.data),
  update: (id: number, data: any) => api.put(`/tables/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/tables/${id}`).then((r) => r.data),
}

// ============ SESSIONS ============
export const sessionsApi = {
  getAll: (params?: any) => api.get('/sessions', { params }).then((r) => r.data),
  getById: (id: number) => api.get(`/sessions/${id}`).then((r) => r.data),
  start: (data: any) => api.post('/sessions/start', data).then((r) => r.data),
  pause: (id: number) => api.post(`/sessions/${id}/pause`).then((r) => r.data),
  resume: (id: number) => api.post(`/sessions/${id}/resume`).then((r) => r.data),
  end: (id: number, data?: any) => api.post(`/sessions/${id}/end`, data).then((r) => r.data),
  addItem: (id: number, data: any) => api.post(`/sessions/${id}/items`, data).then((r) => r.data),
}

// ============ CUSTOMERS ============
export const customersApi = {
  getAll: (params?: any) => api.get('/customers', { params }).then((r) => r.data),
  getById: (id: number) => api.get(`/customers/${id}`).then((r) => r.data),
  create: (data: any) => api.post('/customers', data).then((r) => r.data),
  update: (id: number, data: any) => api.put(`/customers/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/customers/${id}`).then((r) => r.data),
  getTransactions: (id: number) => api.get(`/customers/${id}/transactions`).then((r) => r.data),
}

// ============ CAFE ============
export const cafeApi = {
  getItems: (params?: any) => api.get('/cafe/items', { params }).then((r) => r.data),
  getItemById: (id: number) => api.get(`/cafe/items/${id}`).then((r) => r.data),
  createItem: (data: any) => api.post('/cafe/items', data).then((r) => r.data),
  updateItem: (id: number, data: any) => api.put(`/cafe/items/${id}`, data).then((r) => r.data),
  deleteItem: (id: number) => api.delete(`/cafe/items/${id}`).then((r) => r.data),
  createOrder: (data: any) => api.post('/cafe/orders', data).then((r) => r.data),
  getOrders: (params?: any) => api.get('/cafe/orders', { params }).then((r) => r.data),
}

// ============ KHATA ============
export const khataApi = {
  getAll: (params?: any) => api.get('/khata', { params }).then((r) => r.data),
  getByCustomer: (customerId: number) => api.get(`/khata/customer/${customerId}`).then((r) => r.data),
  create: (data: any) => api.post('/khata', data).then((r) => r.data),
  update: (id: number, data: any) => api.put(`/khata/${id}`, data).then((r) => r.data),
  markPaid: (id: number, data: any) => api.post(`/khata/${id}/pay`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/khata/${id}`).then((r) => r.data),
}

// ============ MEMBERSHIPS ============
export const membershipsApi = {
  getPlans: () => api.get('/memberships/plans').then((r) => r.data),
  createPlan: (data: any) => api.post('/memberships/plans', data).then((r) => r.data),
  updatePlan: (id: number, data: any) => api.put(`/memberships/plans/${id}`, data).then((r) => r.data),
  deletePlan: (id: number) => api.delete(`/memberships/plans/${id}`).then((r) => r.data),
  assignToCustomer: (data: any) => api.post('/memberships/assign', data).then((r) => r.data),
  getCustomerMemberships: (params?: any) => api.get('/memberships/active', { params }).then((r) => r.data),
}

// ============ REWARDS ============
export const rewardsApi = {
  getAll: () => api.get('/rewards').then((r) => r.data),
  create: (data: any) => api.post('/rewards', data).then((r) => r.data),
  update: (id: number, data: any) => api.put(`/rewards/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/rewards/${id}`).then((r) => r.data),
  redeem: (data: any) => api.post('/rewards/redeem', data).then((r) => r.data),
  getRedemptions: (params?: any) => api.get('/rewards/redemptions', { params }).then((r) => r.data),
}

// ============ POOL COINS ============
export const poolCoinsApi = {
  getRules: () => api.get('/pool-coins/rules').then((r) => r.data),
  updateRules: (data: any) => api.put('/pool-coins/rules', data).then((r) => r.data),
  getSettings: () => api.get('/pool-coins/settings').then((r) => r.data),
  updateSettings: (data: any) => api.put('/pool-coins/settings', data).then((r) => r.data),
}

// ============ TRANSACTIONS ============
export const transactionsApi = {
  getAll: (params?: any) => api.get('/transactions', { params }).then((r) => r.data),
  getById: (id: number) => api.get(`/transactions/${id}`).then((r) => r.data),
  delete: (id: number, reason: string) => api.delete(`/transactions/${id}`, { data: { reason } }).then((r) => r.data),
  getDeleted: () => api.get('/transactions/deleted').then((r) => r.data),
}

// ============ INVENTORY ============
export const inventoryApi = {
  getAll: (params?: any) => api.get('/inventory', { params }).then((r) => r.data),
  update: (id: number, data: any) => api.put(`/inventory/${id}`, data).then((r) => r.data),
}

// ============ SETTINGS ============
export const settingsApi = {
  get: () => api.get('/settings').then((r) => r.data),
  update: (data: any) => api.put('/settings', data).then((r) => r.data),
}

// ============ BILLS ============
export const billsApi = {
  generate: (data: any) => api.post('/bills/generate', data).then((r) => r.data),
}

export default api
