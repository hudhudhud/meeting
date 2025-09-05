<template>
  <div class="meetingsettings-box">
    <van-form>
      <div class="card">
        <span style="display:flex;font-size:13px;color:#999;padding-top:10px;padding-left:16px;line-height:30px;">
          安全
        </span>
        <van-field label-width="220px" name="switch" class="form-radio" input-align="right">
          <template #label>
            <span>入会密码</span>
          </template>
          <template #input>
            <van-switch v-model="isEnterPwd" size="20" />
          </template>
        </van-field>
        <van-row v-if="isEnterPwd">
          <van-col span="18"> <van-field style="width:90%" readonly clickable :value="psd" type="password" placeholder="请输入4-6位数字密码" @touchstart.native.stop="showNumberKeyboard = true"/></van-col>
          <van-col span="4"><span v-if="psd !== ''" class="view-password" @click="viewPassword">查看</span></van-col>
        </van-row>
        <van-number-keyboard v-model="psd" :show="showNumberKeyboard" :maxlength="6" @blur="showNumberKeyboard = false"/>
        <van-field label-width="220px" name="switch" class="form-radio" input-align="right">
          <template #label>
            <span>允许成员在主持人进会前加入会议</span>
          </template>
          <template #input>
            <van-switch v-model="settings.allow_in_before_host" size="20" />
          </template>
        </van-field>
        <van-field label-width="220px" name="switch" class="form-radio" input-align="right">
          <template #label>
            <span>仅企业内部用户可入会</span>
          </template>
          <template #input>
            <van-switch v-model="settings.only_enterprise_user_allowed" size="20" />
          </template>
        </van-field>
        <van-field label-width="220px" name="switch" class="form-radio" input-align="right">
          <template #label>
            <span>开启会议水印</span>
          </template>
          <template #input>
            <van-switch v-model="settings.allow_screen_shared_watermark" size="20" />
          </template>
        </van-field>
        <van-field label-width="220px" name="switch" class="form-radio" input-align="right">
          <template #label>
            <span>允许成员多端入会</span>
          </template>
          <template #input>
            <van-switch v-model="settings.allow_multi_device" size="20" />
          </template>
        </van-field>
        <van-field label-width="220px" name="switch" class="form-radio" input-align="right">
          <template #label>
            <span>开启等候室</span>
          </template>
          <template #input>
            <van-switch v-model="settings.auto_in_waiting_room" size="20" />
          </template>
        </van-field>
      </div>
      <div class="card">
        <span style="display:flex;font-size:13px;color:#999;padding-top:10px;padding-left:16px;line-height:30px;">
          静音
        </span>
        <van-cell>
          <template #icon>
            <span style="margin-right:5px">
              成员入会时静音
            </span>
          </template>
          <template #default>
          </template>
          <template #right-icon>
          </template>
        </van-cell>
        <van-cell>
          <van-radio-group v-model="settings.mute_enable_type_join" direction="horizontal">
            <van-radio icon-size="18px" name='1'>开启</van-radio>
            <van-radio icon-size="18px" name='0'>关闭</van-radio>
            <van-radio icon-size="18px" name='2'>超过6人后自动开启</van-radio>
          </van-radio-group>
        </van-cell>
        <van-field v-if="settings.mute_enable_join" label-width="220px" name="switch" class="form-radio" input-align="right">
          <template #label>
            <span>允许参会者取消静音</span>
          </template>
          <template #input>
            <van-switch v-model="settings.allow_unmute_self" size="20" />
          </template>
        </van-field>
      </div>
      <div class="card">
        <span style="display:flex;font-size:13px;color:#999;padding-top:10px;padding-left:16px;line-height:30px;">
          录制
        </span>
        <van-field label-width="220px" name="switch" class="form-radio" input-align="right">
          <template #label>
            <span>自动录制</span>
          </template>
          <template #input>
            <van-switch v-model="autoRecord" size="20" />
          </template>
        </van-field>
        <van-cell v-if="autoRecord">
          <van-radio-group v-model="autoRecordType">
            <van-radio icon-size="18px" style="height:35px;" name="1">主持人入会后开启云录制</van-radio>
            <van-radio icon-size="18px" style="height:35px;" name="2">参会人入会后开启云录制</van-radio>
            <van-radio icon-size="18px" style="height:35px;" name="3">主持人入会后开启本地录制</van-radio>
          </van-radio-group>
        </van-cell>
      </div>
      <br><br><br>
      <div class="foot-bottom-fix">
        <div class="foot">
          <van-button type="info" class="cancel" @click="back">取消</van-button>
          <van-button type="info" @click="submit">确定</van-button>
        </div>
      </div>
    </van-form>
  </div>
