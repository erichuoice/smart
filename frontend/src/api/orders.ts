import request from '@/utils/request'

// 订单接口定义
export interface Order {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  customerPhone: string
  customerAddress: string
  items: OrderItem[]
  totalAmount: number
  discountAmount: number
  finalAmount: number
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  paymentStatus: 'unpaid' | 'paid' | 'refunded'
  paymentMethod: 'wechat' | 'alipay' | 'card' | 'cash'
  shippingMethod: 'express' | 'pickup' | 'installation'
  notes: string
  createdAt: string
  updatedAt: string
  deliveredAt?: string
}

export interface OrderItem {
  id: string
  productId: string
  productName: string
  productImage: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export interface OrderListParams {
  page?: number
  pageSize?: number
  search?: string
  status?: string
  paymentStatus?: string
  customerId?: string
  startDate?: string
  endDate?: string
  sortBy?: 'orderNumber' | 'totalAmount' | 'createdAt' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
}

export interface OrderListResponse {
  data: Order[]
  total: number
  page: number
  pageSize: number
}

export interface CreateOrderParams {
  customerId: string
  customerName: string
  customerPhone: string
  customerAddress: string
  items: {
    productId: string
    quantity: number
    unitPrice: number
  }[]
  discountAmount?: number
  paymentMethod: 'wechat' | 'alipay' | 'card' | 'cash'
  shippingMethod: 'express' | 'pickup' | 'installation'
  notes?: string
}

export interface UpdateOrderParams {
  status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  paymentStatus?: 'unpaid' | 'paid' | 'refunded'
  customerName?: string
  customerPhone?: string
  customerAddress?: string
  notes?: string
}

// 获取订单列表
export const getOrders = (params: OrderListParams = {}): Promise<OrderListResponse> => {
  return request.get('/orders', { params })
}

// 获取单个订单
export const getOrder = (id: string): Promise<Order> => {
  return request.get(`/orders/${id}`)
}

// 创建订单
export const createOrder = (data: CreateOrderParams): Promise<Order> => {
  return request.post('/orders', data)
}

// 更新订单
export const updateOrder = (id: string, data: UpdateOrderParams): Promise<Order> => {
  return request.put(`/orders/${id}`, data)
}

// 删除订单
export const deleteOrder = (id: string): Promise<void> => {
  return request.delete(`/orders/${id}`)
}

// 批量更新订单状态
export const batchUpdateOrderStatus = (ids: string[], status: Order['status']): Promise<void> => {
  return request.patch('/orders/batch-status', { ids, status })
}

// 获取订单统计数据
export const getOrderStats = (): Promise<{
  totalOrders: number
  pendingOrders: number
  completedOrders: number
  totalRevenue: number
  monthlyRevenue: number
}> => {
  return request.get('/orders/stats')
}

// 导出订单数据
export const exportOrders = (params: OrderListParams = {}): Promise<Blob> => {
  return request.get('/orders/export', { params, responseType: 'blob' })
}