<template>
  <div class="fund-manager-dashboard">
    <van-nav-bar 
      title="基金管理" 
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
            <van-tag type="primary">基金管理人</van-tag>
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 数据概览 -->
    <div class="overview-section">
      <h3 class="section-title">数据概览</h3>
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-value">{{ stats.totalFunds }}</div>
          <div class="stat-label">管理基金</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.totalAssets }}</div>
          <div class="stat-label">总资产(万元)</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.totalInvestors }}</div>
          <div class="stat-label">投资者数量</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.avgReturn }}</div>
          <div class="stat-label">平均收益率</div>
        </div>
      </div>
    </div>

    <!-- 基金列表 -->
    <div class="funds-section">
      <div class="section-header">
        <h3 class="section-title">我的基金</h3>
        <van-button 
          type="primary" 
          size="small"
          @click="$router.push('/fund-manager/create-fund')"
        >
          创建基金
        </van-button>
      </div>
      
      <van-cell-group>
        <van-cell
          v-for="fund in funds"
          :key="fund.id"
          :title="fund.name"
          :label="`资产规模: ${fund.assets}万元 | 投资者: ${fund.investors}人`"
          :value="`${fund.return > 0 ? '+' : ''}${fund.return}%`"
          :value-class="fund.return > 0 ? 'text-success' : 'text-error'"
          is-link
          @click="goToFundDetail(fund.id)"
        >
          <template #icon>
            <van-tag 
              :type="fund.status === 'active' ? 'primary' : 'default'"
              size="small"
            >
              {{ fund.status === 'active' ? '运行中' : '已暂停' }}
            </van-tag>
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 快速操作 -->
    <div class="actions-section">
      <h3 class="section-title">快速操作</h3>
      <div class="action-grid">
        <div class="action-item" @click="$router.push('/fund-manager/create-fund')">
          <van-icon name="add-o" size="24" />
          <span>创建基金</span>
        </div>
        <div class="action-item" @click="$router.push('/fund-manager/investors')">
          <van-icon name="contact" size="24" />
          <span>投资者管理</span>
        </div>
        <div class="action-item" @click="handleReports">
          <van-icon name="bar-chart-o" size="24" />
          <span>生成报告</span>
        </div>
        <div class="action-item" @click="handleCompliance">
          <van-icon name="shield-o" size="24" />
          <span>合规检查</span>
        </div>
      </div>
    </div>

    <!-- 最新动态 -->
    <div class="news-section">
      <h3 class="section-title">最新动态</h3>
      <van-cell-group>
        <van-cell
          v-for="news in newsItems"
          :key="news.id"
          :title="news.title"
          :label="news.time"
          :value="news.type"
          is-link
        />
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

// 模拟数据
const stats = ref({
  totalFunds: 5,
  totalAssets: 15680,
  totalInvestors: 342,
  avgReturn: '8.5%'
})

const funds = ref([
  {
    id: 1,
    name: '科技创新成长基金',
    assets: 5680,
    investors: 128,
    return: 12.5,
    status: 'active'
  },
  {
    id: 2,
    name: '绿色能源投资基金',
    assets: 4320,
    investors: 89,
    return: 9.8,
    status: 'active'
  },
  {
    id: 3,
    name: '新兴市场债券基金',
    assets: 3680,
    investors: 76,
    return: 6.2,
    status: 'active'
  },
  {
    id: 4,
    name: '稳健收益配置基金',
    assets: 2000,
    investors: 49,
    return: -2.1,
    status: 'paused'
  }
])

const newsItems = ref([
  {
    id: 1,
    title: '科技创新成长基金净值更新',
    time: '2小时前',
    type: '净值公告'
  },
  {
    id: 2,
    title: '新投资者李先生完成认购',
    time: '5小时前',
    type: '申购确认'
  },
  {
    id: 3,
    title: '绿色能源基金季度报告已生成',
    time: '1天前',
    type: '报告提醒'
  }
])

const goToFundDetail = (fundId) => {
  router.push(`/fund-manager/funds/${fundId}`)
}

const handleSettings = () => {
  showToast('设置功能开发中')
}

const handleReports = () => {
  showToast('报告生成功能开发中')
}

const handleCompliance = () => {
  showToast('合规检查功能开发中')
}
</script>

<style scoped>
.fund-manager-dashboard {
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
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.funds-section {
  margin: 24px 0;
}

.funds-section .van-cell-group {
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
  color: #1890ff;
}

.action-item span {
  display: block;
  font-size: 12px;
  color: #333;
}

.news-section {
  margin: 24px 0;
}

.news-section .van-cell-group {
  margin: 0 16px;
}

.text-success {
  color: #52c41a;
}

.text-error {
  color: #f5222d;
}
</style>