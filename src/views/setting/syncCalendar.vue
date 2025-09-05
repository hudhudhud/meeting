<template>
  <div class="syncCalendar-box">
    <!-- <div class="syncCalendar-box-head">
      <span style="font-size: 14px;color:#333333;line-height: 48px;font-weight: 400;">同步到outlook</span>
      <van-switch v-model="settingForm.openSync" size="20" />
    </div> -->
    <van-form>
      <van-field name="switch" label="同步Outlook日程" class="van-field-setting-field" input-align="right">
        <template #input>
          <van-switch v-model="settingForm.openSync" size="25" @change="onChange" />
        </template>
      </van-field>
      <div v-if="showInfo" class="syncCalendar-content">
        <div class="syncCalendar-content-title">同步账号设置</div>
        <van-field
          v-model="settingForm.address"
          name="address"
          label="邮箱账号"
          input-align="right"
          readonly
          placeholder="请输入邮箱地址"
        />
        <van-field
          v-model="settingForm.password"
          name="password"
          type="password"
          label="邮箱密码"
          input-align="right"
          placeholder="请输入密码"
        />
      </div>
    </van-form>
    <div v-if="showInfo" class="foot" style="padding: 16px;background-color: white;">
      <van-button type="primary" @click="handleConfirm">立即验证</van-button>
      <van-button type="info" @click="handleSubmit">确定绑定</van-button>
      <!-- <van-button round block type="info" native-type="submit">提交</van-button> -->
    </div>
  </div>
</template>

<script>
import { getSetting, saveSetting, verify } from '@/api/setting'
export default {
  name: 'SyncCalendar',
  data() {
    return {
      showInfo: false,
      originStatus: false,
      settingForm: {
        openSync: false,
        mailType: 2,
        // fromWeb: true,
        address: '',
        errorCount: 0,
        password: null
      }
    }
  },
  created() {
    this.addEventListener()
    getSetting().then(res => {
      if (res.data !== null) {
        this.settingForm = {
          openSync: res.data.openSync,
          address: res.data.address,
          password: null,
          errorCount: res.data.errorCount
        }
        this.originStatus = res.data.openSync
        this.showInfo = res.data.openSync
      }
      if (this.settingForm.address === '' || this.settingForm.address === null || this.settingForm.address === undefined) {
        this.settingForm.address = this.$store.getters.emailAccount
      }
    })
  },
  destroyed() {
    this.removeEventListener()
  },
  methods: {
    onChange(flag) {
      if (!flag) {
        if (this.originStatus) {
          this.$dialog.confirm({
            title: '提示',
            message: '是否确认解绑outlook?'
          }).then(() => {
            this.handleSubmit()
          }).catch(() => {
            this.settingForm.openSync = true
            this.showInfo = true
          })
        } else {
          this.showInfo = this.originStatus
        }
      } else {
        this.settingForm.password = null
        this.showInfo = this.settingForm.openSync
      }
    },
    handleSubmit() {
      if (this.settingForm.openSync && (this.settingForm.password === '' || this.settingForm.password === undefined)) {
        this.$toast({
          message: '请输入邮箱密码!',
          type: 'fail',
          duration: 2 * 1000
        })
        return
      }
      const myData = {
        mailType: 'USER',
        // fromWeb: true,
        openSync: this.settingForm.openSync,
        address: this.settingForm.address,
        password: this.settingForm.password
      }
      saveSetting(myData).then(res => {
        if (res.msg === 'VERIFY ERROR') {
          this.$toast({
            message: '密码错误',
            type: 'fail',
            duration: 2 * 1000
          })
        } else if (res.msg === 'SUCCESS') {
          this.$toast({
            message: this.settingForm.openSync ? '绑定成功！' : '解绑成功！',
            type: 'success',
            duration: 2 * 1000
          })
          this.back()
        } else {
          this.$toast({
            message: '绑定发生错误！',
            type: 'fail',
            duration: 2 * 1000
          })
        }
      })
    },
    handleConfirm() {
      const myData = {
        address: this.settingForm.address,
        password: this.settingForm.password
      }
      verify(myData).then(res => {
        if (res.msg === 'ERROR') {
          this.$toast({
            message: '密码错误，验证失败!',
            type: 'fail',
            duration: 2 * 1000
          })
        } else {
          this.$toast({
            message: '验证成功!',
            type: 'success',
            duration: 2 * 1000
          })
          this.isVerify = true
        }
      })
    },
    back() {
      this.$emit('closeSyncCalendar')
    },
    addEventListener() {
      history.pushState(null, null, document.URL)
      window.addEventListener('popstate', this.back, false)
    },
    removeEventListener() {
      window.removeEventListener('popstate', this.back, false)
    }
  }
}
</script>

<style scoped>
.syncCalendar-content {
  border-top: 10px solid #f6f6f6;
}
.syncCalendar-content-title{
    font-weight: 500;
    color: #333333;
    font-size: 14px;
    height: 20px;
    line-height: 20px;
    margin: 15px 0 12px 15px;
}
</style>

<style lang="scss" scoped>
.van-field-setting-field{
  .van-cell__title{
    flex: auto;
  }
  .van-cell__value{
    flex:1
  }
}
.syncCalendar-box{
    .van-field__label{
      width:107px;
      font-weight: 400;
      color: #333333;
      line-height: 48px;
      font-size: 14px;
    }
    .van-cell{
        padding: 0 16px;
    }
    .van-field__value{
        margin: 10px 0 0 0;
    }
    .van-field__control{
        color: #999999;
    }
}
.foot{
  .van-button:first-child{
    font-weight: bold;
    background-color: #E7F1FF;
    color: #0179FF;
    width: 46%;
    margin: 0 2%;
    border:none;
    height: 40px;
    border-radius: 4px;
  }
  .van-button{
    font-weight: bold;
    background-color: #1677FF;
    width: 46%;
    margin: 0 2%;
    height: 40px;
    border-radius: 4px;
  }
}
</style>
