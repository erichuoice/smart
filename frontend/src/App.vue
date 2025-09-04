<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const isCollapse = ref(false)

// 计算属性
const isLoginPage = computed(() => route.name === 'Login')
const currentUser = computed(() => authStore.user)

const menuItems = [
  { path: '/dashboard', title: '首页', icon: 'House' },
  { path: '/products', title: '产品中心', icon: 'Goods' },
  { path: '/customers', title: '客户管理', icon: 'User' },
  { path: '/orders', title: '订单管理', icon: 'Document' },
  { path: '/inventory', title: '库存管理', icon: 'Box' },
  { path: '/services', title: '安装服务', icon: 'Tools' },
  { path: '/finance', title: '财务中心', icon: 'Money' },
  { path: '/analytics', title: '数据分析', icon: 'DataAnalysis' },
  { path: '/settings', title: '系统设置', icon: 'Setting' },
]

const handleMenuClick = (path: string) => {
  router.push(path)
}

// 处理登出
const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    authStore.logout()
    ElMessage.success('已退出登录')
    router.push('/login')
  } catch {
    // 用户取消
  }
}
</script>

<template>
  <div class="app-container">
    <!-- 登录页面 -->
    <div v-if="isLoginPage" class="login-layout">
      <router-view />
    </div>
    
    <!-- 主应用布局 -->
    <el-container v-else class="h-screen">
      <!-- 侧边栏 -->
      <el-aside :width="isCollapse ? '64px' : '200px'" class="sidebar">
        <div class="logo-container">
          <img src="/logo.png" alt="米家" class="logo" />
          <span v-if="!isCollapse" class="logo-text">米家智能服务</span>
        </div>
        
        <el-menu
          :default-active="$route.path"
          :collapse="isCollapse"
          background-color="#ff6900"
          text-color="#fff"
          active-text-color="#ffd04b"
          class="sidebar-menu"
        >
          <el-menu-item
            v-for="item in menuItems"
            :key="item.path"
            :index="item.path"
            @click="handleMenuClick(item.path)"
          >
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
        </el-menu>
      </el-aside>
      
      <!-- 主内容区 -->
      <el-container>
        <!-- 顶部导航 -->
        <el-header class="header">
          <div class="header-left">
            <el-button
              type="text"
              @click="isCollapse = !isCollapse"
              class="collapse-btn"
            >
              <el-icon><Expand v-if="isCollapse" /><Fold v-else /></el-icon>
            </el-button>
          </div>
          
          <div class="header-right">
            <el-dropdown>
              <span class="user-info">
                <el-avatar :size="32" :src="currentUser?.avatar || '/avatar.png'" />
                <span class="username">{{ currentUser?.username || '用户' }}</span>
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>个人中心</el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>
        
        <!-- 主内容 -->
        <el-main class="main-content">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<style scoped>
.app-container {
  height: 100vh;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.login-layout {
  height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, var(--mi-primary) 0%, var(--mi-primary-dark) 100%);
}

.sidebar {
  background: linear-gradient(180deg, var(--mi-primary) 0%, var(--mi-primary-dark) 100%);
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: var(--mi-shadow-medium);
  border-right: none;
}

.logo-container {
  display: flex;
  align-items: center;
  padding: 20px 16px;
  color: white;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.logo {
  width: 36px;
  height: 36px;
  margin-right: 12px;
  border-radius: var(--mi-radius-small);
  background: white;
  padding: 4px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
  letter-spacing: 0.5px;
}

.sidebar-menu {
  border: none;
  background: transparent;
}

:deep(.el-menu-item) {
  margin: 4px 8px;
  border-radius: var(--mi-radius-medium);
  transition: all 0.3s ease;
}

:deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.15) !important;
  transform: translateX(4px);
}

:deep(.el-menu-item.is-active) {
  background-color: rgba(255, 208, 75, 0.2) !important;
  border-right: 3px solid var(--mi-secondary);
}

.header {
  background: var(--mi-bg-primary);
  border-bottom: 1px solid var(--mi-border-light);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: var(--mi-shadow-light);
  backdrop-filter: blur(10px);
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  color: var(--mi-text-secondary);
  font-size: 20px;
  padding: 8px;
  border-radius: var(--mi-radius-medium);
  transition: all 0.2s ease;
}

.collapse-btn:hover {
  background-color: var(--mi-bg-tertiary);
  color: var(--mi-primary);
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--mi-text-primary);
  padding: 8px 12px;
  border-radius: var(--mi-radius-medium);
  transition: all 0.2s ease;
}

.user-info:hover {
  background-color: var(--mi-bg-tertiary);
}

.username {
  margin: 0 8px;
  font-weight: 500;
  color: var(--mi-text-primary);
}

:deep(.el-avatar) {
  border: 2px solid var(--mi-border-light);
  transition: border-color 0.2s ease;
}

.user-info:hover :deep(.el-avatar) {
  border-color: var(--mi-primary);
}

.main-content {
  background: var(--mi-bg-secondary);
  padding: 24px;
  overflow-y: auto;
  position: relative;
}

.main-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--mi-border-light), transparent);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header {
    padding: 0 16px;
  }
  
  .main-content {
    padding: 16px;
  }
  
  .logo-container {
    padding: 16px 12px;
  }
}

/* 暗色模式支持 */
@media (prefers-color-scheme: dark) {
  .sidebar {
    background: linear-gradient(180deg, #1a1a1a 0%, #000000 100%);
  }
  
  .header {
    background: rgba(26, 26, 26, 0.9);
    border-bottom-color: #333;
  }
}
</style>
