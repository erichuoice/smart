<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from '@/api/customers'
import type { Customer } from '@/api/customers'

// 使用API中定义的Customer接口

// 响应式数据
const loading = ref(false)
const searchText = ref('')
const selectedLevel = ref('')
const selectedStatus = ref('')
const dialogVisible = ref(false)
const dialogTitle = ref('添加客户')
const currentCustomer = ref<Customer | null>(null)

// 客户表单数据
const customerForm = ref({
  id: '',
  name: '',
  phone: '',
  email: '',
  address: '',
  level: 'bronze' as 'bronze' | 'silver' | 'gold' | 'platinum',
  status: 'active' as 'active' | 'inactive'
})

// 客户数据
const customers = ref<Customer[]>([])

// 客户等级选项
const levelOptions = [
  { label: '青铜会员', value: 'bronze', color: '#CD7F32' },
  { label: '白银会员', value: 'silver', color: '#C0C0C0' },
  { label: '黄金会员', value: 'gold', color: '#FFD700' },
  { label: '铂金会员', value: 'platinum', color: '#E5E4E2' }
]

// 计算属性：过滤后的客户列表
const filteredCustomers = computed(() => {
  return customers.value.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchText.value.toLowerCase()) ||
                         customer.phone.includes(searchText.value) ||
                         customer.email.toLowerCase().includes(searchText.value.toLowerCase())
    const matchesLevel = !selectedLevel.value || customer.level === selectedLevel.value
    const matchesStatus = !selectedStatus.value || customer.status === selectedStatus.value
    
    return matchesSearch && matchesLevel && matchesStatus
  })
})

// 计算属性：客户统计
const customerStats = computed(() => {
  const total = customers.value.length
  const active = customers.value.filter(c => c.status === 'active').length
  const totalAmount = customers.value.reduce((sum, c) => sum + c.totalAmount, 0)
  const avgAmount = total > 0 ? totalAmount / total : 0
  
  return { total, active, totalAmount, avgAmount }
})

// 方法：获取等级标签
const getLevelLabel = (level: string) => {
  const option = levelOptions.find(opt => opt.value === level)
  return option ? option.label : level
}

// 方法：获取等级颜色
const getLevelColor = (level: string) => {
  const option = levelOptions.find(opt => opt.value === level)
  return option ? option.color : '#909399'
}

// 方法：打开添加客户对话框
const handleAdd = () => {
  dialogTitle.value = '添加客户'
  currentCustomer.value = null
  customerForm.value = {
    id: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    level: 'bronze',
    status: 'active'
  }
  dialogVisible.value = true
}

// 方法：打开编辑客户对话框
const handleEdit = (customer: Customer) => {
  dialogTitle.value = '编辑客户'
  currentCustomer.value = customer
  customerForm.value = {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    email: customer.email,
    address: customer.address,
    level: customer.level,
    status: customer.status
  }
  dialogVisible.value = true
}

// 方法：删除客户
const handleDelete = async (customer: Customer) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除客户 "${customer.name}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    await deleteCustomer(customer.id)
    ElMessage.success('删除成功')
    await loadCustomers() // 重新加载数据
  } catch (error: any) {
    if (error.message !== '取消删除') {
      ElMessage.error(error.message || '删除失败')
    }
  }
}

// 方法：保存客户
const handleSave = async () => {
  if (!customerForm.value.name || !customerForm.value.phone) {
    ElMessage.error('请填写必要信息')
    return
  }
  
  try {
    if (currentCustomer.value) {
      // 编辑模式
      await updateCustomer(currentCustomer.value.id, customerForm.value)
      ElMessage.success('更新成功')
    } else {
      // 添加模式
      await createCustomer(customerForm.value)
      ElMessage.success('添加成功')
    }
    
    dialogVisible.value = false
    await loadCustomers() // 重新加载数据
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败')
  }
}

// 方法：切换客户状态
const toggleStatus = (customer: Customer) => {
  customer.status = customer.status === 'active' ? 'inactive' : 'active'
  ElMessage.success(`客户已${customer.status === 'active' ? '启用' : '禁用'}`)
}

// 方法：重置搜索
const resetSearch = async () => {
  searchText.value = ''
  selectedLevel.value = ''
  selectedStatus.value = ''
  await loadCustomers()
}

