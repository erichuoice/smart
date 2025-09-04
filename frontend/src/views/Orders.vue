<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getOrders, createOrder, updateOrder, deleteOrder, type Order } from '@/api/orders'

// 响应式数据
const loading = ref(false)
const searchText = ref('')
const selectedStatus = ref('')
const selectedPaymentStatus = ref('')
const dialogVisible = ref(false)
const dialogTitle = ref('添加订单')
const currentOrder = ref<Order | null>(null)

// 订单表单数据
const orderForm = ref({
  id: '',
  customerId: '',
  customerName: '',
  customerPhone: '',
  customerAddress: '',
  totalAmount: 0,
  discountAmount: 0,
  paymentMethod: 'wechat' as 'wechat' | 'alipay' | 'card' | 'cash',
  shippingMethod: 'express' as 'express' | 'pickup' | 'installation',
  notes: ''
})

// 订单数据
const orders = ref<Order[]>([])

// 订单状态选项
const statusOptions = [
  { label: '待确认', value: 'pending' },
  { label: '已确认', value: 'confirmed' },
  { label: '处理中', value: 'processing' },
  { label: '已发货', value: 'shipped' },
  { label: '已送达', value: 'delivered' },
  { label: '已取消', value: 'cancelled' },
  { label: '已退款', value: 'refunded' }
]

// 支付状态选项
const paymentStatusOptions = [
  { label: '未支付', value: 'unpaid' },
  { label: '已支付', value: 'paid' },
  { label: '已退款', value: 'refunded' }
]

// 支付方式选项
const paymentMethodOptions = [
  { label: '微信支付', value: 'wechat' },
  { label: '支付宝', value: 'alipay' },
  { label: '银行卡', value: 'card' },
  { label: '现金', value: 'cash' }
]

// 配送方式选项
const shippingMethodOptions = [
  { label: '快递配送', value: 'express' },
  { label: '门店自提', value: 'pickup' },
  { label: '上门安装', value: 'installation' }
]

// 加载订单数据
const loadOrders = async () => {
  try {
    loading.value = true
    const params = {
      search: searchText.value,
      status: selectedStatus.value,
      paymentStatus: selectedPaymentStatus.value
    }
    const response = await getOrders(params)
    orders.value = response.data
  } catch (error) {
    console.error('加载订单数据失败:', error)
    ElMessage.error('加载订单数据失败')
  } finally {
    loading.value = false
  }
}

// 计算属性：过滤后的订单列表
const filteredOrders = computed(() => {
  return orders.value.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchText.value.toLowerCase()) ||
                         order.customerName.toLowerCase().includes(searchText.value.toLowerCase())
    const matchesStatus = !selectedStatus.value || order.status === selectedStatus.value
    const matchesPaymentStatus = !selectedPaymentStatus.value || order.paymentStatus === selectedPaymentStatus.value
    
    return matchesSearch && matchesStatus && matchesPaymentStatus
  })
})

// 获取状态标签类型
const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    confirmed: 'primary',
    processing: 'primary',
    shipped: 'success',
    delivered: 'success',
    cancelled: 'danger',
    refunded: 'info'
  }
  return statusMap[status] || 'info'
}

// 获取支付状态标签类型
const getPaymentStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    unpaid: 'danger',
    paid: 'success',
    refunded: 'warning'
  }
  return statusMap[status] || 'info'
}

// 方法：打开添加订单对话框
const handleAdd = () => {
  dialogTitle.value = '添加订单'
  currentOrder.value = null
  orderForm.value = {
    id: '',
    customerId: '',
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    totalAmount: 0,
    discountAmount: 0,
    paymentMethod: 'wechat',
    shippingMethod: 'express',
    notes: ''
  }
  dialogVisible.value = true
}

// 方法：打开编辑订单对话框
const handleEdit = (order: Order) => {
  dialogTitle.value = '编辑订单'
  currentOrder.value = order
  orderForm.value = {
    id: order.id,
    customerId: order.customerId,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerAddress: order.customerAddress,
    totalAmount: order.totalAmount,
    discountAmount: order.discountAmount,
    paymentMethod: order.paymentMethod,
    shippingMethod: order.shippingMethod,
    notes: order.notes
  }
  dialogVisible.value = true
}

