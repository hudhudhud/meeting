<template>
  <section class="myreserved-wrapper">
    <van-pull-refresh v-model="refreshing" @refresh="refresh">
      <div class="list-items">
        <div v-for="(item,i) of list" :key="i" class="list-item">
          <div class="list-item-title" @click="openMeetingDetail(item)">
            <span class="title" :class="{'has-tip':item.meetingStatus==='未开始'}">{{ item.roomName }}</span>
            <span v-if="['即将开始','进行中','未开始'].indexOf(item.meetingStatus)>-1" :class="[item.statusBgClass]" class="status">{{ item.meetingStatus }}</span>
            <!-- <span class="reservedStatus">{{ item.meetingStatus }}</span> -->
            <!-- <span v-else-if="item.meetingStatus==='未开始'" class="status-tip">距离会议开始还有{{ getDisTimeFromNow(item) }}</span> -->
          </div>
          <div class="list-item-info"  @click="openMeetingDetail(item)">
            <span class="time">{{ item.startTimeTxt }}-{{ item.endTimeTxt }}</span>
            <span class="sign-status" :class="{'unsign':item.signInStatusTxt=='未签到','signed':item.signInStatusTxt=='已签到'}">{{ item.signInStatusTxt }}</span>
          </div>
          <div class="btns">
            <van-button v-if="item.meetingStatus!='进行中'" type="info" class="sign-btn" @click="overMeeting(item)">释放</van-button>
            <!-- 会议未开始 或 会议结束后当天(我的预定里会议结束就不会出现在列表) -->
            <van-button v-if="item.source === 'PLATFORM' && item.meetingStatus!='进行中' && item.createdTime > new Date('2024/02/01').getTime()" type="info" class="sign-btn" @click="transfer(item.id)">转让</van-button>
            <van-button v-if="item.showSign" type="info" class="sign-btn" @click="signMeeting(item)">签到</van-button>
            <!-- <van-button type="info" class="sign-btn">详情</van-button> -->
            <!-- <van-button type="primary" class="more-btn" icon="ellipsis" @click="handlerShowAction(item)" /> -->
          </div>
        </div>
      </div>
      <div v-if="!loading&&!list.length" class="empty">
        <img src="../../../assets/images/home/empty.png">
        <span>没有更多了</span>
      </div>
    </van-pull-refresh>
    <van-action-sheet
      v-model="showAction"
      :actions="actions"
      cancel-text="取消"
      close-on-click-action
      :description="actionDesc"
      safe-area-inset-bottom
      get-container="body"
      @select="actionSelect"
    />
    <MyLoading v-model="showLoading" />
    <van-popup
      v-model="showPopup"
      :overlay="false"
      :class="transitionClass"
      position="right"
      :style="{ height: '100%',width:'100%' }"
    >
      <MeetingDetail
        v-if="showMeetingDetail"
        ref="meetingDetail"
        :meeting-id="currentItem.id"
        @closeMeetingDetail="closePopupContent()"
        @refresh="refreshFromEditMeeting()"
      />
      <Organization
        v-if="showOrganization"
        ref="participants"
        :is-host="true"
        title="选择接收人"
        :plain-choose="true"
        @change="userSelectChange"
        @back="closePopupContent"
      />
    </van-popup>
    <van-popup v-model="transferPopVisible" position="bottom" round class="transfer-pop">
      <div class="title">会议室转让</div>
      <van-form @submit="handleTransferConfirm">
        <van-field
          v-model="transferForm.userId"
          label="接收人"
          input-align="right"
          :rules="[{ required: true, message: '请选择接受人' }]"
          right-icon="arrow"
          readonly
          @click-right-icon="selectParticipants"
          @click-input="selectParticipants"
        >
          <template #input>
            <div v-if="transferForm.userImage" class="form-headImg">
              <img :src="transferForm.userImage">
            </div>
          </template>
        </van-field>
        <van-field label="同步取消日程" input-align="right">
          <template #input>
            <van-switch size="20" v-model="transferForm.syncCancel" :disabled="isNoParticipants" />
          </template>
        </van-field>
        <div class="btns">
          <van-button type="info" native-type="button" @click="transferPopVisible=false">取消</van-button>
          <van-button type="info" :loading="transferLoading" native-type="submit">确认</van-button>
        </div>
      </van-form>
    </van-popup>
  </section>
