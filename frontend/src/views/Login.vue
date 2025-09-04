<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <img src="/logo.png" alt="米家" class="logo" />
        <h2>米家智能化服务平台</h2>
        <p>欢迎登录管理系统</p>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @submit.prevent="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            size="large"
            prefix-icon="User"
            clearable
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            prefix-icon="Lock"
            show-password
            clearable
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-form-item>
          <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="login-btn"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="login-footer">
        <p>&copy; 2024 米家智能化服务平台. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const loginFormRef = ref<FormInstance>()
const loading = ref(false)

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
  remember: false
})

// 表单验证规则
const loginRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    const valid = await loginFormRef.value.validate()
    if (!valid) return
    
    loading.value = true
    
    // 使用认证store登录
    await authStore.login(loginForm)
    
    ElMessage.success('登录成功')
    
    // 获取重定向路径
    const redirect = route.query.redirect as string || '/dashboard'
    router.push(redirect)
    
  } catch (error: any) {
    ElMessage.error(error.message || '登录失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--mi-primary) 0%, var(--mi-primary-dark) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.login-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 40% 40%, rgba(255, 208, 75, 0.1) 0%, transparent 50%);
  animation: float 6s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.login-box {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--mi-radius-large);
  box-shadow: var(--mi-shadow-heavy);
  padding: 48px;
  width: 100%;
  max-width: 420px;
  text-align: center;
  position: relative;
  z-index: 1;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.login-box:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

.login-header {
  margin-bottom: 36px;
}

.logo {
  width: 72px;
  height: 72px;
  margin-bottom: 20px;
  border-radius: var(--mi-radius-medium);
  background: linear-gradient(135deg, var(--mi-primary) 0%, var(--mi-primary-dark) 100%);
  padding: 12px;
  box-shadow: var(--mi-shadow-medium);
  transition: transform 0.3s ease;
}

.logo:hover {
  transform: scale(1.05) rotate(5deg);
}

.login-header h2 {
  color: var(--mi-text-primary);
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 12px 0;
  background: linear-gradient(135deg, var(--mi-primary) 0%, var(--mi-primary-dark) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-header p {
  color: var(--mi-text-secondary);
  font-size: 16px;
  margin: 0;
  font-weight: 400;
}

.login-form {
  text-align: left;
}

:deep(.el-form-item) {
  margin-bottom: 24px;
}

:deep(.el-input__wrapper) {
  border-radius: var(--mi-radius-medium);
  border: 2px solid var(--mi-border-light);
  box-shadow: none;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
}

:deep(.el-input__wrapper:hover) {
  border-color: var(--mi-primary-light);
  background: rgba(255, 255, 255, 0.9);
}

:deep(.el-input__wrapper.is-focus) {
  border-color: var(--mi-primary);
  box-shadow: 0 0 0 3px rgba(255, 105, 0, 0.1);
  background: rgba(255, 255, 255, 1);
}

:deep(.el-input__inner) {
  font-size: 16px;
  color: var(--mi-text-primary);
  font-weight: 500;
}

:deep(.el-input__inner::placeholder) {
  color: var(--mi-text-tertiary);
  font-weight: 400;
}

:deep(.el-checkbox) {
  color: var(--mi-text-secondary);
  font-weight: 500;
}

:deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: var(--mi-primary);
  border-color: var(--mi-primary);
}

.login-btn {
  width: 100%;
  height: 48px;
  background: linear-gradient(135deg, var(--mi-primary) 0%, var(--mi-primary-dark) 100%);
  border: none;
  border-radius: var(--mi-radius-medium);
  font-size: 16px;
  font-weight: 600;
  color: white;
  box-shadow: var(--mi-shadow-medium);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.login-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.login-btn:hover {
  background: linear-gradient(135deg, var(--mi-primary-light) 0%, var(--mi-primary) 100%);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(255, 105, 0, 0.3);
}

.login-btn:hover::before {
  left: 100%;
}

.login-btn:active {
  transform: translateY(0);
}

.login-footer {
  margin-top: 36px;
  padding-top: 24px;
  border-top: 1px solid var(--mi-border-light);
}

.login-footer p {
  color: var(--mi-text-tertiary);
  font-size: 13px;
  margin: 0;
  font-weight: 400;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-container {
    padding: 16px;
  }
  
  .login-box {
    padding: 32px 24px;
    max-width: 100%;
  }
  
  .logo {
    width: 60px;
    height: 60px;
  }
  
  .login-header h2 {
    font-size: 24px;
  }
  
  .login-header p {
    font-size: 14px;
  }
}

/* 加载动画 */
:deep(.el-loading-mask) {
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(4px);
}

/* 暗色模式适配 */
@media (prefers-color-scheme: dark) {
  .login-box {
    background: rgba(26, 26, 26, 0.95);
    border-color: rgba(255, 255, 255, 0.1);
  }
  
  :deep(.el-input__wrapper) {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.1);
  }
  
  :deep(.el-input__wrapper:hover) {
    background: rgba(255, 255, 255, 0.08);
  }
  
  :deep(.el-input__wrapper.is-focus) {
    background: rgba(255, 255, 255, 0.1);
  }
}
</style>