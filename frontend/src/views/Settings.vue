<script setup lang="ts">
import { ref } from 'vue'

// 设置表单数据
const settingsForm = ref({
  siteName: '米家智能化服务平台',
  siteDescription: '专业的智能家居服务管理系统',
  contactEmail: 'service@mijia.com',
  contactPhone: '400-100-5678',
  enableNotifications: true,
  enableEmailAlerts: true,
  autoBackup: true,
  backupFrequency: 'daily'
})

const handleSave = () => {
  console.log('保存设置:', settingsForm.value)
  // TODO: 实现保存逻辑
}

const handleReset = () => {
  // TODO: 重置为默认设置
  console.log('重置设置')
}
</script>

<template>
  <div class="settings">
    <h1 class="page-title">系统设置</h1>
    
    <el-card>
      <template #header>
        <span>基本设置</span>
      </template>
      
      <el-form :model="settingsForm" label-width="120px" style="max-width: 600px">
        <el-form-item label="网站名称">
          <el-input v-model="settingsForm.siteName" />
        </el-form-item>
        
        <el-form-item label="网站描述">
          <el-input v-model="settingsForm.siteDescription" type="textarea" :rows="3" />
        </el-form-item>
        
        <el-form-item label="联系邮箱">
          <el-input v-model="settingsForm.contactEmail" />
        </el-form-item>
        
        <el-form-item label="联系电话">
          <el-input v-model="settingsForm.contactPhone" />
        </el-form-item>
        
        <el-divider />
        
        <el-form-item label="通知设置">
          <el-switch v-model="settingsForm.enableNotifications" />
          <span style="margin-left: 10px; color: #606266;">启用系统通知</span>
        </el-form-item>
        
        <el-form-item label="邮件提醒">
          <el-switch v-model="settingsForm.enableEmailAlerts" />
          <span style="margin-left: 10px; color: #606266;">启用邮件提醒</span>
        </el-form-item>
        
        <el-form-item label="自动备份">
          <el-switch v-model="settingsForm.autoBackup" />
          <span style="margin-left: 10px; color: #606266;">启用自动备份</span>
        </el-form-item>
        
        <el-form-item label="备份频率" v-if="settingsForm.autoBackup">
          <el-select v-model="settingsForm.backupFrequency">
            <el-option label="每日" value="daily" />
            <el-option label="每周" value="weekly" />
            <el-option label="每月" value="monthly" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存设置</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.settings {
  padding: 0;
}

.page-title {
  margin: 0 0 20px 0;
  color: #303133;
  font-size: 24px;
  font-weight: 500;
}
</style>