<template>
  <div class="meeting-detail-view">
    <div ref="detailHeader" class="detail-header">
      <van-cell size="normal" style="height:71px">
        <div class="header-title">
          <div class="header-title-info">
            <!-- 会议未开始 -->
            <div v-if="curMeeting && new Date().getTime() < curMeeting.startTime" class="header-title-info-next">下一场会议还有{{ time }}开始</div>
            <!-- 不是这场会议的人，且会议在进行中 -->
            <div v-else-if="curMeeting && !showBotton && (isStart || isTooEarly)" class="header-title-info-next">会议室使用中</div>
            <!-- 会议进行中，且未签到(已开始/8：30前未开始的) -->
            <div v-else-if="curMeeting && (isStart || isTooEarly) && openCheckIn " class="header-title-info-next">会议已开始{{ time }}，请签到</div>
            <div v-else-if="curMeeting && isStart && !openCheckIn && !isCheckIn" class="header-title-info-next">会议长时间未签到，即将释放</div>
            <!-- 会议进行中，且已签到（平台创建，可结束） -->
            <div v-else-if="curMeeting && isStart && isCheckIn && curMeeting.source !== 'OUTLOOK'" class="header-title-info-next">会议室使用中<span v-if="curMeeting.organizerId === userId">，如需结束会议</span></div>
            <!-- 会议进行中，且已签到（outlook创建，不可结束）(已开始/8：30前未开始的) -->
            <div v-else-if="curMeeting && (isStart || isTooEarly) && isCheckIn && curMeeting.source === 'OUTLOOK'" class="header-title-info-next">会议室使用中</div>
            <!-- 会议进行中，且不用签到 -->
            <div v-else-if="curMeeting && (isStart || isTooEarly) && curMeeting.signInStatus === 'ALLOW_NO_SIGN_IN'" class="header-title-info-next">会议室使用中</div>
            <div v-if="!curMeeting" style="line-height:40px;font-size:23px">暂无下一场会议</div>
            <div v-if="curMeeting" class="header-title-info-time">{{ curMeeting.startTime | formatDate }}</div>
          </div>
          <div v-if="curMeeting && showBotton && curMeeting.signInStatus !== 'ALLOW_NO_SIGN_IN'" class="header-title-check">
            <!-- 未签到 在开始时间前/后20分钟内-->
            <div v-if="openCheckIn" class="header-title-check-content" @click="signInMeeting">签到会议室</div>
            <!-- 已签到 (组织者，已开始时) 已签到等待释放 组织者 签到&&当前时间小于结束时间&&平台创建-->
            <div v-else-if="curMeeting.organizerId === userId && isCheckIn && isStart && curMeeting.source !== 'OUTLOOK'" class="header-title-check-content" style="background: #FB3A4D;border: 1px solid #FB3A4D;" @click="signOutMeeting">释放会议室</div>
            <!-- 已签到 -->
            <div v-else-if="isCheckIn" class="header-title-check-content">已签到</div>
          </div>
        </div>
        <van-icon name="replay" class="refresh-box" @click="refresh" />
      </van-cell>
      <van-cell size="normal">
        <template v-slot:title>
          <div>
            <span><svg-icon icon-class="location" /></span>
            <span style="margin-left:5px;color:#666666">{{ title }}</span>
            <div v-if="capacityValue" class="detail-header-tag">可容纳{{ capacityValue }}人</div>
          </div>
        </template>
      </van-cell>
      <van-cell size="normal">
        <van-dropdown-menu class="time-select">
          <van-dropdown-item ref="item" title="">
            <template #title>
              <div class="time-show">
                <span>
                  {{ timeFormat(currentDate, 'yyyy/MM/dd') == timeFormat((new Date()) ,'yyyy/MM/dd') ? '今天 ' : '' }}
                  {{ timeFormat(currentDate, 'MM月dd日') }}
                </span>
                <i class="van-icon van-icon-arrow-down" />
              </div>
            </template>
            <DatetimePicker
              ref="datetimepicker"
              :default-datetime="currentDate"
              :visible="true"
              :format="'YY/MM/DD'"
              :is-show-arrow="true"
              :is-show-action="false"
              :is-show-week-view="true"
              :scroll-change-date="false"
              @change="handleDateChange"
            />
          </van-dropdown-item>
        </van-dropdown-menu>
      </van-cell>
    </div>
    <div class="reserve-panel">
      <div class="meeting-room-reserve-box">
        <TimeLine
          ref="TimeLine"
          :date="currentDate"
          :room-id="roomId"
          :is-disabled="false"
          :show-add.sync="showAdd"
          :height="'100%'"
          style="background:#FFFFFF;padding-top:15px"
          @createMeeting="createMeeting"
        />
      </div>
    </div>
    <van-popup
      v-model="showPopup"
      :overlay="false"
      position="right"
      :style="{ height: '100%',width:'100%' }">
      <CreateMeeting
        v-if="showMeetingCreate"
        ref="CreateMeeting"
        :start="createStart"
        :end="createEnd"
        :room-id="roomId"
        :room-name="title"
        :advance-bookable-days="advanceBookableDays"
        @closeMeetingCreate="closeMeetingCreate"
      />
    </van-popup>
    <MyLoading v-model="showLoading" @click="handleLoadinClick" />
  </div>
