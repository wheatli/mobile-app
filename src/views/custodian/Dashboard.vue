<template>
  <div class="custodian-dashboard">
    <van-nav-bar 
      title="托管管理" 
      right-text="设置"
      @click-right="handleSettings"
    />
    
    <!-- 欢迎信息 -->
    <div class="welcome-section">
      <van-cell-group>
        <van-cell>
          <template #title>
            <div class="welcome-title">
              <h3>欢迎回来，{{ user?.name }}</h3>
              <p>{{ user?.company }}</p>
            </div>
          </template>
          <template #value>
            <van-tag type="warning">托管方</van-tag>
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 托管概览 -->
    <div class="overview-section">
      <h3 class="section-title">托管概览</h3>
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-value">{{ stats.totalAssets }}</div>
          <div class="stat-label">托管资产(万元)</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.totalFunds }}</div>
          <div class="stat-label">托管基金数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.todayTransactions }}</div>
          <div class="stat-label">今日交易数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.riskAlerts }}</div>
          <div class="stat-label">风险预警</div>
        </div>
      </div>
    </div>

    <!-- 实时监控 -->
    <div class="monitoring-section">
      <div class="section-header">
        <h3 class="section-title">实时监控</h3>
        <van-button 
          type="primary" 
          size="small"
          @click="$router.push('/custodian/transactions')"
        >
          查看全部
        </van-button>
      </div>
      
      <div class="monitoring-cards">
        <div class="monitoring-card safe">
          <div class="card-header">
            <van-icon name="shield-o" />
            <span>系统安全</span>
          </div>
          <div class="card-status">正常</div>
          <div class="card-detail">所有系统运行正常</div>
        </div>
        
        <div class="monitoring-card warning">
          <div class="card-header">
            <van-icon name="warning-o" />
            <span>风险监控</span>
          </div>
          <div class="card-status">2个预警</div>
          <div class="card-detail">需要关注的异常交易</div>
        </div>
        
        <div class="monitoring-card info">
          <div class="card-header">
            <van-icon name="bar-chart-o" />
            <span>资金流动</span>
          </div>
          <div class="card-status">活跃</div>
          <div class="card-detail">今日流入 1,250万</div>
        </div>
      </div>
    </div>

    <!-- 待处理事项 -->
    <div class="pending-section">
      <h3 class="section-title">待处理事项</h3>
      <van-cell-group>
        <van-cell
          v-for="item in pendingItems"
          :key="item.id"
          :title="item.title"
          :label="item.description"
          :value="item.urgency"
          :value-class="getUrgencyClass(item.urgency)"
          is-link
          @click="handlePendingItem(item)"
        >
          <template #icon>
            <van-icon 
              :name="getItemIcon(item.type)" 
              :color="getItemColor(item.type)"
            />
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 托管基金列表 -->
    <div class="funds-section">
      <div class="section-header">
        <h3 class="section-title">托管基金</h3>
        <van-button 
          type="primary" 
          size="small"
          @click="$router.push('/custodian/custody')"
        >
          管理
        </van-button>
      </div>
      
      <van-cell-group>
        <van-cell
          v-for="fund in custodyFunds"
          :key="fund.id"
          :title="fund.name"
          :label="`托管资产: ${formatNumber(fund.assets)}万元 | 风险等级: ${fund.riskLevel}`"
          :value="getStatusText(fund.status)"
          :value-class="getStatusClass(fund.status)"
          is-link
          @click="goToFundDetail(fund.id)"
        />
      </van-cell-group>
    </div>

    <!-- 快速操作 -->
    <div class="actions-section">
      <h3 class="section-title">快速操作</h3>
      <div class="action-grid">
        <div class="action-item" @click="handleRiskScan">
          <van-icon name="scan" size="24" />
          <span>风险扫描</span>
        </div>
        <div class="action-item" @click="handleSettlement">
          <van-icon name="balance-list-o" size="24" />
          <span>资金清算</span>
        </div>
        <div class="action-item" @click="handleCompliance">
          <van-icon name="completed" size="24" />
          <span>合规检查</span>
        </div>
        <div class="action-item" @click="handleReport">
          <van-icon name="description" size="24" />
          <span>生成报告</span>
        </div>
      </div>
    </div>

    <!-- 系统状态 -->
    <div class="system-section">
      <h3 class="section-title">系统状态</h3>
      <van-cell-group>
        <van-cell
          v-for="system in systemStatus"
          :key="system.name"
          :title="system.name"
          :label="system.description"
          :value="system.status"
          :value-class="getSystemStatusClass(system.status)"
        >
          <template #icon>
            <van-icon 
              name="server-o" 
              :color="getSystemColor(system.status)"
            />
          </template>
        </van-cell>
      </van-cell-group>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { showToast } from 'vant'

const router = useRouter()
const authStore = useAuthStore()

const user = computed(() => authStore.user)

// 托管统计
const stats = ref({
  totalAssets: 25680.5,
  totalFunds: 12,
  todayTransactions: 156,
  riskAlerts: 2
})

// 待处理事项
const pendingItems = ref([
  {
    id: 1,
    type: 'approval',
    title: '基金赎回审批',
    description: '张先生申请赎回科技创新基金 50万元',
    urgency: '紧急'
  },
  {
    id: 2,
    type: 'risk',
    title: '异常交易预警',
    description: '检测到大额资金异常流入，需要人工审核',
    urgency: '高'
  },
  {
    id: 3,
    type: 'settlement',
    title: '资金清算确认',
    description: '今日交易清算结果需要确认',
    urgency: '中'
  },
  {
    id: 4,
    type: 'compliance',
    title: '合规报告提交',
    description: '月度合规报告需要提交监管部门',
    urgency: '低'
  }
])