// 方法：删除订单
const handleDelete = async (order: Order) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除订单 "${order.orderNumber}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    await deleteOrder(order.id)
    ElMessage.success('删除成功')
    await loadOrders()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除订单失败:', error)
      ElMessage.error(error?.message || '删除失败')
    } else {
      ElMessage.info('已取消删除')
    }
  }
}

// 方法：保存订单
const handleSave = async () => {
  if (!orderForm.value.customerName || !orderForm.value.customerPhone) {
    ElMessage.error('请填写必要信息')
    return
  }
  
  try {
    if (currentOrder.value) {
      // 编辑模式
      await updateOrder(currentOrder.value.id, {
        customerName: orderForm.value.customerName,
        customerPhone: orderForm.value.customerPhone,
        customerAddress: orderForm.value.customerAddress,
        notes: orderForm.value.notes
      })
      ElMessage.success('更新成功')
    } else {
      // 添加模式
      await createOrder({
        customerId: orderForm.value.customerId || 'C001',
        customerName: orderForm.value.customerName,
        customerPhone: orderForm.value.customerPhone,
        customerAddress: orderForm.value.customerAddress,
        items: [],
        discountAmount: orderForm.value.discountAmount,
        paymentMethod: orderForm.value.paymentMethod,
        shippingMethod: orderForm.value.shippingMethod,
        notes: orderForm.value.notes
      })
      ElMessage.success('添加成功')
    }
    
    dialogVisible.value = false
    await loadOrders()
  } catch (error: any) {
    console.error('保存订单失败:', error)
    ElMessage.error(error?.message || '保存失败')
  }
}

// 方法：更新订单状态
const updateOrderStatus = async (order: Order, newStatus: Order['status']) => {
  try {
    await updateOrder(order.id, { status: newStatus })
    order.status = newStatus
    ElMessage.success('状态更新成功')
  } catch (error: any) {
    console.error('更新订单状态失败:', error)
    ElMessage.error(error?.message || '更新状态失败')
  }
}

// 方法：重置搜索
const resetSearch = async () => {
  searchText.value = ''
  selectedStatus.value = ''
  selectedPaymentStatus.value = ''
  await loadOrders()
}

onMounted(async () => {
  await loadOrders()
})
</script>

