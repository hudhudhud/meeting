<template>
  <div class="meeting-room-reserve-box">
    <!-- <van-cell title="会议室预定">
      <template #icon>
        <span style="margin-right:5px;"><svg-icon icon-class="meetingroom-time" /></span>
      </template>
    </van-cell> -->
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
    <!-- <div class="time-line-box">
      <ul v-for="(item,index) in showList" :key="index">
        <div v-if="item.id!==null" class="time-line-item">
          <div class="time-line-time">
            {{ item.startText }}
          </div>
          <div class="time-line-dot" />
          <div class="time-line-info">
            <div class="time-line-subject">
              {{ item.subject }}
            </div>
            <span class="time-line-organizer">
              {{ item.organizer }}
            </span>
            <span class="time-line-organizerPhone">
              {{ item.organizerPhone }}
            </span>
          </div>
        </div>
        <div v-else class="time-line-item">
          <div class="time-line-time">
            {{ item.startText }}
          </div>
          <div class="time-line-dot" />
          <div v-if="item.endTime!==null" class="time-line-time-last">
            {{ item.endText }}
          </div>
          <div v-if="item.endTime!==null" class="time-line-dot-last" />
          <div class="time-line-buttom" @click="createMeeting(index)">
            <van-icon name="plus" />
          </div>
        </div>
      </ul>
    </div> -->
    <TimeLine
      ref="TimeLine"
      :date="currentDate"
      :room-id="roomId"
      :is-disabled="false"
      @createMeeting="createMeeting"
    />
    <van-popup
      v-model="showPopup"
      :overlay="false"
      position="right"
      :style="{ height: '100%',width:'100%' }"
    >
      <CreateMeeting
        v-if="showMeetingCreate"
        ref="CreateMeeting"
        :start="createStart"
        :end="createEnd"
        :room-id="roomId"
        :room-name="roomName"
        :advance-bookable-days="advanceBookableDays"
        @closeMeetingCreate="refresh"
      />
    </van-popup>
  </div>
