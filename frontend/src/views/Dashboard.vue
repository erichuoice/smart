<script setup lang="ts">
import { ref, onMounted } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import {
  CanvasRenderer
} from 'echarts/renderers'
import {
  LineChart,
  BarChart,
  PieChart
} from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'

// 注册必要的组件
use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

// 模拟数据
const stats = ref([
  { title: '总客户数', value: 1234, icon: 'User', color: '#FF6900', trend: '+12%' },
  { title: '本月订单', value: 89, icon: 'Document', color: '#67C23A', trend: '+8%' },
  { title: '销售额', value: '¥156,789', icon: 'Money', color: '#E6A23C', trend: '+15%' },
  { title: '库存预警', value: 12, icon: 'Warning', color: '#F56C6C', trend: '-3%' },
])

const recentOrders = ref([
  { id: 'ORD001', customer: '张三', product: '米家智能门锁', amount: 1299, status: '已发货', time: '2024-01-15 10:30' },
  { id: 'ORD002', customer: '李四', product: '米家扫地机器人', amount: 1999, status: '处理中', time: '2024-01-15 09:15' },
  { id: 'ORD003', customer: '王五', product: '米家智能摄像头', amount: 299, status: '已完成', time: '2024-01-14 16:45' },
  { id: 'ORD004', customer: '赵六', product: '米家空气净化器', amount: 899, status: '已发货', time: '2024-01-14 14:20' },
  { id: 'ORD005', customer: '孙七', product: '米家台灯', amount: 199, status: '已完成', time: '2024-01-14 11:30' },
])

// 销售趋势图表配置
const salesChartOption = ref({
  title: {
    text: '近6个月销售趋势',
    left: 'center',
    textStyle: {
      color: '#303133',
      fontSize: 16,
      fontWeight: 'normal'
    }
  },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#FF6900',
    borderWidth: 1,
    textStyle: {
      color: '#fff'
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: ['8月', '9月', '10月', '11月', '12月', '1月'],
    axisLine: {
      lineStyle: {
        color: '#E4E7ED'
      }
    },
    axisLabel: {
      color: '#606266'
    }
  },
  yAxis: {
    type: 'value',
    axisLine: {
      lineStyle: {
        color: '#E4E7ED'
      }
    },
    axisLabel: {
      color: '#606266'
    },
    splitLine: {
      lineStyle: {
        color: '#F2F6FC'
      }
    }
  },
  series: [{
    name: '销售额(万元)',
    data: [120, 200, 150, 180, 170, 210],
    type: 'line',
    smooth: true,
    lineStyle: {
      color: '#FF6900',
      width: 3
    },
    itemStyle: {
      color: '#FF6900'
    },
    areaStyle: {
      color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [{
          offset: 0, color: 'rgba(255, 105, 0, 0.3)'
        }, {
          offset: 1, color: 'rgba(255, 105, 0, 0.05)'
        }]
      }
    }
  }]
})

// 产品销量分布图表配置
const productChartOption = ref({
  title: {
    text: '热门产品销量',
    left: 'center',
    textStyle: {
      color: '#303133',
      fontSize: 16,
      fontWeight: 'normal'
    }
  },
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#FF6900',
    borderWidth: 1,
    textStyle: {
      color: '#fff'
    }
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    textStyle: {
      color: '#606266'
    }
  },
  series: [
    {
      name: '销量',
      type: 'pie',
      radius: '50%',
      data: [
        { value: 1048, name: '智能门锁' },
        { value: 735, name: '扫地机器人' },
        { value: 580, name: '智能摄像头' },
        { value: 484, name: '空气净化器' },
        { value: 300, name: '智能台灯' }
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      itemStyle: {
        borderRadius: 8,
        borderColor: '#fff',
        borderWidth: 2
      }
    }
  ]
})

onMounted(() => {
  // 初始化数据
  console.log('Dashboard mounted')
})
</script>

<template>
  <div class="dashboard">
    <h1 class="page-title">数据概览</h1>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6" v-for="stat in stats" :key="stat.title">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: stat.color }">
              <el-icon size="24"><component :is="stat.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-title">{{ stat.title }}</div>
              <div class="stat-trend" :class="{ 'trend-up': !stat.trend.includes('-'), 'trend-down': stat.trend.includes('-') }">
                <el-icon size="12">
                  <ArrowUp v-if="!stat.trend.includes('-')" />
                  <ArrowDown v-else />
                </el-icon>
                {{ stat.trend }}
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 图表区域 -->
    <el-row :gutter="20" class="content-row">
      <!-- 销售趋势图 -->
      <el-col :span="16">
        <el-card class="chart-card">
          <div class="chart-container">
            <v-chart :option="salesChartOption" style="height: 350px;" />
          </div>
        </el-card>
      </el-col>
      
      <!-- 产品销量分布 -->
      <el-col :span="8">
        <el-card class="chart-card">
          <div class="chart-container">
            <v-chart :option="productChartOption" style="height: 350px;" />
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 最近订单表格 -->
    <el-row class="table-row">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>最近订单</span>
              <el-button type="primary" size="small" plain>查看全部</el-button>
            </div>
          </template>
          <el-table :data="recentOrders" style="width: 100%" stripe>
            <el-table-column prop="id" label="订单号" width="120" />
            <el-table-column prop="customer" label="客户" width="100" />
            <el-table-column prop="product" label="产品" min-width="200" />
            <el-table-column prop="amount" label="金额" width="100" align="right">
              <template #default="{ row }">
                <span class="amount">¥{{ row.amount.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="time" label="下单时间" width="150" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag
                  :type="row.status === '已完成' ? 'success' : row.status === '处理中' ? 'warning' : 'info'"
                  size="small"
                >
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button type="primary" size="small" text>查看详情</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.dashboard {
  padding: 0;
}

.page-title {
  margin: 0 0 20px 0;
  color: #303133;
  font-size: 24px;
  font-weight: 500;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  border: none;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 16px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 2px;
}

.trend-up {
  color: #67C23A;
}

.trend-down {
  color: #F56C6C;
}

.content-row {
  margin-top: 20px;
}

.table-row {
  margin-top: 20px;
}

.chart-card {
  border: none;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.chart-container {
  padding: 10px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.amount {
  font-weight: 600;
  color: #303133;
}
</style>