<template>
  <div class="orders">
    <div class="page-header">
      <h1 class="page-title">订单管理</h1>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        添加订单
      </el-button>
    </div>
    
    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-input
            v-model="searchText"
            placeholder="搜索订单号或客户姓名"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-col>
        <el-col :span="4">
          <el-select v-model="selectedStatus" placeholder="选择状态" clearable>
            <el-option
              v-for="status in statusOptions"
              :key="status.value"
              :label="status.label"
              :value="status.value"
            />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="selectedPaymentStatus" placeholder="支付状态" clearable>
            <el-option
              v-for="status in paymentStatusOptions"
              :key="status.value"
              :label="status.label"
              :value="status.value"
            />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>
    </el-card>
    
    <!-- 订单列表 -->
    <el-card class="orders-card">
      <template #header>
        <div class="card-header">
          <span>订单列表 ({{ filteredOrders.length }})</span>
        </div>
      </template>
      
      <el-table :data="filteredOrders" v-loading="loading" stripe>
        <el-table-column prop="orderNumber" label="订单号" width="150" />
        
        <el-table-column prop="customerName" label="客户姓名" width="120" />
        
        <el-table-column prop="customerPhone" label="联系电话" width="130" />
        
        <el-table-column prop="finalAmount" label="订单金额" width="120" align="right">
          <template #default="{ row }">
            <span class="price">¥{{ row.finalAmount?.toLocaleString() || '0' }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="订单状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ statusOptions.find(s => s.value === row.status)?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="paymentStatus" label="支付状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getPaymentStatusType(row.paymentStatus)" size="small">
              {{ paymentStatusOptions.find(s => s.value === row.paymentStatus)?.label || row.paymentStatus }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="createdAt" label="创建时间" width="120">
          <template #default="{ row }">
            {{ new Date(row.createdAt).toLocaleDateString() }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-dropdown @command="(command) => updateOrderStatus(row, command)">
              <el-button type="primary" size="small" text>
                更新状态
                <el-icon><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="confirmed">确认订单</el-dropdown-item>
                  <el-dropdown-item command="processing">开始处理</el-dropdown-item>
                  <el-dropdown-item command="shipped">已发货</el-dropdown-item>
                  <el-dropdown-item command="delivered">已送达</el-dropdown-item>
                  <el-dropdown-item command="cancelled" divided>取消订单</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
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
    
    <!-- 添加/编辑订单对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="orderForm" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名" required>
              <el-input v-model="orderForm.customerName" placeholder="请输入客户姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" required>
              <el-input v-model="orderForm.customerPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="收货地址">
          <el-input v-model="orderForm.customerAddress" placeholder="请输入收货地址" />
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="支付方式">
              <el-select v-model="orderForm.paymentMethod" placeholder="选择支付方式">
                <el-option
                  v-for="method in paymentMethodOptions"
                  :key="method.value"
                  :label="method.label"
                  :value="method.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配送方式">
              <el-select v-model="orderForm.shippingMethod" placeholder="选择配送方式">
                <el-option
                  v-for="method in shippingMethodOptions"
                  :key="method.value"
                  :label="method.label"
                  :value="method.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="订单备注">
          <el-input
            v-model="orderForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入订单备注"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.orders {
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

.orders-card {
  border: none;
  border-radius: var(--mi-radius-large);
  box-shadow: var(--mi-shadow-light);
  background: var(--mi-bg-card);
  transition: all 0.3s ease;
}

.orders-card:hover {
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

.price {
  font-weight: 700;
  color: var(--mi-primary);
  font-size: 16px;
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

:deep(.el-tag--success) {
  background: linear-gradient(135deg, var(--mi-success) 0%, var(--mi-success-dark) 100%);
  color: white;
}

:deep(.el-tag--warning) {
  background: linear-gradient(135deg, var(--mi-warning) 0%, var(--mi-warning-dark) 100%);
  color: white;
}

:deep(.el-tag--danger) {
  background: linear-gradient(135deg, var(--mi-danger) 0%, var(--mi-danger-dark) 100%);
  color: white;
}

:deep(.el-tag--info) {
  background: linear-gradient(135deg, var(--mi-info) 0%, var(--mi-info-dark) 100%);
  color: white;
}

:deep(.el-dropdown) {
  display: inline-block;
}

:deep(.el-dropdown-menu) {
  border-radius: var(--mi-radius-medium);
  box-shadow: var(--mi-shadow-heavy);
  border: 1px solid var(--mi-border-light);
  background: var(--mi-bg-card);
}

:deep(.el-dropdown-menu__item) {
  color: var(--mi-text-primary);
  transition: all 0.3s ease;
}

:deep(.el-dropdown-menu__item:hover) {
  background: var(--mi-bg-hover);
  color: var(--mi-primary);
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

:deep(.el-textarea__inner) {
  border-radius: var(--mi-radius-medium);
  border: 1px solid var(--mi-border-light);
  background: var(--mi-bg-card);
  transition: all 0.3s ease;
}

:deep(.el-textarea__inner:hover) {
  border-color: var(--mi-primary-light);
}

:deep(.el-textarea__inner:focus) {
  border-color: var(--mi-primary);
  box-shadow: 0 0 0 2px rgba(255, 105, 0, 0.1);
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
  
  :deep(.el-card__body) {
    padding: 16px;
  }
  
  :deep(.el-dialog) {
    width: 95% !important;
    margin: 0 auto;
  }
  
  :deep(.el-table) {
    font-size: 12px;
  }
  
  :deep(.el-table .el-table__cell) {
    padding: 8px 0;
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
  .orders {
    background: var(--mi-bg-primary);
  }
}
</style>