</template>
<script>
import TimeLine from '@/components/TimeLine'
import CreateMeeting from '@/views/meeting/CreateMeeting'
import { getRoomMeetings } from '@/api/meetingroom'
import { timeFormat } from '@/utils/format'
import DatetimePicker from '@/components/vueHashCalendar'
export default {
  name: 'MeetingRoomReserve',
  components: { CreateMeeting, TimeLine, DatetimePicker },
  props: {
    roomId: {
      type: Number,
      default: null
    },
    roomName: {
      type: String,
      default: null
    },
    advanceBookableDays: {
      type: Number,
      default: 30
    },
    selectedDate: {
      type: String,
      default: null
    },
    showAdd: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      showPopup: false,
      showMeetingCreate: false,
      createStart: null,
      createEnd: null,
      meetingList: [],
      modelList: [],
      showList: [],
      currentDate: '',
      timeFormat
    }
  },
  watch: {
    selectedDate: {
      handler(val) {
        this.currentDate = new Date(val.replace(/-/g, '/'))
      },
      immediate: true
    }
  },
  mounted() {
    console.log('meetingRoomReserve')
    // console.log(this.selectedDate)
    // this.getRoomMeetings(this.roomId, new Date(this.selectedDate.replace(/-/g, '/')))
  },
  methods: {
    /**
     * @description: 获取该会议室指定时间的会议详情
     * @param {Number} roomId
     * @param {Date} date
     * @return void
     * @author: z22968
     */
    getRoomMeetings(roomId, date) {
      console.log('getRoomMeetings')
      getRoomMeetings(roomId, date).then(res => {
        if (res.resultCode === 200 && res.data.roomId) {
          this.meetingList = res.data.meetingList
          this.handleMeetingList()
        } else {
          this.$message({
            message: '获取会议列表失败！',
            type: 'error'
          })
        }
      })
    },
    handleMeetingList() {
      if (this.meetingList.length === 0) {
        var begin = new Date()
        begin.setHours(0)
        begin.setMinutes(0)
        begin.setSeconds(0)
        var end = new Date()
        end.setHours(23)
        end.setMinutes(59)
        end.setSeconds(0)
        this.showList.push({
          'id': null,
          'startText': '00:00',
          'endText': '23:59',
          'startTime': begin.getTime(),
          'endTime': end.getTime()
        })
      }
      for (let i = 0; i < this.meetingList.length; i++) {
        const element = this.meetingList[i]
        const tmpCurItem = JSON.parse(JSON.stringify(element))
        // console.log(new Date(element.startTime).getTime())
        // console.log(new Date().getTime())
        if (i === 0 && new Date(element.startTime).getTime() > new Date().getTime()) {
          this.showList.push({
            'id': null,
            startText: this.formatDate(new Date()),
            endText: this.formatDate(new Date(element.startTime)),
            'startTime': new Date(),
            'endTime': new Date(element.startTime)
          })
        }
        tmpCurItem.startText = this.formatDate(new Date(element.startTime))
        tmpCurItem.endText = this.formatDate(new Date(element.endTime))

        this.showList.push(tmpCurItem)
        var curEndDate = element.endTime
        // 不是最后一个的情况下
        if (i + 1 < this.meetingList.length) {
          var nextEndDate = this.meetingList[i + 1].startTime
          // 判断与后一个会议是否相连
          // 若不相连则在中间添加一个空对象
          if (curEndDate < nextEndDate) {
            var tmp = {
              'id': null,
              'startTime': curEndDate,
              'startText': this.formatDate(new Date(curEndDate)),
              'endTime': null,
              'endText': null
            }
            this.showList.push(tmp)
          }
        } else {
          var tmpDate = new Date(element.endTime)
          tmpDate.setHours(23)
          tmpDate.setMinutes(59)
          tmpDate.setSeconds(0)
          if (curEndDate < tmpDate.getTime()) {
            this.showList.push({
              'id': null,
              'startText': this.formatDate(new Date(curEndDate)),
              'endText': '23:59',
              'startTime': curEndDate,
              'endTime': tmpDate
            })
          }
        }
      }
    },
    formatDate(date) {
      var hour = date.getHours()
      var minutes = date.getMinutes()
      hour = hour < 10 ? '0' + hour : hour
      minutes = minutes < 10 ? '0' + minutes : minutes
      return hour + ':' + minutes
    },
    createMeeting(item) {
      this.createStart = item.startTime
      this.createEnd = item.endTime
      console.log('remove meetingReserve')
      this.$emit('removeEventListener')
      this.showPopup = true
      this.showMeetingCreate = true
    },
    refresh(needRefresh) {
      console.log('add meetingReserve', needRefresh)
      this.$emit('addEventListener')
      this.showPopup = false
      if (typeof needRefresh === 'boolean' && needRefresh) { // 创建回来返回会议室列表页面
        this.$emit('close', true)
      }
      setTimeout(() => {
        this.showMeetingCreate = false
      }, 300)
    },
    handleDateChange(val) {
      this.currentDate = new Date(val)
    }
  }
}
</script>
<style lang='scss' scoped>
.meeting-container{
  position: absolute;
  top: 0;
  bottom: 0px;
  left: 0;
  right: 0;
  z-index: 99;
  background-color: white;
}
.meeting-room-reserve-box{
  width: 100%;
  height: 100%;
}
.meeting-room-reserve-box .van-cell .svg-icon{
  width: 1.15em;
  height: 1.15em;
}
.mini-square{
    display:inline-block;
    width:9px;height:9px;
}
.mini-square:not(.mini-square:first-child){
    margin-left:5px;
}
.mini-text{
    margin-left:3px;
}
.square-used{
    background: white;
    border: 1px solid #FB3A4D;
}
.square-free{
    background: #D8D8D8;
}
.square-choose{
    background: #4465F2;
    border: 1px solid #4465F2;
}
.time-line-box{
  // padding-top: 15px;
  // padding-bottom: 15px;
  background-color: white;
  .time-line-item{
    border-left: 1px solid #333;
    min-height: 2.5rem;
    margin-left: 5rem;
    position: relative;
    padding: .3rem 1.5rem .3rem 1rem;
    .time-line-time{
      position: absolute;
      top: -0.5rem;
      left: -3.5rem;
      height: 1rem;
      border-radius: 0.5rem;
    }
    .time-line-dot{
      position: absolute;
      top: -0.5rem;
      left: calc( -0.5rem - 0.5px);
      height: 1rem;
      border-radius: 0.5rem;
      width: 1rem;
      height: 1rem;
      background-color: #4465F2;
    }
    .time-line-time-last{
      position: absolute;
      bottom: -0.5rem;
      left: -3.5rem;
      height: 1rem;
      border-radius: 0.5rem;
    }
    .time-line-dot-last{
      position: absolute;
      bottom: -0.5rem;
      left: calc( -0.5rem - 0.5px);
      height: 1rem;
      border-radius: 0.5rem;
      width: 1rem;
      height: 1rem;
      background-color:  #4465F2;
    }
    .time-line-buttom{
      color: #333333;
      width: 100%;
      height: 4rem;
      padding: 1rem 1rem;
      // background-color: rgb(70, 167, 197);
      border:1px rgb(238, 46, 46) dashed;
      border-radius: 5px;
      font-size: 2rem;
      text-align: center;
    }
    .time-line-info{
      color: #333333;
      background-color: rgb(163, 234, 255);
      padding: .6rem 1rem;
      border-radius: 5px;
      word-wrap: break-word;
      .time-line-subject{
        font-size: 1rem;
        font-weight: 600;
        margin-bottom: .2rem;
      }
      .time-line-organizer{
        font-size: .8rem;
        margin-right: .4rem;
      }
      .time-line-organizerPhone{
        font-size: .8rem;
      }
    }
  }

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
  border-bottom:10px solid #F2F3F5;
}
</style>
