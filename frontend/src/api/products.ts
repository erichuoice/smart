import request from '@/utils/request'

// 产品接口定义
export interface Product {
  id: string
  name: string
  category: string
  brand: string
  model: string
  price: number
  originalPrice?: number
  stock: number
  description: string
  features: string[]
  images: string[]
  status: 'active' | 'inactive' | 'discontinued'
  rating: number
  reviewCount: number
  createdAt: string
  updatedAt: string
}

export interface ProductListParams {
  page?: number
  pageSize?: number
  search?: string
  category?: string
  brand?: string
  status?: string
  minPrice?: number
  maxPrice?: number
  sortBy?: 'name' | 'price' | 'stock' | 'rating' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
}

export interface ProductListResponse {
  data: Product[]
  total: number
  page: number
  pageSize: number
}

export interface CreateProductParams {
  name: string
  category: string
  brand: string
  model: string
  price: number
  originalPrice?: number
  stock: number
  description: string
  features: string[]
  images: string[]
  status: 'active' | 'inactive'
}

export interface UpdateProductParams extends Partial<CreateProductParams> {}

// 获取产品列表
export const getProducts = (params: ProductListParams = {}): Promise<ProductListResponse> => {
  return request.get('/products', { params })
}

// 获取单个产品
export const getProduct = (id: string): Promise<Product> => {
  return request.get(`/products/${id}`)
}

// 创建产品
export const createProduct = (data: CreateProductParams): Promise<Product> => {
  return request.post('/products', data)
}

// 更新产品
export const updateProduct = (id: string, data: UpdateProductParams): Promise<Product> => {
  return request.put(`/products/${id}`, data)
}

// 删除产品
export const deleteProduct = (id: string): Promise<void> => {
  return request.delete(`/products/${id}`)
}

// 批量更新产品状态
export const batchUpdateProductStatus = (ids: string[], status: 'active' | 'inactive' | 'discontinued'): Promise<void> => {
  return request.patch('/products/batch-status', { ids, status })
}

// 获取产品分类列表
export const getProductCategories = (): Promise<string[]> => {
  return request.get('/products/categories')
}

// 获取产品品牌列表
export const getProductBrands = (): Promise<string[]> => {
  return request.get('/products/brands')
}