// 托管基金
const custodyFunds = ref([
  {
    id: 1,
    name: '科技创新成长基金',
    assets: 5680.5,
    riskLevel: 'R4',
    status: 'normal'
  },
  {
    id: 2,
    name: '绿色能源投资基金',
    assets: 4320.8,
    riskLevel: 'R3',
    status: 'normal'
  },
  {
    id: 3,
    name: '新兴市场债券基金',
    assets: 3680.2,
    riskLevel: 'R2',
    status: 'warning'
  },
  {
    id: 4,
    name: '稳健收益配置基金',
    assets: 2000.0,
    riskLevel: 'R2',
    status: 'normal'
  }
])

// 系统状态
const systemStatus = ref([
  {
    name: '核心交易系统',
    description: 'CPU: 45% | 内存: 62% | 响应时间: 120ms',
    status: 'normal'
  },
  {
    name: '风控监控系统',
    description: 'CPU: 38% | 内存: 55% | 响应时间: 95ms',
    status: 'normal'
  },
  {
    name: '清算结算系统',
    description: 'CPU: 72% | 内存: 84% | 响应时间: 280ms',
    status: 'warning'
  },
  {
    name: '合规审计系统',
    description: 'CPU: 28% | 内存: 41% | 响应时间: 85ms',
    status: 'normal'
  }
])

// 工具函数
const formatNumber = (num) => {
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(num)
}

const getUrgencyClass = (urgency) => {
  const classes = {
    '紧急': 'text-error',
    '高': 'text-warning',
    '中': 'text-primary',
    '低': 'text-secondary'
  }
  return classes[urgency] || ''
}

const getItemIcon = (type) => {
  const icons = {
    approval: 'todo-list-o',
    risk: 'warning-o',
    settlement: 'balance-list-o',
    compliance: 'completed'
  }
  return icons[type] || 'info-o'
}

const getItemColor = (type) => {
  const colors = {
    approval: '#1890ff',
    risk: '#f5222d',
    settlement: '#faad14',
    compliance: '#52c41a'
  }
  return colors[type] || '#666'
}

const getStatusText = (status) => {
  const texts = {
    normal: '正常',
    warning: '预警',
    risk: '风险'
  }
  return texts[status] || status
}

const getStatusClass = (status) => {
  const classes = {
    normal: 'text-success',
    warning: 'text-warning',
    risk: 'text-error'
  }
  return classes[status] || ''
}

const getSystemStatusClass = (status) => {
  const classes = {
    normal: 'text-success',
    warning: 'text-warning',
    error: 'text-error'
  }
  return classes[status] || ''
}

const getSystemColor = (status) => {
  const colors = {
    normal: '#52c41a',
    warning: '#faad14',
    error: '#f5222d'
  }
  return colors[status] || '#666'
}

// 事件处理
const goToFundDetail = (fundId) => {
  router.push(`/custodian/custody/${fundId}`)
}

const handlePendingItem = (item) => {
  showToast(`处理事项: ${item.title}`)
}

const handleSettings = () => {
  showToast('设置功能开发中')
}

const handleRiskScan = () => {
  showToast('开始风险扫描...')
}

const handleSettlement = () => {
  router.push('/custodian/settlement')
}

const handleCompliance = () => {
  router.push('/custodian/compliance')
}

const handleReport = () => {
  showToast('生成报告功能开发中')
}
</script>

<style scoped>
.custodian-dashboard {
  background: #f8f9fa;
  min-height: 100vh;
}

.welcome-section {
  margin: 16px;
}

.welcome-title h3 {
  margin: 0 0 4px 0;
  font-size: 18px;
  color: #333;
}

.welcome-title p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.section-title {
  margin: 16px 16px 12px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 16px;
}

.section-header .section-title {
  margin: 0;
}

.overview-section {
  margin: 24px 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin: 0 16px;
}

.stat-item {
  background: white;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #faad14;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.monitoring-section {
  margin: 24px 0;
}

.monitoring-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin: 0 16px;
}

.monitoring-card {
  background: white;
  padding: 16px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  position: relative;
}

.monitoring-card.safe {
  border-left: 4px solid #52c41a;
}

.monitoring-card.warning {
  border-left: 4px solid #faad14;
}

.monitoring-card.info {
  border-left: 4px solid #1890ff;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 8px;
}

.card-header .van-icon {
  color: inherit;
}

.card-status {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.safe .card-status {
  color: #52c41a;
}

.warning .card-status {
  color: #faad14;
}

.info .card-status {
  color: #1890ff;
}

.card-detail {
  font-size: 12px;
  color: #666;
}

.pending-section,
.funds-section,
.system-section {
  margin: 24px 0;
}

.pending-section .van-cell-group,
.funds-section .van-cell-group,
.system-section .van-cell-group {
  margin: 0 16px;
}

.actions-section {
  margin: 24px 0;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin: 0 16px;
}

.action-item {
  background: white;
  padding: 16px 8px;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.action-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.action-item .van-icon {
  display: block;
  margin: 0 auto 8px;
  color: #faad14;
}

.action-item span {
  display: block;
  font-size: 12px;
  color: #333;
}

.text-success { color: #52c41a; }
.text-warning { color: #faad14; }
.text-error { color: #f5222d; }
.text-primary { color: #1890ff; }
.text-secondary { color: #666; }
</style>