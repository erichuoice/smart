import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, logout as apiLogout } from '@/api/auth'
import type { LoginParams } from '@/api/auth'

export interface User {
  id: number
  username: string
  email?: string
  role: string
  avatar?: string
}

export interface LoginForm {
  username: string
  password: string
  remember?: boolean
}

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const isLoading = ref(false)

  // 计算属性
  const isAuthenticated = computed(() => !!token.value)
  const userRole = computed(() => user.value?.role || '')

  // 初始化认证状态
  const initAuth = () => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('userInfo')
    
    if (savedToken && savedUser) {
      token.value = savedToken
      user.value = JSON.parse(savedUser)
    }
  }

  // 登录
  const login = async (loginForm: LoginForm) => {
    isLoading.value = true
    try {
      const loginParams: LoginParams = {
        username: loginForm.username,
        password: loginForm.password
      }
      
      const response = await apiLogin(loginParams)
      
      // 构造用户信息
      const userData: User = {
        id: response.user.id,
        username: response.user.username,
        email: response.user.email || `${response.user.username}@mijia.com`,
        role: response.user.role,
        avatar: response.user.avatar || '/avatar.png'
      }
      
      // 保存用户信息和token（如果后端返回token的话）
      user.value = userData
      token.value = response.token || 'session-token-' + Date.now()
      
      // 持久化存储
      localStorage.setItem('token', token.value)
      localStorage.setItem('userInfo', JSON.stringify(userData))
      
      return response
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || '登录失败')
    } finally {
      isLoading.value = false
    }
  }

  // 登出
  const logout = async () => {
    try {
      // 调用后端登出API
      await apiLogout()
    } catch (error) {
      console.warn('登出API调用失败:', error)
    } finally {
      // 无论API调用是否成功，都清除本地状态
      user.value = null
      token.value = null
      
      // 清除本地存储
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    }
  }

  // 更新用户信息
  const updateUser = (userData: Partial<User>) => {
    if (user.value) {
      user.value = { ...user.value, ...userData }
      localStorage.setItem('userInfo', JSON.stringify(user.value))
    }
  }

  // 检查权限
  const hasPermission = (permission: string) => {
    if (!user.value) return false
    // 简单的权限检查逻辑
    if (user.value.role === 'admin') return true
    // 这里可以根据实际需求扩展权限检查逻辑
    return false
  }

  return {
    // 状态
    user,
    token,
    isLoading,
    // 计算属性
    isAuthenticated,
    userRole,
    // 方法
    initAuth,
    login,
    logout,
    updateUser,
    hasPermission
  }
})