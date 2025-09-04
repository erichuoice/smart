import request from '@/utils/request'

// 登录接口
export interface LoginParams {
  username: string
  password: string
}

export interface LoginResponse {
  success: boolean
  message: string
  user?: {
    id: number
    username: string
    role: string
  }
}

export const login = (data: LoginParams): Promise<LoginResponse> => {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

// 登出接口
export const logout = (): Promise<{ message: string }> => {
  return request({
    url: '/auth/logout',
    method: 'post'
  })
}

// 刷新token接口
export const refreshToken = (): Promise<{ message: string }> => {
  return request({
    url: '/auth/refresh',
    method: 'post'
  })
}