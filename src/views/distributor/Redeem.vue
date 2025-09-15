<template>
  <div class="redeem-page">
    <van-nav-bar 
      title="基金赎回" 
      left-text="返回"
      left-arrow
      @click-left="$router.back()"
    />

    <div class="redeem-container">
      <div class="form-section">
        <h3 class="section-title">赎回信息</h3>
        <van-form @submit="handleSubmit">
          <van-cell-group inset>
            <van-field
              v-model="form.customerName"
              label="客户"
              placeholder="请选择客户"
              readonly
              is-link
            />
            <van-field
              v-model="form.amount"
              label="赎回金额"
              type="number"
              placeholder="请输入赎回金额"
            />
          </van-cell-group>

          <div class="submit-section">
            <van-button 
              type="primary" 
              size="large" 
              native-type="submit"
              block
            >
              确认赎回
            </van-button>
          </div>
        </van-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { showSuccessToast } from 'vant'

const form = reactive({
  customerName: '',
  amount: ''
})

const handleSubmit = () => {
  showSuccessToast('赎回申请提交成功')
}
</script>

<style scoped>
.redeem-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.section-title {
  margin: 16px 16px 12px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.submit-section {
  margin: 32px 16px 16px 16px;
}
</style>