</template>
<script>
import TimeLine from '@/components/TimeLine'
import CreateMeeting from '@/views/meeting/CreateMeeting'
import { timeFormat } from '@/utils/format'
import DatetimePicker from '@/components/vueHashCalendar'
import { getRoomById, listRoomStorage, currentMeeting, signInMeeting, signOutMeeting, getRoomIdByEmail } from '@/api/meetingroom'

export default {
  name: 'MeetingRoomCheckIn',
  components: { TimeLine, CreateMeeting, DatetimePicker },
  filters: {
    formatDate(val) {
      var date = new Date(val)
      var y = date.getFullYear()
      var m = date.getMonth() + 1
      m = m < 10 ? ('0' + m) : m
      var d = date.getDate()
      d = d < 10 ? ('0' + d) : d
      var h = date.getHours()
      h = h < 10 ? ('0' + h) : h
      var minute = date.getMinutes()
      minute = minute < 10 ? ('0' + minute) : minute
      return y + '-' + m + '-' + d + ' ' + h + ':' + minute
    }
  },
  props: {
    showTypeProp: {
      type: String,
      default: 'reserve'
    },
    equipmentObj: {
      type: Object,
      default() { return {} }
    },
    selectedDate: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      curMeeting: null,
      showTitle: '暂无下一场会议',
      roomId: 0,
      email: null,
      title: '',
      location: '',
      showLoading: false,
      showType: '', // 'info','reserve'
      capacityValue: '',
      minute: null,
      userId: null,
      showBotton: false,
      isStart: false,
      openCheckIn: false,
      isCheckIn: false,
      isTooEarly: false,
      // 创建会议用
      advanceBookableDays: 30,
      showPopup: false,
      showMeetingCreate: false,
      createStart: null,
      createEnd: null,
      currentDate: new Date(),
      showAdd: false,
      timeFormat
    }
  },
  created() {
    this.refresh()
  },
  mounted() {
    console.log('meetingRoomDetail')
  },
  destroyed() {
  },
  methods: {
    refresh() {
      this.showBotton = false
      this.isStart = false
      this.openCheckIn = false
      this.isCheckIn = false
      this.userId = this.$store.getters.id
      if (this.$route.query.email) {
        this.email = this.$route.query.email
      }
      console.log(this.email)
      this.getRoomIdByEmail()
      this.listRoomCapacitys()
    },
    getRoomIdByEmail() {
      getRoomIdByEmail(this.email).then(res => {
        if (res.resultCode === 200) {
          if (res.data.roomId !== null) {
            this.roomId = Number(res.data.roomId)
            this.$refs.TimeLine.showList = []
            this.$refs.TimeLine.getRoomMeetings(this.roomId, new Date())
          }
        }
      }).then(() => {
        this.afterMounted()
        this.currentMeeting()
      }).catch((error) => {
        console.log(error)
        this.afterMounted()
      })
    },
    currentMeeting() {
      currentMeeting(this.roomId).then(res => {
        if (res.resultCode === 200) {
          if (res.data) {
            this.curMeeting = res.data
            this.countNextTime(this.curMeeting)
            this.handleData()
          } else {
            console.log('暂无下一场会议！')
          }
        }
        console.log(res)
      }).then(() => {
        this.isParticipants()
      })
    },
    handleData() {
      var startTime = new Date(this.curMeeting.startTime)
      var endTime = new Date(this.curMeeting.endTime)
      var curTime = new Date()
      var tmp = new Date(new Date().setHours(8, 30, 0, 0))
      var zeroTime = new Date(new Date().setHours(0, 0, 0, 0))
      this.isTooEarly = false
      if (zeroTime <= startTime && startTime < tmp) {
        startTime = tmp
        this.isTooEarly = true
      }
      console.log('开始时间：' + startTime)
      console.log('结束时间：' + endTime)
      console.log('当前时间：' + curTime)
      this.isStart = false
      // 开始时间 < 当前时间 < 结束时间
      if (startTime <= curTime && curTime < endTime) {
        this.isStart = true
      }
      // 会议前/后20分钟 是否需要签到
      this.openCheckIn = false
      if (Math.abs(startTime.getTime() - curTime.getTime()) < 20 * 60 * 1000 && this.curMeeting.signInStatus === 'NO_SIGN_IN') {
        this.openCheckIn = true
      } else {
        // 0:00 - 8:10 也能签到
        if (this.isTooEarly && curTime < tmp && this.curMeeting.signInStatus === 'NO_SIGN_IN') {
          this.openCheckIn = true
        }
      }
      // 已签到
      if (curTime.getTime() < endTime.getTime() && this.curMeeting.signInStatus === 'SIGNED_IN') {
        this.isCheckIn = true
      }

      console.log('organizerId:' + this.curMeeting.organizerId)
      console.log('userId:' + this.userId)
      console.log('isCheckIn:' + this.isCheckIn)
      console.log('openCheckIn:' + this.openCheckIn)
      console.log('isStart:' + this.isStart)
      console.log('isTooEarly:' + this.isTooEarly)
    },
    isParticipants() {
      if (this.curMeeting && this.curMeeting.participants) {
        for (let i = 0; i < this.curMeeting.participants.length; i++) {
          const element = this.curMeeting.participants[i]
          if (element.userId === this.userId) {
            this.showBotton = true
            return
          }
        }
      }
    },
    signInMeeting() {
      var now = new Date().getTime()
      var isAllowSign = false
      var startTime = new Date(this.curMeeting.startTime)
      var tmp = new Date(new Date().setHours(8, 30, 0, 0))
      var zeroTime = new Date(new Date().setHours(0, 0, 0, 0))
      this.isTooEarly = false
      if (zeroTime <= startTime && startTime < tmp) {
        startTime = tmp
      }
      if (Math.abs(startTime.getTime() - now) < 20 * 60 * 1000 && this.curMeeting.signInStatus === 'NO_SIGN_IN') {
        isAllowSign = true
      } else {
        // 0:00 - 8:10 也能签到
        if (this.isTooEarly && now < tmp && this.curMeeting.signInStatus === 'NO_SIGN_IN') {
          isAllowSign = true
        }
      }

      if (isAllowSign) {
        if (this.curMeeting.roomIds == null) {
          this.curMeeting.roomIds = [this.roomId]
        }
        signInMeeting(this.curMeeting).then(res => {
          if (res.resultCode === 200) {
            if (res.data.code === '5002') {
              this.curMeeting.signInStatus = 'SIGNED_IN'
              this.handleData()
              this.$toast.success({
                overlay: true,
                duration: 2 * 1000,
                message: res.data.message
              })
            }
          }
        })
      } else {
        var msg = '不在签到时间范围内'
        this.$toast.fail({
          overlay: true,
          duration: 2 * 1000,
          message: msg,
          onClose: () => {
            this.refresh()
          }
        })
      }
    },
    signOutMeeting() {
      this.$dialog.confirm({
        title: '提示',
        message: '释放会议室即结束会议，是否确认释放？'
      }).then(() => {
        var now = new Date().getTime()
        if (now < this.curMeeting.endTime) {
          signOutMeeting(this.curMeeting).then(res => {
            if (res.resultCode === 200) {
              this.$toast.success({
                overlay: true,
                duration: 1 * 1000,
                message: res.data.message,
                onClose: () => {
                  window.location.reload()
                }
              })
            }
          })
        } else {
          this.$toast.fail({
            overlay: true,
            duration: 2 * 1000,
            message: '会议已结束',
            onClose: () => {
              this.countNextTime(this.curMeeting)
            }
          })
        }
      }).catch(() => {
        // on cancel
      })
    },
    countNextTime(meeting) {
      var nowDate = new Date()
      var date1 = 0
      if (nowDate.getTime() < meeting.startTime) {
        date1 = meeting.startTime - nowDate.getTime()
      } else {
        date1 = nowDate.getTime() - meeting.startTime
      }
      // 计算出小时数
      var hours = Math.floor(date1 / (60 * 60 * 1000))
      // 计算相差分钟数
      var date2 = date1 % (60 * 60 * 1000) // 计算小时数后剩余的毫秒数
      var minutes = Math.floor(date2 / (60 * 1000))
      if (hours <= 0) {
        if (minutes === 0) {
          minutes = 1
        }
        this.time = minutes + '分钟'
      } else {
        if (hours < 24) {
          this.time = hours + '小时'
        } else {
          var date = Math.floor(hours / 24)
          if ((hours - date * 24) === 0) {
            this.time = date + '天'
          } else {
            this.time = date + '天' + (hours - date * 24) + '小时'
          }
        }
      }
    },
    afterMounted() {
      // console.log('afterMounted')
      if (this.roomId === null || this.roomId === 0 || this.roomId === '0') {
        this.$toast.fail({
          overlay: true,
          duration: 3 * 1000,
          message: '会议室不存在，即将退出',
          onClose: () => {
            window.close()
          }
        })
        return
      }
      this.showType = this.showTypeProp
      this.initMeetingRoomDetail()
    },
    initMeetingRoomDetail() {
      this.showLoading = true
      //   const _th = this
      getRoomById(this.roomId).then(res => {
        console.log('getRoomById')
        if (res.data) {
          this.title = res.data.name
          this.location = res.data.areaName
          this.capacityValue = this.getCapacityValue(res.data.capacity)
          this.advanceBookableDays = res.data.advanceBookableDays
        }
        this.showLoading = false
      }).catch(error => {
        console.log(error)
        this.showLoading = false
        this.$emit('close')
      })
    },
    listRoomCapacitys() {
      listRoomStorage().then(res => {
        if (res.data && res.data.length > 0) {
          this.capacityOptions = res.data
        }
      })
    },
    getCapacityValue(capacityid) {
      const capacityOption = this.capacityOptions.find(e => {
        return e.id === capacityid
      })
      return capacityOption ? capacityOption.value : ''
    },
    handleLoadinClick(e) {
      console.log(e)
    },
    createMeeting(item) {
      this.createStart = item.startTime
      this.createEnd = item.endTime
      console.log('remove meetingReserve')
      this.$emit('removeEventListener')
      this.showPopup = true
      this.showMeetingCreate = true
    },
    closeMeetingCreate(needRefresh) {
      console.log('add meetingReserve', needRefresh)
      this.$emit('addEventListener')
      this.showPopup = false
      if (typeof needRefresh === 'boolean' && needRefresh) {
        this.refresh()
        this.showAdd = false
      }
      setTimeout(() => {
        this.showMeetingCreate = false
      }, 300)
    },
    back() {
      this.$emit('close')
    },
    handleDateChange(val) {
      this.currentDate = new Date(val)
    }
  }
}
</script>
<style lang="scss" scoped>
$rotate-angle:45deg;
.meeting-detail-view{
  height: 100vh;
  display: -webkit-box;
  display: -webkit-flex;
  display: -ms-flexbox;
  display: flex;
  flex-direction: column
}
.detail-header{
  -webkit-flex: 0;        /* Chrome */
  -ms-flex: 0;             /* IE 10 */
  flex: 0;                /* NEW, Spec - Opera 12.1, Firefox 20+ */
  -webkit-box-flex: 0;     /* OLD - iOS 6-, Safari 3.1-6 */
  -moz-box-flex: 0;
  position: relative;
}
.refresh-box{
  z-index: 1000;
  position: fixed;
  top: 10px;
  right: 10px;
  transform: rotate($rotate-angle);
  -ms-transform: rotate($rotate-angle); 		/* IE 9 */
  -webkit-transform:rotate($rotate-angle);	/* Safari 和 Chrome */
  -moz-transform:rotate($rotate-angle);		/* Firefox */
  -o-transform: rotate($rotate-angle);		/* Opera */
}
.header-title{
  padding-top: 5px;
  height: 71px;
  .header-title-info{
    width: calc(100% - 84px);
    height: 56px;
    float: left;
    .header-title-info-next{
      width: 100%;
      height: 22px;
      font-size: 16px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 600;
      color: #333333;
      line-height: 22px;
    }
    .header-title-info-time{
      margin-top: 6px;
      width: 122px;
      height: 16px;
      font-size: 14px;
      font-family: SFProText-Regular, SFProText;
      font-weight: 400;
      color: #999999;
      line-height: 16px;
    }
  }
  .header-title-check{
    float: right;
    width: 70px;
    height: 56px;
    .header-title-check-content{
      text-align: center;
      margin-top: 9px;
      margin-left: -10px;
      height: 24px;
      line-height: 24px;
      width: 70px;
      background: #1677FF;
      border-radius: 3px;
      border: 1px solid #1677FF;
      color: #FFFFFF;
      font-weight: 400;
      font-size: 12px;
    }
  }
}
.detail-header-tag{
  line-height: 20px;
  margin-left: 6px;
  vertical-align: middle;
  display: inline-block;
  width: auto;
  padding: 0 5px;
  height: 20px;
  background: #fbfdff;
  border-radius: 3px;
  border: 1px solid #cde2ff;
  color: #0e80ff;
  font-size: 11px;
}
.info-panel{
  -webkit-flex: auto;        /* Chrome */
  -ms-flex: auto;             /* IE 10 */
  flex: auto;                /* NEW, Spec - Opera 12.1, Firefox 20+ */
  -webkit-box-flex: 1;     /* OLD - iOS 6-, Safari 3.1-6 */
  -moz-box-flex: auto;
  overflow: hidden;
  overflow-y: scroll;
  height: 0;
}
.reserve-panel{
  -webkit-flex: auto;        /* Chrome */
  -ms-flex: auto;             /* IE 10 */
  flex: auto;                /* NEW, Spec - Opera 12.1, Firefox 20+ */
  -webkit-box-flex: 1;     /* OLD - iOS 6-, Safari 3.1-6 */
  -moz-box-flex: auto;
  padding-top:10px;
  overflow: hidden;
  overflow-y: scroll;
  height: 0;
  background:#F6F6F6;
}
.meeting-room-reserve-box{
  width: 100%;
  height: 100%;
}
.tag-show{
    float:left;
    position:relative;
    width:14%;
    margin:0 1%;
}
.tag-show .svg-icon{
    width:45px;
    height:45px;
    // float:left;
}
.tag-title{
    float:left;
    text-align:center;
    width:100%;
    display:block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}
