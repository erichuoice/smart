<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getProducts, createProduct, updateProduct, deleteProduct, getProductCategories, type Product } from '@/api/products'

// 响应式数据
const loading = ref(false)
const searchText = ref('')
const selectedCategory = ref('')
const selectedStatus = ref('')
const dialogVisible = ref(false)
const dialogTitle = ref('添加产品')
const currentProduct = ref<Product | null>(null)

// 产品表单数据
const productForm = ref({
  id: '',
  name: '',
  category: '',
  brand: '米家',
  model: '',
  price: 0,
  originalPrice: 0,
  stock: 0,
  status: 'active' as 'active' | 'inactive',
  description: '',
  features: [] as string[],
  images: [] as string[],
  image: '' // 临时字段，用于表单输入
})

// 产品数据
const products = ref<Product[]>([])

// 产品分类选项
const categories = ref<string[]>([])

// 加载产品数据
const loadProducts = async () => {
  try {
    loading.value = true
    const params = {
      search: searchText.value,
      category: selectedCategory.value,
      status: selectedStatus.value
    }
    const response = await getProducts(params)
    products.value = response.data || []
  } catch (error) {
    console.error('加载产品数据失败:', error)
    ElMessage.error('加载产品数据失败')
    // 确保在错误情况下products.value仍然是数组
    products.value = []
  } finally {
    loading.value = false
  }
}

// 加载产品分类
const loadCategories = async () => {
  try {
    categories.value = await getProductCategories()
  } catch (error) {
    console.error('加载分类数据失败:', error)
    // 使用默认分类
    categories.value = [
      '智能安防',
      '智能清洁',
      '智能家电',
      '智能照明',
      '智能音响',
      '智能穿戴'
    ]
  }
}

// 计算属性：过滤后的产品列表
const filteredProducts = computed(() => {
  if (!products.value || !Array.isArray(products.value)) {
    return []
  }
  
  return products.value.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchText.value.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchText.value.toLowerCase())
    const matchesCategory = !selectedCategory.value || product.category === selectedCategory.value
    const matchesStatus = !selectedStatus.value || product.status === selectedStatus.value
    
    return matchesSearch && matchesCategory && matchesStatus
  })
})

// 方法：打开添加产品对话框
const handleAdd = () => {
  dialogTitle.value = '添加产品'
  currentProduct.value = null
  productForm.value = {
    id: '',
    name: '',
    category: '',
    brand: '米家',
    model: '',
    price: 0,
    originalPrice: 0,
    stock: 0,
    status: 'active',
    description: '',
    features: [],
    images: [],
    image: ''
  }
  dialogVisible.value = true
}

// 方法：打开编辑产品对话框
const handleEdit = (product: Product) => {
  dialogTitle.value = '编辑产品'
  currentProduct.value = product
  productForm.value = {
    ...product,
    image: product.images?.[0] || ''
  }
  dialogVisible.value = true
}

// 方法：删除产品
const handleDelete = async (product: Product) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除产品 "${product.name}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    await deleteProduct(product.id)
    ElMessage.success('删除成功')
    await loadProducts()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除产品失败:', error)
      ElMessage.error(error?.message || '删除失败')
    } else {
      ElMessage.info('已取消删除')
    }
  }
}

// 方法：保存产品
const handleSave = async () => {
  if (!productForm.value.name || !productForm.value.category) {
    ElMessage.error('请填写必要信息')
    return
  }
  
  try {
    if (currentProduct.value) {
      // 编辑模式
      await updateProduct(currentProduct.value.id, {
        name: productForm.value.name,
        category: productForm.value.category,
        price: productForm.value.price,
        stock: productForm.value.stock,
        status: productForm.value.status,
        description: productForm.value.description,
        images: productForm.value.image ? [productForm.value.image] : []
      })
      ElMessage.success('更新成功')
    } else {
      // 添加模式
      await createProduct({
        name: productForm.value.name,
        category: productForm.value.category,
        brand: '米家',
        model: productForm.value.name,
        price: productForm.value.price,
        stock: productForm.value.stock,
        status: productForm.value.status,
        description: productForm.value.description,
        features: [],
        images: productForm.value.image ? [productForm.value.image] : []
      })
      ElMessage.success('添加成功')
    }
    
    dialogVisible.value = false
    await loadProducts()
  } catch (error: any) {
    console.error('保存产品失败:', error)
    ElMessage.error(error?.message || '保存失败')
  }
}

// 方法：切换产品状态
const toggleStatus = async (product: Product) => {
  const newStatus = product.status === 'active' ? 'inactive' : 'active'
  try {
    await updateProduct(product.id, { status: newStatus })
    product.status = newStatus
    ElMessage.success(`产品已${newStatus === 'active' ? '启用' : '禁用'}`)
  } catch (error: any) {
    console.error('更新产品状态失败:', error)
    ElMessage.error(error?.message || '更新状态失败')
  }
}

// 方法：重置搜索
const resetSearch = async () => {
  searchText.value = ''
  selectedCategory.value = ''
  selectedStatus.value = ''
  await loadProducts()
}