</template>
<script>
import { getMyReservedRoom, signInMeeting } from '@/api/meetingroom'
import { getMeeting, deleteMeeting, transferMeetingRoom } from '@/api/meeting'
import { timeFormat } from '@/utils/format'
import MeetingDetail from '@/views/meeting/detail'
import FixIosSlide from '@/views/slidemixin/FixIosSlide'
import Organization from '@/components/Organization'
export default {
  components: { MeetingDetail, Organization },
  mixins: [FixIosSlide],
  data() {
    return {
      loading: false,
      showLoading: false,
      list: [],
      refreshing: false,
      timeFormat,
      showAction: false,
      actions: [],
      actionDesc: '',
      currentItem: null,
      showPopup: false,
      showMeetingDetail: false,
      // 转让会议室
      meetingId: null,
      transferPopVisible: false,
      transferLoading: false,
      showOrganization: false,
      transferForm: {
        userId: null,
        syncCancel: false,
        userImage: ''
      }
    }
  },
  watch: {
    showPopup(val) {
      if (val) {
        if (this.showMeetingDetail) {
          document.title = '会议室详情'
        }
      } else {
        document.title = '我的预约会议室'
      }
    }
  },
  created() {
    this.getData()
  },
  mounted() {
    history.pushState(null, null, document.URL)
    window.addEventListener('popstate', this.back, false)
  },
  destroyed() {
    window.removeEventListener('popstate', this.back, false)
  },
  computed: {
    // 是否没有参会人
    isNoParticipants() {
      return !this.list.participants ||
      !this.list.participants.length ||
      (this.list.participants.length === 1 && this.list.participants[0].role === 'HOST')
    }
  },
  methods: {
    getData() {
      this.list = []
      this.loading = true
      return getMyReservedRoom().then(res => {
        this.refreshing = false
        if (res.resultCode === 200) {
          res.data.forEach(it => {
            if (it.meetingStatus === '即将开始') {
              it.statusBgClass = 'ready'
            } else if (it.meetingStatus === '进行中') {
              it.statusBgClass = 'ing'
            } else if (it.meetingStatus === '未开始') {
              it.statusBgClass = 'over'
            }

            if (it.signInStatus === 'NO_SIGN_IN') {
              it.signInStatusTxt = '未签到'
            } else if (it.signInStatus === 'SIGNED_IN') {
              it.signInStatusTxt = '已签到'
            }

            const startDate = new Date(new Date(it.startTime).toLocaleDateString())
            const nowDate = new Date((new Date()).toLocaleDateString())
            const diffDay = (nowDate.getTime() - startDate.getTime()) / 1000 / 60 / 60 / 24
            let dayTxt = ''
            if (diffDay === 0 || diffDay === -1) {
              dayTxt = diffDay === 0 ? '今天' : '明天'
              it.startTimeTxt = dayTxt + ' ' + timeFormat(new Date(it.startTime), 'hh:mm')
              it.endTimeTxt = timeFormat(new Date(it.endTime), 'hh:mm')
            } else {
              it.startTimeTxt = timeFormat(new Date(it.startTime), 'MM-dd hh:mm')
              it.endTimeTxt = timeFormat(new Date(it.endTime), 'hh:mm')
            }
          })
          this.list = res.data
        } else {
          this.$toast({
            message: '获取我的预约会议室失败！',
            type: 'error'
          })
        }
      }).finally(() => {
        this.loading = false
      })
    },
    refresh() {
      setTimeout(() => {
        this.getData().then(() => {
          // this.$toast({
          //   message: '刷新成功',
          //   type: 'success',
          //   duration: 700
          // })
        })
      }, 100)
    },
    back() {
      this.$emit('close')
    },
    handlerShowAction(item) {
      this.currentItem = item
      this.actionDesc = `${item.roomName} (${item.startTimeTxt}-${item.endTimeTxt})`
      const self = this
      this.actions = [
        {
          name: '查看相关会议',
          handler() {
            self.openMeetingDetail()
          }
        }, {
          name: '取消预定',
          handler() {
            self.overMeeting()
          }
        }
      ]
      if (item.signInStatusTxt === '未签到' && item.showSign === 1) {
        this.actions.splice(1, 0, {
          name: '签到',
          handler() {
            self.signMeeting(item)
          }
        })
      }
      this.showAction = true
    },
    actionSelect(action, index) {
      action.handler()
    },
    openMeetingDetail(item) {
      this.currentItem = item
      this.actionDesc = `${item.roomName} (${item.startTimeTxt}-${item.endTimeTxt})`
      window.removeEventListener('popstate', this.back, false)
      this.showPopup = true
      this.showMeetingDetail = true
    },
    closePopupContent() {
      if (this.isIos) {
        if (this.ismoving) {
          console.log('this.ismoved')
          this.transitionClass['iso-no-transition'] = true
        } else {
          console.log('this.not-ismoved')
          this.transitionClass['iso-no-transition'] = false
        }
      }
      window.addEventListener('popstate', this.back, false)
      this.showPopup = false
      setTimeout(() => {
        this.showMeetingDetail = false
      }, 300)
      this.refresh()
    },
    async signMeeting(item) {
      this.showLoading = true
      const meetingRes = await getMeeting(item.id)
      signInMeeting(meetingRes.data).then(res => {
        this.showLoading = false
        if (res.resultCode === 200) {
          if (res.data.code === '5002') {
            this.$toast({
              message: res.data.message,
              type: 'success',
              duration: 1 * 1000
            })
            // 刷新页面，防止一个会议多个会议室时签到多次
            this.getData()
          } else {
            this.$toast({
              message: res.data.message,
              type: 'fail',
              duration: 2 * 1000
            })
          }
        }
      }).finally(() => {
        this.showLoading = false
      })
    },
    overMeeting(item) {
      this.currentItem = item
      this.actionDesc = `${item.roomName} (${item.startTimeTxt}-${item.endTimeTxt})`
      this.$dialog.confirm({
        title: '提示',
        message: '确认取消预定?'
      }).then(() => {
        this.showLoading = true
        deleteMeeting(this.currentItem.id).then(res => {
          this.showLoading = false
          if (res.resultCode === 200) {
            this.$toast({
              message: '取消预定成功！',
              type: 'success',
              className: 'toast-style'
            })
            this.getData()
          } else {
            this.$toast({
              message: '取消预定失败！',
              type: 'fail',
              className: 'toast-style'
            })
          }
        })
      }).finally(() => {
        this.showLoading = false
      })
    },
    // 修改页面回来之后需要更新列表
    refreshFromEditMeeting() {
      this.closePopupContent()
      this.getData()
    },
    // 距离会议开始时间，会议状态未开始时显示
    getDisTimeFromNow(item) {
      const nowDate = new Date((new Date()).toLocaleDateString())
      const startDate = new Date(new Date(item.startTime).toLocaleDateString())
      if (nowDate.toLocaleDateString() === startDate.toLocaleDateString()) { // 今天
        const disTimes = (new Date(item.startTime)).getTime() - Date.now()
        const hours = Math.floor(disTimes / 1000 / 60 / 60)
        const minutes = Math.floor(disTimes / 1000 / 60)
        return (hours >= 1 ? hours + '小时' : minutes + '分钟')
      } else {
        const days = (startDate.getTime() - nowDate.getTime()) / 1000 / 60 / 60 / 24
        return days + '天'
      }
    },
    selectParticipants() {
      this.showPopup = true
      this.showOrganization = true
    },
    handleTransferConfirm() {
      this.transferLoading = true
      transferMeetingRoom({
        id: this.meetingId,
        userId: this.transferForm.userId,
        syncCancel: this.transferForm.syncCancel
      }).then(res => {
        if (res.resultCode === 200) {
          this.transferPopVisible = false
          this.$toast({
            message: '会议室转让成功',
            type: 'success'
          })
          this.refresh()
        }
      }).catch(err => {
        this.$toast({
          message: '会议室转让失败：' + JSON.parse(err).msg,
          type: 'fail'
        })
      }).finally(() => {
        this.transferLoading = false
      })
    },
    userSelectChange(res) {
      this.transferForm.userId = res.id
      this.transferForm.userImage = res.src
      this.closePopupContent()
    },
    transfer(meetingId) {
      this.meetingId = meetingId
      this.transferPopVisible = true
      this.transferForm.syncCancel = this.isNoParticipants
    }
  }
}
</script>
<style lang="scss" scoped>
$form-headImg-width:32px;
.myreserved-wrapper{
  background: #F2F3F5;
  width:100%;
  height:100%;
  // padding:12px
  padding-bottom:10px;
  box-sizing: border-box;
  overflow-y:auto;
  .list-item{
    margin:12px;
    background: #fff;
    border-radius: 6px;
    padding:16px;
    position:relative;
  }
  .van-pull-refresh{
    min-height:100%;
  }
}