.manager-info{
    padding-top:10px;
    background:#F6F6F6;
}
.meeting-equipment{
    padding-top:10px;
    background:#F6F6F6;
}
.equipment-title-icon,
.doc-title-icon
{
    float: left;
    height: 24px;
    font-size: 16px;
    margin-right: 4px;
}
.meeting-doc .van-cell-group__title{
    color:#323233;
}
.equipment-title,.doc-title{
    float: left;
    line-height: 1.3em;
}
.meeting-doc{
    padding-top:10px;
    background:#F6F6F6;
}
.meeting-doc div:first-child{
    background:white;
}
.doc-list-title{
    flex: 2;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color:#666666;
    font-size:14px;
}
.doc-list-value .van-button{
    margin-left:4px;
    height: 24px;
    float: right;
    padding: 0 8px;
}

.room-file-dialog{
  height: 100vh;
  width: 100vw;
  top: 50%;
  border-radius: 0;
}
.room-file-dialog ::v-deep .van-dialog__content{
  height: calc(100vh - 48px);
}
#roomfilefrm{
  border: none;
}
.van-dropdown-menu {
 ::v-deep.van-dropdown-menu__title {
    &::after,&.van-dropdown-menu__title--active::after{
      display: none;
    }
    .van-icon-arrow-down{
      color:#979797;
      margin-left:6px;
      transition: all .3s;
    }
    &.van-dropdown-menu__title--active{
        .van-icon-arrow-down{
          transform: rotate(-180deg);
        }
    }
 }
 ::v-deep.van-dropdown-menu__bar{
  box-shadow: none;
 }
}
.time-select{
  margin:0;
  .time-show{
    margin:auto;
    // margin-top:6px;
    // margin-bottom:18px;
    // background: #EBF2FE;
    border-radius: 18px;
    font-size: 16px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333;
    width:158px;
    height:36px;
    white-space: nowrap;
    display:flex;
    align-items: center;;
    justify-content: center;
    i{
        margin-left:8px;
    }
  }
  ::v-deep.hash-calendar{
      .calendar_week,
      .calendar_group_li,
      &.calendar_inline,
      .calendar_content,
      .calendar_title_date,
      .ctrl-img {
          background-color: #fff;
      }
  }
}
</style>