</template>
<script>
import Vue from 'vue'
import { NumberKeyboard } from 'vant'
Vue.use(NumberKeyboard)
import { Toast } from 'vant'
import { sm2 } from 'sm-crypto'
export default {
  props: {
    initData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      showNumberKeyboard: false,
      isEnterPwd: false,
      psd: '',
      password: '',
      autoRecord: false,
      autoRecordType: '1',
      settings: {
        mute_enable_type_join: '2',
        mute_enable_join: true,
        allow_unmute_self: true,
        allow_in_before_host: true,
        auto_in_waiting_room: false,
        allow_screen_shared_watermark: true,
        only_enterprise_user_allowed: false,
        auto_record_type: 'none',
        participant_join_auto_record: false,
        enable_host_pause_auto_record: false,
        allow_multi_device: true
      }
    }
  },
  mounted() {
    if (!this.isEmptyObject(this.initData)) {
      console.log('initData:' + JSON.stringify(this.initData))
      this.isEnterPwd = this.initData.isEnterPwd
      this.psd = this.initData.psd
      this.password = this.initData.password
      this.autoRecord = this.initData.autoRecord
      this.autoRecordType = this.initData.autoRecordType
      this.settings = this.initData.settings
    }
    history.pushState(null, null, document.URL)
    window.addEventListener('popstate', this.back, false)
  },
  methods: {
    viewPassword() {
      Toast({
        message: this.psd,
        duration: 3 * 1000
      })
    },
    getM2Encrypt(data) {
      // 测试公钥 0476cf11ef3ab14ac836c0bf850c46cb96402c1d7dd4ded1591a4e5a4fea8951a96a842b4d4e7b9ec6fd779ccc6ef8d83ee7623184e6788847ed0c827351d41093
      // 测试私钥 74a89d4e78dd999a1882e0202566ee8971464eaf097dede170c86ad683e6e751
      const publicKey = '04f00b6606c13426f03862cb6b159d677ff69698e712e18fb590032648f0c4ce722181a674ecb0f1896baac5b40338763edd41bd01204cb9c9ad8a5b74f04f4d6f'
      const cipherMode = 1

      const result = sm2.doEncrypt(data, publicKey, cipherMode)
      console.log('password 加密前:' + data)
      console.log('password 加密后:' + result)

      // 前端私钥
      // const privateKey ='74a89d4e78dd999a1882e0202566ee8971464eaf097dede170c86ad683e6e751'
      // const decryptData = sm2.doDecrypt(result, privateKey, cipherMode )
      // console.log("decryptData: " + decryptData)
      return result
    },
    isEmptyObject(obj) {
      return Object.keys(obj).length === 0
    },
    back() {
      this.$emit('back')
    },
    submit() {
      if (this.isEnterPwd) {
        if (this.psd === '') {
          Toast({
            message: '请输入入会密码！',
            duration: 2 * 1000
          })
          return
        }
        if (this.psd.length < 4) {
          this.$toast({
            message: '入会密码不能少于4位数数字，请重新输入！',
            duration: 2 * 1000
          })
          return
        }
      }
      this.$emit('getMeetingSettings', {
        isEnterPwd: this.isEnterPwd,
        psd: this.psd,
        password: this.password,
        autoRecord: this.autoRecord,
        autoRecordType: this.autoRecordType,
        settings: this.settings
      })
    },
    setAutoRecord() {
      switch (this.autoRecordType) {
        case '1':
          this.settings.auto_record_type = 'cloud'
          this.settings.participant_join_auto_record = false
          break
        case '2':
          this.settings.auto_record_type = 'cloud'
          this.settings.participant_join_auto_record = true
          break
        case '3':
          this.settings.auto_record_type = 'local'
          this.settings.participant_join_auto_record = false
          break
      }
    }
  },
  watch: {
    psd: {
      handler(v) {
        this.password = this.getM2Encrypt(v)
      }
    },
    'setting.mute_enable_type_join': {
      handler(v) {
        if (v === '0') {
          this.settings.mute_enable_join = false
        } else {
          this.settings.mute_enable_join = true
        }
      }
    },
    'autoRecord': {
      handler(v) {
        if (v) {
          this.setAutoRecord()
        } else {
          this.settings.auto_record_type = 'none'
        }
      }
    },
    'autoRecordType': {
      handler(v) {
        this.setAutoRecord()
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.view-password{
  padding-top: 15px;
  float: right;
  font-size: 14px;
  color: #1989fa;
}
.meetingsettings-box{
  overflow-x: hidden;
  background: #F2F3F5;
  height: 100%;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
}
.van-cell-designated-host{
  display: flex;
  align-items: center;
  height: 56px;
  box-sizing: border-box;
  span{
    font-weight: 500;
    img{
      vertical-align: top;
      margin-top: 4px;
      margin-right: 6px;
    }
  }
  .van-icon{
    font-size:16px;
    line-height: 27px;
  }
  .van-cell__title{
    width: 10px;
  }
  .add-m-title-icon{
    width: 15px;
    margin-top:4px;
    margin-right: 7px;
    vertical-align: -0.2em;
  }
}
.van-right-choose{
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #999999;
    line-height: 20px;
    display: flex;
    align-items: center;
    span,i{
      line-height: unset;
    }
}
.card{
  margin:12px;
  margin-bottom:0;
  background-color:#fff;
  border-radius: 8px;
  &:first-child{
    margin-top:13px;
    margin-bottom:12px;
  }
  .van-cell{
    background-color:unset;
    &::after{
      display:none;
    }
    &.has-border::after{
      display:block;
    }
    ::v-deep.van-icon.van-icon-arrow-down.van-cell__right-icon{
      font-size:12px;
      line-height:30px;
    }
    ::v-deep.van-field__value,::v-deep.van-field__value .van-field__control{
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666;
    }
  }
  ::v-deep.van-cell__title{
    font-size: 14px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
  }
  .van-cell-subject{
    padding-top:5px;
    padding-bottom:5px;
    .van-cell__label{
      margin-top:0;
    }
    ::v-deep input{
      font-size: 17px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #999999;
      line-height: 24px;
    }
    .van-cell{
      padding-left:0;
      padding-right:0;
    }
  }
}
.foot-bottom-fix{
  z-index: unset;
  position: fixed;
}
</style>
