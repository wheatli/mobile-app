<template>
  <div class="fund-detail-page">
    <van-nav-bar 
      :title="fund?.name || '基金详情'" 
      left-text="返回"
      left-arrow
      @click-left="$router.back()"
    />

    <div v-if="fund" class="detail-container">
      <!-- 基金概览 -->
      <div class="overview-section">
        <van-cell-group>
          <van-cell>
            <template #title>
              <div class="fund-title">
                <h2>{{ fund.name }}</h2>
                <van-tag :type="getStatusType(fund.status)">
                  {{ getStatusText(fund.status) }}
                </van-tag>
              </div>
            </template>
          </van-cell>
        </van-cell-group>
        
        <div class="metrics-grid">
          <div class="metric-item">
            <div class="metric-value">{{ fund.nav }}</div>
            <div class="metric-label">净值</div>
          </div>
          <div class="metric-item">
            <div class="metric-value" :class="fund.return >= 0 ? 'positive' : 'negative'">
              {{ fund.return >= 0 ? '+' : '' }}{{ fund.return }}%
            </div>
            <div class="metric-label">年化收益</div>
          </div>
          <div class="metric-item">
            <div class="metric-value">{{ formatNumber(fund.assets) }}万</div>
            <div class="metric-label">资产规模</div>
          </div>
          <div class="metric-item">
            <div class="metric-value">{{ fund.investors }}</div>
            <div class="metric-label">投资者</div>
          </div>
        </div>
      </div>

      <!-- 导航选项卡 -->
      <van-tabs v-model:active="activeTab" sticky>
        <van-tab title="基本信息">
          <div class="tab-content">
            <van-cell-group>
              <van-cell title="基金类型" :value="getTypeText(fund.type)" />
              <van-cell title="计价货币" :value="fund.currency" />
              <van-cell title="管理费率" :value="`${fund.managementFee}%`" />
              <van-cell title="业绩报酬" :value="`${fund.performanceFee}%`" />
              <van-cell title="最小投资额" :value="`${fund.minInvestment} ${fund.currency}`" />
              <van-cell title="锁定期" :value="`${fund.lockPeriod}天`" />
              <van-cell title="风险等级" :value="fund.riskLevel" />
              <van-cell title="托管银行" :value="fund.custodian" />
              <van-cell title="创建时间" :value="fund.createTime" />
            </van-cell-group>
            
            <div class="description-section">
              <h3>投资策略</h3>
              <p>{{ fund.description }}</p>
            </div>
          </div>
        </van-tab>

        <van-tab title="净值走势">
          <div class="tab-content">
            <div class="chart-container">
              <!-- 这里可以集成图表库如ECharts -->
              <div class="chart-placeholder">
                <van-icon name="bar-chart-o" size="48" />
                <p>净值走势图</p>
                <small>开发中...</small>
              </div>
            </div>
            
            <van-cell-group>
              <van-cell title="当前净值" :value="fund.nav" />
              <van-cell title="累计净值" :value="fund.accumulatedNav || '1.245'" />
              <van-cell title="最新更新" :value="fund.navUpdateTime || '2024-09-15 15:00'" />
            </van-cell-group>
          </div>
        </van-tab>

        <van-tab title="投资者">
          <div class="tab-content">
            <div class="investor-summary">
              <div class="summary-item">
                <div class="summary-value">{{ fund.investors }}</div>
                <div class="summary-label">总投资者</div>
              </div>
              <div class="summary-item">
                <div class="summary-value">{{ fund.newInvestors || 8 }}</div>
                <div class="summary-label">本月新增</div>
              </div>
              <div class="summary-item">
                <div class="summary-value">{{ fund.activeInvestors || 95 }}%</div>
                <div class="summary-label">活跃度</div>
              </div>
            </div>

            <van-cell-group>
              <van-cell 
                v-for="investor in investors"
                :key="investor.id"
                :title="investor.name"
                :label="`投资额: ${investor.amount}万 | 持有期: ${investor.holdingDays}天`"
                :value="investor.status"
                is-link
                @click="viewInvestorDetail(investor.id)"
              />
            </van-cell-group>
          </div>
        </van-tab>

        <van-tab title="交易记录">
          <div class="tab-content">
            <van-list>
              <van-cell
                v-for="transaction in transactions"
                :key="transaction.id"
                :title="transaction.type"
                :label="`${transaction.investor} | ${transaction.time}`"
                :value="`${transaction.amount}万`"
                :value-class="transaction.type === '申购' ? 'text-success' : 'text-warning'"
              />
            </van-list>
          </div>
        </van-tab>
      </van-tabs>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <van-button 
          type="primary" 
          size="large"
          @click="handleEdit"
        >
          编辑基金
        </van-button>
        <van-button 
          :type="fund.status === 'active' ? 'warning' : 'primary'"
          size="large"
          @click="handleToggleStatus"
        >
          {{ fund.status === 'active' ? '暂停基金' : '启动基金' }}
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showSuccessToast, showConfirmDialog } from 'vant'

const route = useRoute()
const router = useRouter()

