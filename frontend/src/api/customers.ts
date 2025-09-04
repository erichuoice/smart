import request from '@/utils/request'

// 客户接口类型定义
export interface Customer {
  id: number
  name: string
  phone: string
  email: string
  address: string
  level: 'bronze' | 'silver' | 'gold' | 'platinum'
  status: 'active' | 'inactive'
  totalOrders: number
  totalSpent: number
  lastOrderDate: string
  createdAt: string
}

export interface CustomerListResponse {
  customers: Customer[]
  total: number
  page: number
  per_page: number
}

// 获取客户列表
export const getCustomers = (params?: {
  page?: number
  per_page?: number
  search?: string
}): Promise<CustomerListResponse> => {
  return request({
    url: '/customers',
    method: 'get',
    params
  })
}

// 获取客户详情
export const getCustomer = (id: number): Promise<{ customer: Customer }> => {
  return request({
    url: `/customers/${id}`,
    method: 'get'
  })
}

// 创建客户
export const createCustomer = (data: Omit<Customer, 'id' | 'createdAt'>): Promise<{ message: string; customer: Customer }> => {
  return request({
    url: '/customers',
    method: 'post',
    data
  })
}

// 更新客户
export const updateCustomer = (id: number, data: Partial<Customer>): Promise<{ message: string; customer: Customer }> => {
  return request({
    url: `/customers/${id}`,
    method: 'put',
    data
  })
}

// 删除客户
export const deleteCustomer = (id: number): Promise<{ message: string }> => {
  return request({
    url: `/customers/${id}`,
    method: 'delete'
  })
}