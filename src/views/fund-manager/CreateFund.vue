<template>
  <div class="create-fund-page">
    <van-nav-bar 
      title="创建基金" 
      left-text="返回"
      left-arrow
      @click-left="$router.back()"
    />

    <div class="form-container">
      <van-form @submit="handleSubmit" ref="formRef">
        <!-- 基本信息 -->
        <div class="form-section">
          <h3 class="section-title">基本信息</h3>
          <van-cell-group inset>
            <van-field
              v-model="form.name"
              name="name"
              label="基金名称"
              placeholder="请输入基金名称"
              :rules="[{ required: true, message: '请输入基金名称' }]"
            />
            <van-field
              v-model="form.type"
              name="type"
              label="基金类型"
              placeholder="请选择基金类型"
              readonly
              is-link
              @click="showTypePicker = true"
              :rules="[{ required: true, message: '请选择基金类型' }]"
            />
            <van-field
              v-model="form.currency"
              name="currency"
              label="计价货币"
              placeholder="请选择计价货币"
              readonly
              is-link
              @click="showCurrencyPicker = true"
              :rules="[{ required: true, message: '请选择计价货币' }]"
            />
            <van-field
              v-model="form.description"
              name="description"
              label="基金描述"
              type="textarea"
              placeholder="请输入基金投资策略和目标"
              rows="3"
              :rules="[{ required: true, message: '请输入基金描述' }]"
            />
          </van-cell-group>
        </div>

        <!-- 投资配置 -->
        <div class="form-section">
          <h3 class="section-title">投资配置</h3>
          <van-cell-group inset>
            <van-field
              v-model="form.minInvestment"
              name="minInvestment"
              label="最小投资额"
              type="number"
              placeholder="请输入最小投资额"
              :rules="[{ required: true, message: '请输入最小投资额' }]"
            >
              <template #button>
                <span class="currency-unit">{{ form.currency }}</span>
              </template>
            </van-field>
            <van-field
              v-model="form.maxInvestment"
              name="maxInvestment"
              label="最大投资额"
              type="number"
              placeholder="请输入最大投资额"
            >
              <template #button>
                <span class="currency-unit">{{ form.currency }}</span>
              </template>
            </van-field>
            <van-field
              v-model="form.managementFee"
              name="managementFee"
              label="管理费率"
              type="number"
              placeholder="请输入年管理费率"
              :rules="[{ required: true, message: '请输入管理费率' }]"
            >
              <template #button>
                <span class="currency-unit">%</span>
              </template>
            </van-field>
            <van-field
              v-model="form.performanceFee"
              name="performanceFee"
              label="业绩报酬"
              type="number"
              placeholder="请输入业绩报酬比例"
            >
              <template #button>
                <span class="currency-unit">%</span>
              </template>
            </van-field>
          </van-cell-group>
        </div>

        <!-- 风险控制 -->
        <div class="form-section">
          <h3 class="section-title">风险控制</h3>
          <van-cell-group inset>
            <van-field
              v-model="form.riskLevel"
              name="riskLevel"
              label="风险等级"
              placeholder="请选择风险等级"
              readonly
              is-link
              @click="showRiskPicker = true"
              :rules="[{ required: true, message: '请选择风险等级' }]"
            />
            <van-field
              v-model="form.lockPeriod"
              name="lockPeriod"
              label="锁定期"
              type="number"
              placeholder="请输入锁定期（天）"
            >
              <template #button>
                <span class="currency-unit">天</span>
              </template>
            </van-field>
            <van-field
              v-model="form.redeemFee"
              name="redeemFee"
              label="赎回费率"
              type="number"
              placeholder="请输入赎回费率"
            >
              <template #button>
                <span class="currency-unit">%</span>
              </template>
            </van-field>
          </van-cell-group>
        </div>

        <!-- 合规信息 */
        <div class="form-section">
          <h3 class="section-title">合规信息</h3>
          <van-cell-group inset>
            <van-field
              v-model="form.custodian"
              name="custodian"
              label="托管银行"
              placeholder="请选择托管银行"
              readonly
              is-link
              @click="showCustodianPicker = true"
              :rules="[{ required: true, message: '请选择托管银行' }]"
            />
            <van-field
              v-model="form.regulator"
              name="regulator"
              label="监管机构"
              placeholder="请输入监管机构"
              :rules="[{ required: true, message: '请输入监管机构' }]"
            />
            <van-field
              v-model="form.licenseNumber"
              name="licenseNumber"
              label="许可证编号"
              placeholder="请输入许可证编号"
              :rules="[{ required: true, message: '请输入许可证编号' }]"
            />
          </van-cell-group>
        </div>

        <!-- 提交按钮 -->
        <div class="submit-section">
          <van-button 
            type="primary" 
            size="large" 
            native-type="submit"
            :loading="loading"
            block
          >
            创建基金
          </van-button>
        </div>
      </van-form>
    </div>

    <!-- 选择器弹窗 -->
    <van-popup v-model:show="showTypePicker" position="bottom">
      <van-picker
        :columns="typeColumns"
        @confirm="onTypeConfirm"
        @cancel="showTypePicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showCurrencyPicker" position="bottom">
      <van-picker
        :columns="currencyColumns"
        @confirm="onCurrencyConfirm"
        @cancel="showCurrencyPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showRiskPicker" position="bottom">
      <van-picker
        :columns="riskColumns"
        @confirm="onRiskConfirm"
        @cancel="showRiskPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showCustodianPicker" position="bottom">
      <van-picker
        :columns="custodianColumns"
        @confirm="onCustodianConfirm"
        @cancel="showCustodianPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { showSuccessToast, showFailToast } from 'vant'

