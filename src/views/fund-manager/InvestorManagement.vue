<template>
  <div class="investor-management-page">
    <van-nav-bar title="投资者管理" />
    
    <!-- 搜索和筛选 -->
    <div class="search-section">
      <van-search
        v-model="searchKeyword"
        placeholder="搜索投资者姓名"
        @search="handleSearch"
      />
    </div>

    <!-- 统计概览 -->
    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-value">{{ stats.totalInvestors }}</div>
          <div class="stat-label">总投资者</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.newInvestors }}</div>
          <div class="stat-label">本月新增</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.activeInvestors }}%</div>
          <div class="stat-label">活跃度</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.avgInvestment }}万</div>
          <div class="stat-label">平均投资额</div>
        </div>
      </div>
    </div>

    <!-- 筛选选项 -->
    <div class="filter-section">
      <van-dropdown-menu>
        <van-dropdown-item 
          v-model="filterStatus" 
          :options="statusOptions"
          @change="handleFilter"
        />
        <van-dropdown-item 
          v-model="filterFund" 
          :options="fundOptions"
          @change="handleFilter"
        />
        <van-dropdown-item 
          v-model="sortBy" 
          :options="sortOptions"
          @change="handleSort"
        />
      </van-dropdown-menu>
    </div>

    <!-- 投资者列表 -->
    <div class="investor-list">
      <van-pull-refresh 
        v-model="refreshing" 
        @refresh="onRefresh"
      >
        <van-list
          v-model:loading="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
        >
          <div 
            v-for="investor in displayInvestors"
            :key="investor.id"
            class="investor-card"
            @click="goToInvestorDetail(investor.id)"
          >
            <div class="investor-header">
              <div class="investor-info">
                <h3 class="investor-name">{{ investor.name }}</h3>
                <span class="investor-id">ID: {{ investor.id }}</span>
              </div>
              <van-tag 
                :type="getStatusType(investor.status)"
                size="small"
              >
                {{ getStatusText(investor.status) }}
              </van-tag>
            </div>

            <div class="investor-details">
              <div class="detail-row">
                <span class="label">投资基金</span>
                <span class="value">{{ investor.funds.join(', ') }}</span>
              </div>
              <div class="detail-row">
                <span class="label">总投资额</span>
                <span class="value">{{ formatNumber(investor.totalInvestment) }}万元</span>
              </div>
              <div class="detail-row">
                <span class="label">累计收益</span>
                <span 
                  :class="[
                    'value', 
                    investor.totalReturn >= 0 ? 'positive' : 'negative'
                  ]"
                >
                  {{ investor.totalReturn >= 0 ? '+' : '' }}{{ formatNumber(investor.totalReturn) }}万元
                </span>
              </div>
              <div class="detail-row">
                <span class="label">注册时间</span>
                <span class="value">{{ investor.registrationDate }}</span>
              </div>
            </div>

            <div class="investor-actions">
              <van-button 
                size="small" 
                type="primary"
                @click.stop="handleContact(investor)"
              >
                联系
              </van-button>
              <van-button 
                size="small" 
                @click.stop="handleViewHistory(investor.id)"
              >
                历史
              </van-button>
              <van-button 
                size="small" 
                :type="investor.status === 'active' ? 'warning' : 'primary'"
                @click.stop="handleToggleStatus(investor)"
              >
                {{ investor.status === 'active' ? '冻结' : '激活' }}
              </van-button>
            </div>
          </div>
        </van-list>
      </van-pull-refresh>
    </div>

    <!-- 悬浮操作按钮 -->
    <van-floating-bubble
      v-model:offset="floatingOffset"
      icon="plus"
      @click="handleAddInvestor"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showSuccessToast, showConfirmDialog, showToast } from 'vant'

const router = useRouter()

// 响应式数据
const searchKeyword = ref('')
const refreshing = ref(false)
const loading = ref(false)
const finished = ref(false)
const floatingOffset = reactive({ x: 0, y: 0 })

// 筛选条件
const filterStatus = ref('all')
const filterFund = ref('all')
const sortBy = ref('registrationDate')

// 统计数据
const stats = ref({
  totalInvestors: 342,
  newInvestors: 28,
  activeInvestors: 95,
  avgInvestment: 45.6
})

// 筛选选项
const statusOptions = [
  { text: '全部状态', value: 'all' },
  { text: '活跃', value: 'active' },
  { text: '冻结', value: 'frozen' },
  { text: '待审核', value: 'pending' }
]

const fundOptions = [
  { text: '全部基金', value: 'all' },
  { text: '科技创新成长基金', value: 'tech-growth' },
  { text: '绿色能源投资基金', value: 'green-energy' },
  { text: '新兴市场债券基金', value: 'emerging-bond' },
  { text: '稳健收益配置基金', value: 'stable-config' }
]

const sortOptions = [
  { text: '注册时间', value: 'registrationDate' },
  { text: '投资额', value: 'totalInvestment' },
  { text: '收益', value: 'totalReturn' },
  { text: '姓名', value: 'name' }
]