// 方法：查看客户详情
const viewCustomer = (customer: Customer) => {
  ElMessage.info(`查看客户详情：${customer.name}`)
  // TODO: 实现客户详情页面
}

// 方法：加载客户数据
const loadCustomers = async () => {
  try {
    loading.value = true
    const response = await getCustomers({
      page: 1,
      pageSize: 100,
      search: searchText.value,
      level: selectedLevel.value,
      status: selectedStatus.value
    })
    customers.value = response.data
  } catch (error: any) {
    ElMessage.error(error.message || '加载客户数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCustomers()
})
</script>

<template>
  <div class="customers">
    <div class="page-header">
      <h1 class="page-title">客户管理</h1>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        添加客户
      </el-button>
    </div>
    
    <!-- 客户统计 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ customerStats.total }}</div>
              <div class="stat-label">总客户数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon active">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ customerStats.active }}</div>
              <div class="stat-label">活跃客户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon amount">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">¥{{ customerStats.totalAmount.toLocaleString() }}</div>
              <div class="stat-label">总消费金额</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon avg">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">¥{{ Math.round(customerStats.avgAmount).toLocaleString() }}</div>
              <div class="stat-label">平均消费</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-input
            v-model="searchText"
            placeholder="搜索客户姓名、手机号或邮箱"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-col>
        <el-col :span="4">
          <el-select v-model="selectedLevel" placeholder="选择等级" clearable>
            <el-option
              v-for="option in levelOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="selectedStatus" placeholder="选择状态" clearable>
            <el-option label="活跃" value="active" />
            <el-option label="非活跃" value="inactive" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>
    </el-card>
    
    <!-- 客户列表 -->
    <el-card class="customers-card">
      <template #header>
        <div class="card-header">
          <span>客户列表 ({{ filteredCustomers.length }})</span>
        </div>
      </template>
      
      <el-table :data="filteredCustomers" v-loading="loading" stripe>
        <el-table-column label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :src="row.avatar" :alt="row.name" :size="50">
              <el-icon><User /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        
        <el-table-column prop="name" label="姓名" min-width="120" />
        
        <el-table-column prop="phone" label="手机号" width="130" />
        
        <el-table-column prop="email" label="邮箱" min-width="180" />
        
        <el-table-column prop="level" label="等级" width="100" align="center">
          <template #default="{ row }">
            <el-tag :color="getLevelColor(row.level)" size="small" style="color: white;">
              {{ getLevelLabel(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="totalOrders" label="订单数" width="80" align="center" />
        
        <el-table-column prop="totalAmount" label="消费金额" width="120" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ row.totalAmount.toLocaleString() }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="lastOrderDate" label="最后下单" width="120">
          <template #default="{ row }">
            <span v-if="row.lastOrderDate">{{ row.lastOrderDate }}</span>
            <span v-else class="no-order">暂无订单</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              active-value="active"
              inactive-value="inactive"
              @change="toggleStatus(row)"
            />
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" text @click="viewCustomer(row)">
              详情
            </el-button>
            <el-button type="primary" size="small" text @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" text @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 添加/编辑客户对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="customerForm" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名" required>
              <el-input v-model="customerForm.name" placeholder="请输入客户姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" required>
              <el-input v-model="customerForm.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="邮箱">
          <el-input v-model="customerForm.email" placeholder="请输入邮箱地址" />
        </el-form-item>
        
        <el-form-item label="地址">
          <el-input v-model="customerForm.address" placeholder="请输入客户地址" />
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户等级">
              <el-select v-model="customerForm.level" placeholder="选择客户等级">
                <el-option
                  v-for="option in levelOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-radio-group v-model="customerForm.status">
                <el-radio value="active">活跃</el-radio>
                <el-radio value="inactive">非活跃</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.customers {
  padding: 0;
  background: var(--mi-bg-primary);
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 0 4px;
}

.page-title {
  margin: 0;
  color: var(--mi-text-primary);
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, var(--mi-primary) 0%, var(--mi-primary-dark) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.stats-row {
  margin-bottom: 24px;
}

.stat-card {
  border: none;
  border-radius: var(--mi-radius-large);
  box-shadow: var(--mi-shadow-light);
  background: var(--mi-bg-card);
  transition: all 0.3s ease;
  overflow: hidden;
}

.stat-card:hover {
  box-shadow: var(--mi-shadow-medium);
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  align-items: center;
  padding: 20px;
  position: relative;
}

.stat-content::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 100px;
  height: 100%;
  background: linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.1) 100%);
  pointer-events: none;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: var(--mi-radius-large);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  font-size: 28px;
  color: white;
  box-shadow: var(--mi-shadow-medium);
  transition: all 0.3s ease;
}