.list-item-title{
  .title{
    font-size: 17px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 24px;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
    width: 80%;
    display:inline-block;
    &.has-tip{
      width:55%;
    }
  }
  .status{
    position:absolute;
    right:0px;
    top:16px;
    font-size: 12px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    line-height: 21px;
    width:74px;
    height:24px;
    text-align: center;
    &.ready{
      background:url(../../../assets/images/home/ready.png) no-repeat;
      background-size:contain;
      color: #00B578;
    }
    &.ing{
      background:url(../../../assets/images/home/ing.png) no-repeat;
      background-size:contain;
      color: #fff;
    }
    &.over{
      background:url(../../../assets/images/home/over.png) no-repeat;
      background-size:contain;
      color: #8E8D8D;
    }
  }
  .status-tip{
    position:absolute;
    top:18px;
    right:16px;
    font-size:12px;
    color:#999;
    line-height: 22px;
  }
}
.list-item-info{
  margin-top:6px;
  .time{
    font-size: 13px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #999999;
    line-height: 18px;
  }
  .sign-status{
    margin-left:8px;
    font-size: 12px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    line-height: 17px;
    &.unsign{
      color: #FF5E1A;
    }
    &.signed{
      color:#999;
    }
  }
}
.btns{
  display: flex;
  margin-top:22px;
  .sign-btn{
    flex: 1;
    height: 32px;
    background: #FFFFFF;
    border-radius: 16px;
    border: 0px;
    // border: 1px solid #027AFF;
    font-size: 14px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #027AFF;
    line-height: 20px;
  }
  .more-btn{
    width: 44px;
    height: 32px;
    background: #FFFFFF;
    border-radius: 16px;
    border: 1px solid #CCCCCC;
    color:#999;
    margin-right:12px;
  }
}
.action-info{
  font-size:12px;
}
.empty{
 display:flex;
 flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #666666;
  line-height: 20px;
  img{
    width: 147px;
    height: 132px;
    margin-bottom:10px;
  }
}
.reservedStatus{
    float: right;
    line-height: 28px;
    width: 60px;
    text-align: center;
    font-size: 12px;
    color:#409eff;
    background:#d7eaff;
    margin-top: 10px;
    border-radius: 3px;
}
.transfer-pop {
  box-sizing: border-box;
  padding:10px 16px;
  text-align: center;
  min-height: 250px;
  .title{
    padding:5px 0;
    font-size:16px;
    color:#333;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding:0 20px;
    line-height:22px;
    padding-bottom: 10px;
    border-bottom: 1px solid #EFECEC;
  }
  .btns{
    display:flex;
    justify-content: space-around;
    height:50px;
    position:absolute;
    bottom:0;
    left:0;
    right:0;
  }
  .van-button{
    background-color:#fff;
    border:none;
    border-top: 1px solid #eff0ef;
    color:#000;
    flex-grow: 1;
    ::v-deep.van-button__text{
      font-weight: 500;
    }
    &:not(:last-child){
      &:after{
        content: "";
        position: absolute;
        right: 0px;
        top:50%;
        transform: translateY(-50%);
        height: 18px;
        width: 1px;
        display: inline-block;
        background-color: #ebebeb;
      }
    }
  }
  .van-cell::after{
    border:none;
  }
  .van-cell:first-child{
    margin-top: 0
  }
  ::v-deep.van-field__error-message {
    text-align: right
  }
  ::v-deep.van-field__right-icon {
    padding: 0;
  }
}
.form-headImg{
  position: relative;
  background-color: var(--header-BG-0);
  width: $form-headImg-width;
  height: $form-headImg-width;
  border-radius: calc(#{$form-headImg-width} / 2);
  text-align: center;
  color: white;
  margin-right: 4.8px;
  margin-left: 4.8px;
  display: inline-block;
}
.form-headImg span{
  line-height: calc(#{$form-headImg-width} * 2);
  font-size: 19.2px;
  transform-origin:0 0;
  transform: scale(0.5);
  width: calc(#{$form-headImg-width} * 2);
  -ms-transform: scale(0.5);         /* IE 9 */
  -ms-transform-origin:0 0;       /* IE 9 */
  -webkit-transform: scale(0.5); /* Safari 和 Chrome */
  -webkit-transform-origin:0 0;   /* Safari 和 Chrome */
  -moz-transform: scale(0.5);        /* Firefox */
  -moz-transform-origin:0 0;      /* Firefox */
  -o-transform: scale(0.5);      /* Opera */
  -o-transform-origin:0 0;        /* Opera */
  display:inline-block;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
.form-headImg img{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: calc(#{$form-headImg-width} / 2);
  width: #{$form-headImg-width} ;
  height: #{$form-headImg-width} ;
  vertical-align:middle
}
</style>