// 模拟投资者数据
const allInvestors = ref([
  {
    id: 'INV001',
    name: '张伟',
    status: 'active',
    funds: ['科技创新成长基金', '绿色能源投资基金'],
    totalInvestment: 150.5,
    totalReturn: 18.6,
    registrationDate: '2024-01-15',
    phone: '138****5678',
    email: 'zhang.wei@email.com'
  },
  {
    id: 'INV002',
    name: '李娜',
    status: 'active',
    funds: ['新兴市场债券基金'],
    totalInvestment: 80.0,
    totalReturn: 4.8,
    registrationDate: '2024-02-20',
    phone: '139****1234',
    email: 'li.na@email.com'
  },
  {
    id: 'INV003',
    name: '王强',
    status: 'frozen',
    funds: ['稳健收益配置基金'],
    totalInvestment: 50.0,
    totalReturn: -2.1,
    registrationDate: '2024-03-10',
    phone: '136****9876',
    email: 'wang.qiang@email.com'
  },
  {
    id: 'INV004',
    name: '赵敏',
    status: 'active',
    funds: ['科技创新成长基金', '绿色能源投资基金', '新兴市场债券基金'],
    totalInvestment: 200.0,
    totalReturn: 25.8,
    registrationDate: '2024-04-05',
    phone: '137****5432',
    email: 'zhao.min@email.com'
  },
  {
    id: 'INV005',
    name: '孙磊',
    status: 'pending',
    funds: ['科技创新成长基金'],
    totalInvestment: 30.0,
    totalReturn: 0,
    registrationDate: '2024-09-10',
    phone: '135****2468',
    email: 'sun.lei@email.com'
  }
])

// 计算过滤后的投资者列表
const displayInvestors = computed(() => {
  let filtered = allInvestors.value

  // 搜索过滤
  if (searchKeyword.value) {
    filtered = filtered.filter(investor => 
      investor.name.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
      investor.id.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  // 状态过滤
  if (filterStatus.value !== 'all') {
    filtered = filtered.filter(investor => investor.status === filterStatus.value)
  }

  // 基金过滤
  if (filterFund.value !== 'all') {
    const fundName = fundOptions.find(f => f.value === filterFund.value)?.text
    if (fundName) {
      filtered = filtered.filter(investor => 
        investor.funds.some(fund => fund.includes(fundName.replace('基金', '')))
      )
    }
  }

  // 排序
  filtered.sort((a, b) => {
    const key = sortBy.value
    if (key === 'registrationDate') {
      return new Date(b.registrationDate) - new Date(a.registrationDate)
    } else if (key === 'name') {
      return a.name.localeCompare(b.name)
    }
    return b[key] - a[key]
  })

  return filtered
})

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
    frozen: 'danger',
    pending: 'warning'
  }
  return types[status] || 'default'
}

const getStatusText = (status) => {
  const texts = {
    active: '活跃',
    frozen: '冻结',
    pending: '待审核'
  }
  return texts[status] || status
}

// 事件处理
const handleSearch = () => {
  // 搜索逻辑已在computed中处理
}

const handleFilter = () => {
  // 筛选逻辑已在computed中处理
}

const handleSort = () => {
  // 排序逻辑已在computed中处理
}

const onRefresh = () => {
  setTimeout(() => {
    refreshing.value = false
    showSuccessToast('刷新成功')
  }, 1000)
}

const onLoad = () => {
  setTimeout(() => {
    loading.value = false
    finished.value = true
  }, 1000)
}

const goToInvestorDetail = (investorId) => {
  showToast(`查看投资者 ${investorId} 详情`)
}

const handleContact = (investor) => {
  showToast(`联系 ${investor.name}: ${investor.phone}`)
}

const handleViewHistory = (investorId) => {
  showToast(`查看投资者 ${investorId} 交易历史`)
}

const handleToggleStatus = async (investor) => {
  try {
    const action = investor.status === 'active' ? '冻结' : '激活'
    await showConfirmDialog({
      title: `确认${action}`,
      message: `确定要${action}投资者"${investor.name}"吗？`
    })
    
    investor.status = investor.status === 'active' ? 'frozen' : 'active'
    showSuccessToast(`${action}成功`)
  } catch {
    // 用户取消
  }
}

const handleAddInvestor = () => {
  showToast('添加投资者功能开发中')
}

onMounted(() => {
  loading.value = false
  finished.value = true
})
</script>

<style scoped>
.investor-management-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.search-section {
  padding: 12px 16px;
  background: white;
}

.stats-section {
  background: white;
  margin-bottom: 12px;
  padding: 16px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.filter-section {
  background: white;
  border-bottom: 1px solid #f0f0f0;
}

.investor-list {
  padding: 16px;
}

.investor-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s;
}

.investor-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.investor-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.investor-info {
  flex: 1;
}

.investor-name {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.investor-id {
  font-size: 12px;
  color: #999;
}

.investor-details {
  margin-bottom: 16px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-row .label {
  font-size: 14px;
  color: #666;
}

.detail-row .value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.detail-row .value.positive {
  color: #52c41a;
}

.detail-row .value.negative {
  color: #f5222d;
}

.investor-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  border-top: 1px solid #f0f0f0;
  padding-top: 16px;
}
</style>