const activeTab = ref(0)
const fund = ref(null)

// 模拟投资者数据
const investors = ref([
  {
    id: 1,
    name: '张先生',
    amount: 50.5,
    holdingDays: 125,
    status: '持有中'
  },
  {
    id: 2,
    name: '李女士',
    amount: 100.0,
    holdingDays: 89,
    status: '持有中'
  },
  {
    id: 3,
    name: '王先生',
    amount: 25.8,
    holdingDays: 45,
    status: '申请赎回'
  }
])

// 模拟交易记录
const transactions = ref([
  {
    id: 1,
    type: '申购',
    investor: '赵先生',
    amount: 30.0,
    time: '2024-09-15 10:30'
  },
  {
    id: 2,
    type: '赎回',
    investor: '钱女士',
    amount: 15.5,
    time: '2024-09-14 14:20'
  },
  {
    id: 3,
    type: '申购',
    investor: '孙先生',
    amount: 80.0,
    time: '2024-09-13 09:15'
  }
])

// 工具函数
const formatNumber = (num) => {
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(num)
}

const getStatusType = (status) => {
  const types = {
    active: 'primary',
    paused: 'warning',
    ended: 'default'
  }
  return types[status] || 'default'
}

const getStatusText = (status) => {
  const texts = {
    active: '运行中',
    paused: '已暂停',
    ended: '已结束'
  }
  return texts[status] || status
}

const getTypeText = (type) => {
  const types = {
    equity: '股票型基金',
    bond: '债券型基金',
    hybrid: '混合型基金',
    'money-market': '货币市场基金'
  }
  return types[type] || type
}

// 事件处理
const handleEdit = () => {
  router.push(`/fund-manager/funds/${fund.value.id}/edit`)
}

const handleToggleStatus = async () => {
  try {
    const action = fund.value.status === 'active' ? '暂停' : '启动'
    await showConfirmDialog({
      title: `确认${action}`,
      message: `确定要${action}基金"${fund.value.name}"吗？`
    })
    
    fund.value.status = fund.value.status === 'active' ? 'paused' : 'active'
    showSuccessToast(`${action}成功`)
  } catch {
    // 用户取消
  }
}

const viewInvestorDetail = (investorId) => {
  showSuccessToast(`查看投资者${investorId}详情`)
}

// 初始化数据
onMounted(() => {
  const fundId = parseInt(route.params.id)
  
  // 模拟获取基金详情
  const mockFunds = [
    {
      id: 1,
      name: '科技创新成长基金',
      type: 'equity',
      currency: 'USDC',
      status: 'active',
      assets: 5680.5,
      investors: 128,
      return: 12.5,
      nav: 1.125,
      accumulatedNav: 1.245,
      navUpdateTime: '2024-09-15 15:00',
      managementFee: 1.5,
      performanceFee: 20,
      minInvestment: 1000,
      lockPeriod: 90,
      riskLevel: 'R4',
      custodian: '中国银行',
      createTime: '2024-01-15',
      description: '本基金主要投资于科技创新领域的优质企业，包括但不限于人工智能、新能源、生物医药等行业。通过深度研究和价值投资理念，力争为投资者创造长期稳健的投资回报。',
      newInvestors: 8,
      activeInvestors: 95
    }
  ]
  
  fund.value = mockFunds.find(f => f.id === fundId) || mockFunds[0]
})
</script>

<style scoped>
.fund-detail-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.detail-container {
  padding-bottom: 80px;
}

.overview-section {
  background: white;
  margin-bottom: 12px;
}

.fund-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.fund-title h2 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: #f0f0f0;
  margin: 16px 0 0 0;
}

.metric-item {
  background: white;
  padding: 16px 8px;
  text-align: center;
}

.metric-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.metric-value.positive {
  color: #52c41a;
}

.metric-value.negative {
  color: #f5222d;
}

.metric-label {
  font-size: 12px;
  color: #666;
}

.tab-content {
  padding: 16px 0;
}

.description-section {
  margin: 24px 16px;
}

.description-section h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #333;
}

.description-section p {
  margin: 0;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.chart-container {
  margin: 16px;
  background: white;
  border-radius: 8px;
  padding: 32px;
}

.chart-placeholder {
  text-align: center;
  color: #999;
}

.chart-placeholder .van-icon {
  display: block;
  margin: 0 auto 16px;
}

.chart-placeholder p {
  margin: 0 0 8px 0;
  font-size: 16px;
}

.chart-placeholder small {
  font-size: 12px;
}

.investor-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  background: #f0f0f0;
  margin: 16px;
  border-radius: 8px;
  overflow: hidden;
}

.summary-item {
  background: white;
  padding: 20px;
  text-align: center;
}

.summary-value {
  font-size: 20px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 4px;
}

.summary-label {
  font-size: 12px;
  color: #666;
}

.action-buttons {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: white;
  border-top: 1px solid #f0f0f0;
  display: flex;
  gap: 12px;
}

.action-buttons .van-button {
  flex: 1;
}

.text-success {
  color: #52c41a;
}

.text-warning {
  color: #faad14;
}
</style>