.stat-icon:hover {
  transform: scale(1.1) rotate(5deg);
}

.stat-icon.total {
  background: linear-gradient(135deg, var(--mi-primary) 0%, var(--mi-primary-dark) 100%);
}

.stat-icon.active {
  background: linear-gradient(135deg, var(--mi-success) 0%, var(--mi-success-dark) 100%);
}

.stat-icon.amount {
  background: linear-gradient(135deg, var(--mi-info) 0%, var(--mi-info-dark) 100%);
}

.stat-icon.avg {
  background: linear-gradient(135deg, var(--mi-warning) 0%, var(--mi-warning-dark) 100%);
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 28px;
  font-weight: 700;
  color: var(--mi-text-primary);
  line-height: 1;
  margin-bottom: 8px;
  background: linear-gradient(135deg, var(--mi-text-primary) 0%, var(--mi-text-secondary) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.stat-label {
  font-size: 14px;
  color: var(--mi-text-secondary);
  font-weight: 500;
}

.search-card {
  margin-bottom: 24px;
  border: none;
  border-radius: var(--mi-radius-large);
  box-shadow: var(--mi-shadow-light);
  background: var(--mi-bg-card);
  transition: all 0.3s ease;
}

.search-card:hover {
  box-shadow: var(--mi-shadow-medium);
  transform: translateY(-1px);
}

.customers-card {
  border: none;
  border-radius: var(--mi-radius-large);
  box-shadow: var(--mi-shadow-light);
  background: var(--mi-bg-card);
  transition: all 0.3s ease;
}

.customers-card:hover {
  box-shadow: var(--mi-shadow-medium);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: var(--mi-text-primary);
  font-size: 16px;
}

.amount {
  font-weight: 700;
  color: var(--mi-primary);
  font-size: 16px;
}

.no-order {
  color: var(--mi-text-tertiary);
  font-style: italic;
  font-size: 13px;
}

/* Element Plus 组件样式覆盖 */
:deep(.el-card) {
  border: none;
  border-radius: var(--mi-radius-large);
  box-shadow: var(--mi-shadow-light);
  background: var(--mi-bg-card);
}

:deep(.el-card__header) {
  background: linear-gradient(135deg, var(--mi-bg-card) 0%, var(--mi-bg-secondary) 100%);
  border-bottom: 1px solid var(--mi-border-light);
  border-radius: var(--mi-radius-large) var(--mi-radius-large) 0 0;
  padding: 20px 24px;
}

:deep(.el-card__body) {
  padding: 24px;
}

:deep(.el-table) {
  border-radius: var(--mi-radius-medium);
  overflow: hidden;
  background: var(--mi-bg-card);
}

:deep(.el-table .el-table__cell) {
  padding: 16px 0;
  border-bottom: 1px solid var(--mi-border-light);
  background: var(--mi-bg-card);
}

:deep(.el-table .el-table__header-wrapper) {
  background: linear-gradient(135deg, var(--mi-bg-secondary) 0%, var(--mi-bg-tertiary) 100%);
}

:deep(.el-table .el-table__header th) {
  background: transparent;
  color: var(--mi-text-primary);
  font-weight: 600;
  border-bottom: 2px solid var(--mi-primary-light);
}

:deep(.el-table .el-table__row:hover) {
  background: var(--mi-bg-hover) !important;
}

:deep(.el-table .el-table__row.el-table__row--striped) {
  background: var(--mi-bg-secondary);
}

:deep(.el-table .el-table__row.el-table__row--striped:hover) {
  background: var(--mi-bg-hover) !important;
}

:deep(.el-avatar) {
  border: 2px solid var(--mi-border-light);
  box-shadow: var(--mi-shadow-light);
  transition: all 0.3s ease;
}

:deep(.el-avatar:hover) {
  transform: scale(1.1);
  box-shadow: var(--mi-shadow-medium);
}

:deep(.el-button) {
  border-radius: var(--mi-radius-medium);
  font-weight: 500;
  transition: all 0.3s ease;
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, var(--mi-primary) 0%, var(--mi-primary-dark) 100%);
  border: none;
  box-shadow: var(--mi-shadow-light);
}

:deep(.el-button--primary:hover) {
  background: linear-gradient(135deg, var(--mi-primary-light) 0%, var(--mi-primary) 100%);
  transform: translateY(-1px);
  box-shadow: var(--mi-shadow-medium);
}

:deep(.el-button--danger) {
  background: linear-gradient(135deg, var(--mi-danger) 0%, var(--mi-danger-dark) 100%);
  border: none;
  color: white;
}

:deep(.el-button--danger:hover) {
  background: linear-gradient(135deg, var(--mi-danger-light) 0%, var(--mi-danger) 100%);
  transform: translateY(-1px);
}

:deep(.el-button.is-text) {
  background: transparent;
  border: none;
  padding: 8px 12px;
}

:deep(.el-button.is-text:hover) {
  background: var(--mi-bg-hover);
  transform: none;
}

:deep(.el-input__wrapper) {
  border-radius: var(--mi-radius-medium);
  border: 1px solid var(--mi-border-light);
  box-shadow: none;
  transition: all 0.3s ease;
  background: var(--mi-bg-card);
}

:deep(.el-input__wrapper:hover) {
  border-color: var(--mi-primary-light);
}

:deep(.el-input__wrapper.is-focus) {
  border-color: var(--mi-primary);
  box-shadow: 0 0 0 2px rgba(255, 105, 0, 0.1);
}

:deep(.el-select) {
  width: 100%;
}

:deep(.el-select .el-input__wrapper) {
  border-radius: var(--mi-radius-medium);
}

:deep(.el-tag) {
  border-radius: var(--mi-radius-small);
  font-weight: 500;
  border: none;
  box-shadow: var(--mi-shadow-light);
  transition: all 0.3s ease;
}

:deep(.el-tag:hover) {
  transform: scale(1.05);
  box-shadow: var(--mi-shadow-medium);
}

:deep(.el-switch) {
  --el-switch-on-color: var(--mi-primary);
  --el-switch-off-color: var(--mi-text-tertiary);
}

:deep(.el-dialog) {
  border-radius: var(--mi-radius-large);
  box-shadow: var(--mi-shadow-heavy);
  background: var(--mi-bg-card);
}

:deep(.el-dialog__header) {
  background: linear-gradient(135deg, var(--mi-bg-card) 0%, var(--mi-bg-secondary) 100%);
  border-bottom: 1px solid var(--mi-border-light);
  border-radius: var(--mi-radius-large) var(--mi-radius-large) 0 0;
  padding: 20px 24px;
}

:deep(.el-dialog__title) {
  color: var(--mi-text-primary);
  font-weight: 600;
  font-size: 18px;
}

:deep(.el-dialog__body) {
  padding: 24px;
  background: var(--mi-bg-card);
}

:deep(.el-dialog__footer) {
  background: var(--mi-bg-secondary);
  border-top: 1px solid var(--mi-border-light);
  border-radius: 0 0 var(--mi-radius-large) var(--mi-radius-large);
  padding: 16px 24px;
}

:deep(.el-form-item__label) {
  color: var(--mi-text-primary);
  font-weight: 500;
}

:deep(.el-radio) {
  color: var(--mi-text-primary);
  font-weight: 500;
}

:deep(.el-radio__input.is-checked .el-radio__inner) {
  background-color: var(--mi-primary);
  border-color: var(--mi-primary);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .stat-content {
    padding: 16px;
  }
  
  .stat-icon {
    width: 48px;
    height: 48px;
    font-size: 20px;
    margin-right: 12px;
  }
  
  .stat-number {
    font-size: 20px;
  }
  
  :deep(.el-card__body) {
    padding: 16px;
  }
  
  :deep(.el-dialog) {
    width: 95% !important;
    margin: 0 auto;
  }
}

/* 加载状态优化 */
:deep(.el-loading-mask) {
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(4px);
  border-radius: var(--mi-radius-large);
}

/* 暗色模式适配 */
@media (prefers-color-scheme: dark) {
  .customers {
    background: var(--mi-bg-primary);
  }
}
</style>