onMounted(async () => {
  await loadCategories()
  await loadProducts()
})
</script>

<template>
  <div class="products">
    <div class="page-header">
      <h1 class="page-title">产品中心</h1>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        添加产品
      </el-button>
    </div>
    
    <!-- 搜索和筛选 -->
    <el-card class="search-card">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-input
            v-model="searchText"
            placeholder="搜索产品名称或描述"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-col>
        <el-col :span="4">
          <el-select v-model="selectedCategory" placeholder="选择分类" clearable>
            <el-option
              v-for="category in categories"
              :key="category"
              :label="category"
              :value="category"
            />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="selectedStatus" placeholder="选择状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="inactive" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>
    </el-card>
    
    <!-- 产品列表 -->
    <el-card class="products-card">
      <template #header>
        <div class="card-header">
          <span>产品列表 ({{ filteredProducts.length }})</span>
        </div>
      </template>
      
      <el-table :data="filteredProducts" v-loading="loading" stripe>
        <el-table-column label="产品图片" width="100">
          <template #default="{ row }">
            <el-image
              :src="row.images?.[0] || 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=xiaomi%20product%20placeholder&image_size=square'"
              :alt="row.name"
              style="width: 60px; height: 60px; border-radius: 8px;"
              fit="cover"
            >
              <template #error>
                <div class="image-placeholder">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
          </template>
        </el-table-column>
        
        <el-table-column prop="name" label="产品名称" min-width="150" />
        
        <el-table-column prop="category" label="分类" width="120" />
        
        <el-table-column prop="price" label="价格" width="100" align="right">
          <template #default="{ row }">
            <span class="price">¥{{ row.price.toLocaleString() }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="stock" label="库存" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.stock > 20 ? 'success' : row.stock > 0 ? 'warning' : 'danger'" size="small">
              {{ row.stock }}
            </el-tag>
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
        
        <el-table-column prop="createdAt" label="创建时间" width="120" />
        
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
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
    
    <!-- 添加/编辑产品对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="productForm" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品名称" required>
              <el-input v-model="productForm.name" placeholder="请输入产品名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品分类" required>
              <el-select v-model="productForm.category" placeholder="选择分类">
                <el-option
                  v-for="category in categories"
                  :key="category"
                  :label="category"
                  :value="category"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="价格">
              <el-input-number v-model="productForm.price" :min="0" :step="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存">
              <el-input-number v-model="productForm.stock" :min="0" :step="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="产品图片">
          <el-input v-model="productForm.image" placeholder="请输入图片URL" />
        </el-form-item>
        
        <el-form-item label="产品描述">
          <el-input
            v-model="productForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入产品描述"
          />
        </el-form-item>
        
        <el-form-item label="状态">
          <el-radio-group v-model="productForm.status">
            <el-radio value="active">启用</el-radio>
            <el-radio value="inactive">禁用</el-radio>
          </el-radio-group>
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
.products {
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

.products-card {
  border: none;
  border-radius: var(--mi-radius-large);
  box-shadow: var(--mi-shadow-light);
  background: var(--mi-bg-card);
  transition: all 0.3s ease;
}

.products-card:hover {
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

.image-placeholder {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--mi-bg-secondary) 0%, var(--mi-bg-tertiary) 100%);
  border-radius: var(--mi-radius-medium);
  color: var(--mi-text-tertiary);
  transition: all 0.3s ease;
}

.image-placeholder:hover {
  background: linear-gradient(135deg, var(--mi-primary-light) 0%, var(--mi-primary) 100%);
  color: white;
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
}

:deep(.el-tag--success) {
  background: var(--mi-success-light);
  color: var(--mi-success-dark);
}

:deep(.el-tag--warning) {
  background: var(--mi-warning-light);
  color: var(--mi-warning-dark);
}

:deep(.el-tag--danger) {
  background: var(--mi-danger-light);
  color: var(--mi-danger-dark);
}

:deep(.el-switch) {
  --el-switch-on-color: var(--mi-primary);
  --el-switch-off-color: var(--mi-text-tertiary);
}

:deep(.el-image) {
  border-radius: var(--mi-radius-medium);
  overflow: hidden;
  transition: all 0.3s ease;
}

:deep(.el-image:hover) {
  transform: scale(1.05);
  box-shadow: var(--mi-shadow-medium);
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

:deep(.el-radio) {
  color: var(--mi-text-primary);
  font-weight: 500;
}

:deep(.el-radio__input.is-checked .el-radio__inner) {
  background-color: var(--mi-primary);
  border-color: var(--mi-primary);
}

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-input-number .el-input__wrapper) {
  border-radius: var(--mi-radius-medium);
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
}

/* 加载状态优化 */
:deep(.el-loading-mask) {
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(4px);
  border-radius: var(--mi-radius-large);
}

/* 暗色模式适配 */
@media (prefers-color-scheme: dark) {
  .products {
    background: var(--mi-bg-primary);
  }
}
</style>