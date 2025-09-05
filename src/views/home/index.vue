<template>
  <div class="full-width full-height">
    <!-- <van-nav-bar
      title="首页"
      safe-area-inset-top
      fixed
    /> -->
    <div class="home-box view-container">
      <div class="head-box">
        <div class="ready-metting-box">
          <!-- <div class="ready-metting-preview">
            <NearestMeetingPreview
              :meeting-id="nearestMeeting.meetingId"
              :start-time="nearestMeeting.startTime"
              :end-time="nearestMeeting.endTime"
              :title="nearestMeeting.subject"
              :location="nearestMeeting.location"
              :members="nearestMeeting.members"
              :remind="remind"
              :date="new Date()"
              @click="handleNearestMeetingClick"
            />
          </div> -->
          <div class="ready-metting-date">
            <div :class="{'date-month':!isShowWeekView}" @click="handleShowChange(true)">
              <DatetimePicker
                :default-datetime="defaultDate"
                :visible="true"
                :mark-date="[{color: '#D8D8D8',date: markDateList}]"
                :mark-type="'dot'"
                :is-show-arrow="true"
                :is-show-action="true"
                :picker-type="'date'"
                :is-show-week-view="isShowWeekView"
                :scroll-change-date="false"
                @syncSetting="syncSetting"
                @change="dateChange"
                @showchange="handleShowChange"
                @slidechange="handleSlideChange"
              />
            </div>
          </div>
        </div>
      </div>
      <div class="main-box">
        <van-pull-refresh v-model="isLoading" class="main-box-content" @refresh="onRefresh">
          <div v-if="meetingListHistory.length" class="main-box-history">
            <div v-if="!showHistoryMeeting&&isToday" class="main-box-history-line" @click="showHistoryMeeting=true">
              <span class="line" />
              <span>已结束会议<i class="el-icon-arrow-right" /></span>
            </div>
            <div v-if="showHistoryMeeting||isBeforeToday">
              <MeetingPreviewCard
                v-for="(item,index) in meetingListHistory"
                :key="index"
                :meeting-id="item.meetingId"
                :source="item.source"
                :start-time="item.startTime"
                :end-time="item.endTime"
                :title="item.subject"
                :location="item.location"
                :members="item.members"
                :remind="remind"
                :sign-in-status="item.signInStatus"
                :date="new Date()"
                :meeting-status="item.meetingStatus"
                :is-online="item.isOnline"
                :meeting-online="item.meetingOnline"
                :master-id="item.masterId"
                :organizer-userid="item.organizerUserid"
                @click="handleMeetingCardClick"
              />
            </div>
            <div v-if="showHistoryMeeting&&isToday" class="main-box-history-line end" @click="showHistoryMeeting=false">
              <span class="line" />
              <span>以上为已结束会议<i class="el-icon-arrow-up" /></span>
            </div>
          </div>
          <MeetingPreviewCard
            v-for="(item,index) in meetListValid"
            :key="index"
            :meeting-id="item.meetingId"
            :source="item.source"
            :start-time="item.startTime"
            :end-time="item.endTime"
            :title="item.subject"
            :location="item.location"
            :members="item.members"
            :remind="remind"
            :sign-in-status="item.signInStatus"
            :date="new Date()"
            :meeting-status="item.meetingStatus"
            :is-online="item.isOnline"
            :meeting-online="item.meetingOnline"
            :show-sign="item.showSign"
            :master-id="item.masterId"
            :organizer-userid="item.organizerUserid"
            @click="handleMeetingCardClick"
            @signMeeting="signMeeting(item)"
          />
          <template v-if="isBeforeToday">
            <div v-if="!isLoading&&!meetingListHistory.length" class="main-box-empty">
              <img src="../../assets/images/home/empty.png">
              <span>无会议</span>
            </div>
          </template>
          <template v-else>
            <div v-if="!isLoading&&!meetListValid.length" class="main-box-empty">
              <img src="../../assets/images/home/empty.png">
              <span>无会议</span>
            </div>
          </template>
        </van-pull-refresh>
      </div>
      <van-dialog v-model="isShowNotice" show-cancel-button @confirm="handleNotice">
        <div class="notice-title">
          提示
        </div>
        <div class="notice-content">
          同步密码错误，请重新设置!
        </div>
        <div>
          <van-checkbox-group v-model="isNotice" direction="horizontal" class="notice-select">
            <span style="margin-right:10px">不再提示 </span>
            <van-checkbox name="b" shape="square" icon-size="16px" />
          </van-checkbox-group>
        </div>
      </van-dialog>
    </div>
  </div>