const router = useRouter()

const loading = ref(false)
const formRef = ref()

const form = reactive({
  name: '',
  type: '',
  currency: 'USDC',
  description: '',
  minInvestment: '',
  maxInvestment: '',
  managementFee: '',
  performanceFee: '',
  riskLevel: '',
  lockPeriod: '',
  redeemFee: '',
  custodian: '',
  regulator: '',
  licenseNumber: ''
})

// 选择器状态
const showTypePicker = ref(false)
const showCurrencyPicker = ref(false)
const showRiskPicker = ref(false)
const showCustodianPicker = ref(false)

// 选择器数据
const typeColumns = [
  { text: '股票型基金', value: 'equity' },
  { text: '债券型基金', value: 'bond' },
  { text: '货币市场基金', value: 'money-market' },
  { text: '混合型基金', value: 'hybrid' },
  { text: '指数型基金', value: 'index' },
  { text: '另类投资基金', value: 'alternative' }
]

const currencyColumns = [
  { text: 'USDC', value: 'USDC' },
  { text: 'USDT', value: 'USDT' },
  { text: 'DAI', value: 'DAI' },
  { text: 'BUSD', value: 'BUSD' }
]

const riskColumns = [
  { text: 'R1 - 保守型', value: 'R1' },
  { text: 'R2 - 稳健型', value: 'R2' },
  { text: 'R3 - 平衡型', value: 'R3' },
  { text: 'R4 - 进取型', value: 'R4' },
  { text: 'R5 - 激进型', value: 'R5' }
]

const custodianColumns = [
  { text: '中国银行', value: 'BOC' },
  { text: '工商银行', value: 'ICBC' },
  { text: '建设银行', value: 'CCB' },
  { text: '招商银行', value: 'CMB' },
  { text: '平安银行', value: 'PAB' }
]

// 选择器确认事件
const onTypeConfirm = ({ selectedValues }) => {
  form.type = selectedValues[0]
  showTypePicker.value = false
}

const onCurrencyConfirm = ({ selectedValues }) => {
  form.currency = selectedValues[0]
  showCurrencyPicker.value = false
}

const onRiskConfirm = ({ selectedValues }) => {
  form.riskLevel = selectedValues[0]
  showRiskPicker.value = false
}

const onCustodianConfirm = ({ selectedValues }) => {
  form.custodian = selectedValues[0]
  showCustodianPicker.value = false
}

const handleSubmit = async () => {
  loading.value = true
  
  try {
    // 模拟创建基金API调用
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    showSuccessToast('基金创建成功')
    router.push('/fund-manager/funds')
  } catch (error) {
    showFailToast('创建失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.create-fund-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.form-container {
  padding: 16px 0 80px 0;
}

.form-section {
  margin-bottom: 24px;
}

.section-title {
  margin: 0 16px 12px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.currency-unit {
  color: #666;
  font-size: 14px;
}

.submit-section {
  margin: 32px 16px 16px 16px;
}
</style>