</template>

<script>
// import { Toast } from 'vant'
// import TimeLineX from '@/components/TimeLine-X'
import MeetingPreviewCard from './components/MeetingPreviewCard'
// import NearestMeetingPreview from './components/NearestMeetingPreview'
// import MeetingCalendar from './components/MeetingCalendar'
import { listMeetingByDate, getNearestMeeting, listMarkDate } from '@/api/meeting'
import { getSettingInfo, syncNotice } from '@/api/setting'
import { timeFormat } from '@/utils/format'
import DatetimePicker from '@/components/vueHashCalendar'
import { formatDate } from '@/components/vueHashCalendar/utils/util'
import { signInMeeting } from '@/api/meetingroom'
import moment from 'moment'
export default {
  name: 'Home',
  components: { MeetingPreviewCard, DatetimePicker },
  inject: ['provideData'],
  props: {
    date: {
      type: Date,
      default() {
        return new Date()
      }
    }
  },
  data() {
    return {
      isLoading: false,
      isShowNotice: false,
      isNotice: [],
      meetingList: [],
      meetingListPlain: [], // 接口返回未处理的数据
      active: 'home',
      remind: 15, // 提前提醒时间
      nearestMeeting: {},
      currentDate: new Date(),
      defaultDate: new Date(),
      isShowWeekView: true,
      markDateList: [],
      weekSlide: 0,
      monthSlide: 0,
      showHistoryMeeting: false
    }
  },
  computed: {
    meetingListHistory() {
      return this.meetingList.filter(it => it.meetingStatus === '已结束')
    },
    meetListValid() {
      return this.meetingList.filter(it => it.meetingStatus !== '已结束')
    },
    isToday() {
      const datenow = (new Date())
      return (this.currentDate).getFullYear() === datenow.getFullYear() && (this.currentDate).getMonth() === datenow.getMonth() && (this.currentDate).getDate() === datenow.getDate()
    },
    isBeforeToday() {
      const datenow = (new Date())
      // let datenow = new Date((new Date()).toLocaleDateString()).getTime()
      // let date = new Date((new Date(this.currentDate)).toLocaleDateString()).getTime()
      return (this.currentDate).getFullYear() < datenow.getFullYear() ||
            ((this.currentDate).getFullYear() === datenow.getFullYear() && (this.currentDate).getMonth() < datenow.getMonth()) ||
            ((this.currentDate).getFullYear() === datenow.getFullYear() && (this.currentDate).getMonth() === datenow.getMonth() && (this.currentDate).getDate() < datenow.getDate())
    }
  },
  watch: {
    date: {
      handler(val) {
        this.currentDate = new Date(moment(val).format('YYYY/MM/DD'))
        this.defaultDate = new Date(val)
        this.weekSlide = 0
        this.monthSlide = 0
        this.listMeetings(this.currentDate)
        var dateList = null
        if (this.isShowWeekView) {
          dateList = this.genDateList(this.currentDate, this.weekSlide, 'week')
        } else {
          dateList = this.genDateList(this.currentDate, this.weekSlide, 'month')
        }
        this.listMarkDates(dateList)
      },
      immediate: true
    }
  },
  // watch: {
  //   active(val) {
  //     console.log('active:' + val)
  //   }
  // },
  created() {
    this.getSettingInfo()
  },
  mounted() {
  },
  methods: {
    onRefresh() {
      this.showHistoryMeeting = false
      listMeetingByDate(this.currentDate).then(res => {
        // this.getNearestMeeting()
        const dateList = this.genDateList(this.currentDate, this.weekSlide, 'week')
        this.listMarkDates(dateList)
        setTimeout(() => {
          this.meetingList = []
          this.meetingListPlain = []
          if (!res.data) {
            return
          }
          for (let i = 0; i < res.data.length; i++) {
            this.meetingList.push(this.convertMeeting(res.data[i]))
          }
          this.meetingListPlain = res.data
          // this.$toast({
          //   message: '刷新成功',
          //   type: 'success',
          //   duration: 700
          // })
          this.isLoading = false
        }, 500)
      })
    },
    getSettingInfo() {
      getSettingInfo().then(res => {
        if (res.data && res.data.openNotice && !res.data.openSync && res.data.password !== '' && res.data.password !== null) {
          this.isShowNotice = true
        }
      }).catch(error => {
        console.log(error)
        this.isShowNotice = false
      })
    },
    syncNotice() {
      syncNotice(false).then(res => {
        console.log(res)
      })
    },
    handleNotice() {
      if (this.isNotice.length === 1) {
        this.syncNotice()
      }
    },
    syncSetting() {
      this.$emit('openSyncSetting', true)
    },
    handleMeetingCardClick(value) {
      this.$emit('goDetail', value)
    },
    handleNearestMeetingClick(value) {
      this.$emit('openMeetingDetail', value)
    },
    dateChange(val) {
      this.provideData.setCurrentDate(new Date(val))
      console.log('dateChange：' + val)
      this.currentDate = val
    },
    handleShowChange(val) {
      this.isShowWeekView = val
      if (!val) {
        // 按月显示
        this.monthSlide = 0
        const dateList = this.genDateList(this.currentDate, this.monthSlide, 'month')
        this.listMarkDates(dateList)
      }
    },
    handleSlideChange(direction) {
      // console.log(direction)
      if (this.isShowWeekView) {
        // 按周显示
        if (direction === 'left') {
          this.weekSlide += 1
          console.log(direction)
        } else if (direction === 'right') {
          this.weekSlide -= 1
          console.log(direction)
        } else {
          return
        }
        const dateList = this.genDateList(this.currentDate, this.weekSlide, 'week')
        this.listMarkDates(dateList)
      } else {
        // 按月显示
        if (direction === 'left') {
          // console.log(direction)
          this.monthSlide += 1
        } else if (direction === 'right') {
          // console.log(direction)
          this.monthSlide -= 1
        } else {
          return
        }
        const dateList = this.genDateList(this.currentDate, this.monthSlide, 'month')
        this.listMarkDates(dateList)
      }
    },
    genDateList(currentDate, val, diffType) {
      // baseDate:基础日期; val:增减大小,整数 ，difftype  增减类型：week / month
      const baseDate = new Date(currentDate)
      if (diffType === 'week') {
        const weekday = baseDate.getDay()
        baseDate.setDate(baseDate.getDate() - weekday)

        const dateList = []

        baseDate.setDate(baseDate.getDate() + val * 7)
        dateList.push(baseDate)
        for (let i = 1; i < 7; i++) {
          const tempDate = new Date(baseDate)
          tempDate.setDate(baseDate.getDate() + i)
          dateList.push(tempDate)
        }
        // console.log(dateList)
        return dateList
      } else {
        // diffType === 'month'
        baseDate.setDate(1)
        const dateList = []

        // 判断是否为闰年
        const isLeap = function(year) {
          return year % 4 === 0 ? (year % 100 !== 0 ? 1 : (year % 400 === 0 ? 1 : 0)) : 0
        }
        const daysOfMonth = function(year) {
          return [31, 28 + isLeap(year), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
        }

        baseDate.setMonth(baseDate.getMonth() + val)

        const baseYear = baseDate.getFullYear()
        const baseMonth = baseDate.getMonth()
        dateList.push(baseDate)
        for (let i = 1; i < daysOfMonth(baseYear)[baseMonth]; i++) {
          const tempDate = new Date(baseDate)
          tempDate.setDate(baseDate.getDate() + i)
          dateList.push(tempDate)
        }
        // console.log(dateList)
        return dateList
      }
    },
    listMarkDates(dates) {
      listMarkDate(dates).then(res => {
        if (res.data && res.data.length > 0) {
          const tempMarkDates = res.data.filter(e => { return e.hasMeeting })
          this.setMarkDateList(tempMarkDates)
        }
      })
    },
    setMarkDateList(markDates) {
      var tmpList = []
      for (let i = 0; i < markDates.length; i++) {
        const temp = formatDate(markDates[i].date, 'YY/MM/DD')
        // console.log(temp)
        tmpList.push(temp)
      }
      this.markDateList = tmpList
    },
    addMarkDateList(markDates) {
      for (let i = 0; i < markDates.length; i++) {
        const temp = formatDate(markDates[i].date, 'YY/MM/DD')
        // console.log(temp)
        if (!this.markDateList.includes(temp)) {
          this.markDateList.push(temp)
        }
      }
    },
    listMeetings(date) {
      this.isLoading = true
      this.showHistoryMeeting = false
      // const date = new Date(dateStr)
      listMeetingByDate(this.currentDate).then(res => {
        this.meetingList = []
        this.meetingListPlain = []
        // console.log(res)
        if (!res.data) {
          return
        }
        for (let i = 0; i < res.data.length; i++) {
          this.meetingList.push(this.convertMeeting(res.data[i]))
        }
        this.meetingListPlain = res.data
      }).finally(() => {
        this.isLoading = false
      })
    },
    filterHosters(meeting) {
      const hosterName = []
      if (!meeting.participants || meeting.participants.length === 0) {
        return hosterName
      }

      for (var j = 0; j < meeting.participants.length; j++) {
        const item = meeting.participants[j]
        if (item.role === 'HOST' || item.role === 'ORGANIZER') {
          if (item.username) {
            hosterName.push(item.username)
          } else if (item.userJobNumber) {
            hosterName.push(item.userJobNumber)
          }
        }
      }
      return hosterName
    },
    convertMeeting(meetingData) {
      const meeting = {
        subject: '',
        location: [],
        members: [],
        startTime: '',
        endTime: '',
        source: '',
        meetingId: null,
        signInStatus: '',
        isOnline: false,
        meetingOnline: {},
        meetingStatus: '',
        showSign: 0,
        masterId: '',
        organizerUserid: ''
      }
      meeting.subject = meetingData.subject
      if (meetingData.rooms && meetingData.rooms.length > 0) {
        for (let i = 0; i < meetingData.rooms.length; i++) {
          const element = meetingData.rooms[i]
          meeting.location.push(element.name)
        }
      }
      if (meetingData.roomNames && meetingData.roomNames.length > 0) {
        meeting.location = meetingData.roomNames
      }
      meeting.members = this.filterHosters(meetingData)
      var tmpDate = new Date(this.currentDate.getTime())
      var meetingStart = new Date(meetingData.startTime).setHours(0, 0, 0, 0)
      var todayStart = tmpDate.setHours(0, 0, 0, 0)
      var meetingEnd = new Date(meetingData.endTime).setHours(23, 59, 59, 59)
      var todayEnd = tmpDate.setHours(23, 59, 59, 59)
      if (todayStart > meetingStart) {
        meeting.startTime = timeFormat(new Date(todayStart), 'yyyy/MM/dd hh:mm:ss')
      } else {
        meeting.startTime = timeFormat(new Date(meetingData.startTime), 'yyyy/MM/dd hh:mm:ss')
      }
      if (meetingEnd > todayEnd) {
        meeting.endTime = timeFormat(new Date(todayEnd), 'yyyy/MM/dd hh:mm:ss')
      } else {
        meeting.endTime = timeFormat(new Date(meetingData.endTime), 'yyyy/MM/dd hh:mm:ss')
      }
      meeting.meetingId = meetingData.id
      meeting.source = meetingData.source
      meeting.isOnline = meetingData.isOnline
      meeting.meetingOnline = meetingData.meetingOnline
      if (meeting.meetingOnline && meeting.meetingOnline.meetingCode) {
        meeting.meetingOnline.meetingCode = meeting.meetingOnline.meetingCode.replace(/(\d{3})/g, '$1 ') // 会议号三位一空格
      }
      meeting.meetingStatus = meetingData.meetingStatus
      meeting.showSign = meetingData.showSign
      switch (meetingData.signInStatus) {
        case 'NO_SIGN_IN':
          meeting.signInStatus = '未签到'
          break
        case 'SIGNED_IN':
          meeting.signInStatus = '已签到'
          break
      }
      meeting.masterId = meetingData.masterId
      meeting.organizerUserid = meetingData.organizerUserid
      return meeting
    },
    convertNearestMeeting(meetingData) {
      const meeting = {
        subject: '',
        location: [],
        members: [],
        startTime: '',
        endTime: '',
        source: '',
        meetingId: null
      }
      meeting.subject = meetingData.subject
      if (meetingData.rooms && meetingData.rooms.length > 0) {
        for (let i = 0; i < meetingData.rooms.length; i++) {
          const element = meetingData.rooms[i]
          meeting.location.push(element.name)
        }
      }
      if (meetingData.roomNames && meetingData.roomNames.length > 0) {
        meeting.location = meetingData.roomNames
      }
      meeting.members = this.filterHosters(meetingData)
      meeting.startTime = timeFormat(new Date(meetingData.startTime), 'yyyy/MM/dd hh:mm:ss')
      meeting.endTime = timeFormat(new Date(meetingData.endTime), 'yyyy/MM/dd hh:mm:ss')
      meeting.meetingId = meetingData.id
      meeting.source = meetingData.source
      return meeting
    },
    getNearestMeeting() {
      getNearestMeeting().then(res => {
        if (!res.data) {
          this.nearestMeeting = {
            subject: '',
            location: [],
            members: [],
            startTime: '',
            endTime: '',
            source: '',
            meetingId: null
          }
          return
        }
        this.nearestMeeting = this.convertNearestMeeting(res.data)
      })
    },
    signMeeting(item) {
      const currentMeetingItem = this.meetingListPlain.find(it => it.id === item.meetingId)
      if (currentMeetingItem) {
        signInMeeting(currentMeetingItem).then(res => {
          if (res.resultCode === 200) {
            if (res.data.code === '5002') {
              item.signInStatus = '已签到'
              item.showSign = 0
              // this.$toast({
              //   message: res.data.message,
              //   type: 'success',
              //   duration: 1 * 1000
              // })
            } else {
              this.$toast({
                message: res.data.message,
                type: 'fail',
                duration: 2 * 1000
              })
            }
          }
        })
      } else {
        this.$toast({
          message: '签到出错！',
          type: 'fail',
          duration: 2 * 1000
        })
      }
    }
  }
}
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';
$headeractiveheight: 167px;
$headerinactiveheight: 110px;
.home-box{
  background-color: #F2F3F5;
}
.head-box{
  height: $headeractiveheight;
  position: fixed;
  width: 100%;
  z-index: 2;
  // background-color: white;
}
.ready-metting-preview{
  padding:0px 15px 10px 15px;
}
.ready-metting-box{
  padding: 15px 0px 0px;
}
.main-box{
  // padding-top: $headeractiveheight;
  // padding-bottom: 50px;
  // position: absolute;
  padding-top:$headeractiveheight;
  // bottom:0px;
  width:100%;
  // overflow: hidden;
  //兼容iphone的底部
  // padding-bottom: constant(safe-area-inset-bottom);
  // padding-bottom: env(safe-area-inset-bottom);
}
.main-box-content{
  padding: 12px;
  height: 100%;
  // overflow-y:auto;
  background-color: #F2F3F5;
}
.main-box-empty{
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
// .foot-box{
//   position: absolute;
//   right: 0;
//   bottom: 0;
//   left: 0;
//   display: flex;
//   height: 50px;
//   width: 100%;
//   border-top: 1px solid #DDDDDD;
// }
.icon-box{
  width: 33.333%;
  text-align: center;
}
.van-goods-action-icon{
  width: calc(50% - 25px);
  -webkit-tap-highlight-color: rgba(255, 255, 255, 0);
  -webkit-user-select: none;
  -moz-user-focus: none;
  -moz-user-select: none;
  user-select: none;
}
.home-box .van-button__content{
  font-size: 25px;
}
.van-goods-action-button--danger{
  background: -webkit-linear-gradient(left,#0179FF,#0179FF);
  background: linear-gradient(to right,#0179FF,#0179FF);
}
.ready-metting-date {
  padding-top: calc(#{$calendar-header-height} - 26px - 15px);
}
.date-month{
  position: fixed;
  top: calc(#{$calendar-header-height} - 26px);
  right: 0;
  left: 0;
  bottom: 0;
  background-color: rgba(0,0,0,.7);
  z-index: 5;
}
.notice-title{
  padding:12px 0 12px 0;
  text-align: center;
  font-size: 18px;
  font-weight: 600;
}
.notice-content{
  text-align: center;
  font-size: 16px;
  color: rgba(0, 0, 0, 0.774);
}
.notice-select{
  justify-content: flex-end;
  font-size:14px;
  padding:10px 20px 15px 20px
}
.main-box-history{
  // padding: 12px;
  margin-bottom:12px;
  background-color: #F2F3F5;
  .main-box-history-line{
    padding-left:15px;
    padding-right:0px;
    display:flex;
    align-items: center;
    .line{
      flex-grow:1;
      height:1px;
      background-color:#E7E8E9;
      margin-right:18px;
    }
    span{
      flex-shrink: 0;
      font-size: 12px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666666;
      line-height: 17px;
    }
    &.end{
      padding-left:0;
      padding-right:0;
      margin:15px 0;
    }
  }
  ::v-deep.meeting-preview-card{
    .meeting-preview-card__header_left_title,
    span{
      color: #aaa;
      border-color:#aaa;
    }
    .meeting-preview-card__header_left_type .img-type,
    .meeting-preview-card__header_left_type .img-copy{
      filter: grayscale(100%);
    }
  }
}
</style>
