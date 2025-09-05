<template>
  <section class="month-calendar full-height bg-white">
    <div
      class="week flex-align-center"
    >
      <div class="week-content">
        <div
          v-for="(key, i) of Object.keys(Week)"
          :key="i"
          class="week-item flex-center"
          :class="{active: currentDate.getDay() == key }"
        >
          <span class="week-item-label">{{ Week[key] }}</span>
        </div>
      </div>
    </div>
    <van-swipe
      :key="timeRadom"
      ref="swiper"
      class="day-content"
      :show-indicators="false"
      :initial-swipe="1"
      :loop="true"
      :duration="200"
      @change="swiperChange"
    >
      <van-swipe-item
        v-for="(monthDays, ind) of threeMonthDays"
        :key="ind"
        class="day-content-month-item"
      >
        <div
          v-for="(weekday, i) of monthDays"
          :key="i"
          class="week-item-days"
          :class="{active: isToday(new Date(weekday.year, weekday.month, weekday.day)), 'current-month': currentDate.getMonth() === weekday.month }"
          :style="{ 'height': itemHeight(ind) }"
        >
          <van-popover v-model="weekday.showPopover" trigger="click" :get-container="getPopContainer" :placement="getPlacement(i)">
            <template #reference>
              <span class="days-item-label flex-center">{{ weekday.day }}</span>
              <div v-for="(meeting, index) of meetingListByDay(weekday).slice(0, showCount)" :key="index" :style="meeting.style" class="days-item-meeting text-truncate">
                {{ meeting.subjectStr }}
              </div>
              <div v-if="meetingListByDay(weekday).length > showCount" class="more">还有{{ meetingListByDay( weekday).length - showCount }}项</div>
            </template>
            <div class="pop-list">
              <div>
                <div class="date-tip">
                  {{ moment(new Date(weekday.year, weekday.month, weekday.day)).format('MM月DD日') }}
                  {{ '星期' + Week[new Date(weekday.year, weekday.month, weekday.day).getDay()] }}
                </div>
                <div class="list">
                  <div
                    v-for="(meeting, index) of meetingListByDay(weekday)"
                    :key="index"
                    class="meeting-item flex-start"
                    @click="goDetail(meeting, weekday)"
                  >
                    <div :style="meeting.listStyle" class="meeting-item-dot" />
                    <div class="">
                      <div class="text-truncate meeting-item-subject">{{ meeting.subjectStr }}</div>
                      <div class="time-line">{{ meeting.startShow }} - {{ meeting.endShow }}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="flex-columns-center">
                <van-empty v-if="!meetingListByDay(weekday).length" :description="isOverToday(weekday)? '暂无日程':'无日程'" />
                <van-button v-if="isOverToday(weekday)" type="info" size="small" @click="createMeeting(weekday)">新建日程</van-button>
              </div>
            </div>
          </van-popover>
        </div>
      </van-swipe-item>
    </van-swipe>
  </section>
</template>
<script>
import moment from 'moment'
import { getSommebodyMeetings } from '@/api/meeting'
import colors from '@/utils/colors'
const Week = {
  0: '日',
  1: '一',
  2: '二',
  3: '三',
  4: '四',
  5: '五',
  6: '六'
}
export default {
  name: 'Month',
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
      moment,
      colors,
      Week,
      currentDate: new Date(),
      weekStartIndex: 0, // 日历第一天星期名称的index
      calendarDaysTotalLength: 42, // 日历表展示的总天数  默认6行7列，也可能是5行
      meetingList: [],
      weekdays: [],
      threeMonthDays: [],
      showCount: 3, // 最多显示三个会议
      timeRadom: Date.now()
    }
  },
  computed: {
    meetingQuery() {
      const res = {
        userIds: this.provideData.userIds,
        roomIds: this.provideData.roomIds,
        detail: false
      }
      console.log('meetingQuery...3', res)
      return res
    }
  },
  watch: {
    date: {
      handler(val) {
        this.currentDate = new Date(moment(val).format('YYYY/MM/DD'))
        this.weekdays = []
        this.weekdays = this.calculateCalendarOfMonth(this.currentDate.getFullYear(), this.currentDate.getMonth())
        const beforeCurrent = moment(this.currentDate).subtract(1, 'months')._d
        const afterCurrent = moment(this.currentDate).add(1, 'months')._d
        this.threeMonthDays = [
          this.calculateCalendarOfMonth(beforeCurrent.getFullYear(), beforeCurrent.getMonth()),
          this.weekdays,
          this.calculateCalendarOfMonth(afterCurrent.getFullYear(), afterCurrent.getMonth())
        ]
        this.getMeeting()
      },
      immediate: true
    },
    meetingQuery: {
      handler(val) {
        this.getMeeting()
      },
      immediate: true
    }
  },
  methods: {
    // 按月获取会议数据
    getMeeting() {
      this.meetingList = []
      if (!this.meetingQuery.userIds.length && !this.meetingQuery.roomIds.length) {
        return
      }
      console.log('getMeeting...')
      const beginItem = this.weekdays[0]
      const endItem = this.weekdays[this.weekdays.length - 1]
      const begin = new Date(beginItem.year, beginItem.month, beginItem.day).setHours(0, 0, 0, 0)
      const end = new Date(endItem.year, endItem.month, endItem.day).setHours(23, 59, 59, 59)
      getSommebodyMeetings({
        begin,
        end,
        ...this.meetingQuery
      }).then(res => {
        const list = []
        // 跨天情况处理
        res.data.forEach(it => {
          const startDate = new Date(it.startTime)
          const endDate = new Date(it.endTime)
          if (startDate.getDate() !== endDate.getDate()) {
            let newItem = { ... it }
            newItem.endTime = new Date(it.startTime).setHours(23, 59, 59, 59)
            list.push(newItem)
            newItem = { ... it }
            newItem.startTime = new Date(it.endTime).setHours(0, 0, 0, 0)
            list.push(newItem)
          } else {
            list.push(it)
          }
        })
        list.forEach(it => {
          let colorIndex = this.provideData.subscribed.find(item => it.userId === item.id)?.colorIndex
          it.style = ''
          if (it.room) {
            it.subjectStr = it.username + ',已预定'
          } else if (this.$store.getters.id === it.userId) {
            it.subjectStr = it.subject
            colorIndex = null
            it.isOrganizer = true
          } else {
            it.subjectStr = it.username + ',忙碌'
          }
          if (typeof colorIndex === 'number' && this.colors[colorIndex]) {
            it.style = `background-color:${this.colors[colorIndex].meetingBackgroundColor};color: ${this.colors[colorIndex].color};border-left: 2px solid ${this.colors[colorIndex].borderColor};`
            it.listStyle = `background-color:${this.colors[colorIndex].color};`
          }
          if (it.endTime <= Date.now()) {
            it.style += 'opacity: 0.5'
          }
          it.startShow = moment(it.startTime).format('HH:mm')
          it.endShow = moment(it.endTime).format('HH:mm')
        })
        this.meetingList = list
      })
    },
    // 获取日期对应的会议列表
    meetingListByDay(item) {
      const sTimes = new Date(item.year, item.month, item.day).getTime()
      const eTimes = new Date(item.year, item.month, item.day).setHours(23, 59, 59, 59)
      return this.meetingList.filter(it => {
        // it.startTime && it.endTime
        if (it.startTime > eTimes || it.endTime < sTimes) {
          return false
        }
        return true
      })
    },
    // 计算每个月的日历
    calculateCalendarOfMonth(year = new Date().getFullYear(), month = new Date().getMonth()) {
      const calendarOfCurrentMonth = []

      const lastMonthYear = month === 0 ? year - 1 : year// 上个月的年份
      const lastMonth = month === 0 ? 11 : month - 1// 上个月的月份
      const nextMonthYear = month === 11 ? year + 1 : year// 下个月的年份
      const nextMonth = month === 11 ? 0 : month + 1// 下个月的月份

      // 如果当月第一天不是指定的开始星期名称，则在前面补齐上个月的日期
      let dayOfWeek = this.getDayOfWeek(year, month)
      const lastMonthDays = this.daysOfMonth(year)[lastMonth]// 上个月的总天数
      if (dayOfWeek < this.weekStartIndex) {
        dayOfWeek = 7 - this.weekStartIndex + dayOfWeek
      } else {
        dayOfWeek -= this.weekStartIndex
      }
      for (let i = 0; i < dayOfWeek; i++) {
        calendarOfCurrentMonth.push({
          year: lastMonthYear,
          month: lastMonth,
          day: lastMonthDays - (dayOfWeek - 1 - i),
          showPopover: false
        })
      }

      // 当月日期
      for (let i = 0; i < this.daysOfMonth(year)[month]; i++) {
        calendarOfCurrentMonth.push({
          year: year,
          month: month,
          day: i + 1,
          showPopover: false
        })
      }

      // 在日历后面填充下个月的日期，补齐6行7列
      let fillDays = this.calendarDaysTotalLength - calendarOfCurrentMonth.length
      if (fillDays >= 7) {
        fillDays = fillDays - 7
      }
      for (let i = 0; i < fillDays; i++) {
        calendarOfCurrentMonth.push({
          year: nextMonthYear,
          month: nextMonth,
          day: i + 1,
          showPopover: false
        })
      }

      return calendarOfCurrentMonth
    },
    // 获取月份某一天是星期几
    getDayOfWeek(year = new Date().getFullYear(), month = new Date().getMonth(), day = 1) {
      const dayOfMonth = new Date(year, month, day) // 获取当月的第day天
      const dayOfWeek = dayOfMonth.getDay() // 判断第day天是星期几(返回[0-6]中的一个，0代表星期天，1代表星期一)
      return dayOfWeek
    },
    daysOfMonth(year) {
      return [31, 28 + this.isLeap(year), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    },
    // 判断是否为闰年
    isLeap(year) {
      return year % 4 === 0 ? (year % 100 !== 0 ? 1 : (year % 400 === 0 ? 1 : 0)) : 0
    },
    // 去详情页
    goDetail(meeting, weekday) {
      if (meeting.isOrganizer) {
        this.$emit('goDetail', meeting.id)
        weekday.showPopover = false
      }
    },
    // 创建会议
    createMeeting(weekday) {
      let startTime = new Date(weekday.year, weekday.month, weekday.day)
      let endTime = null
      if (this.isToday(startTime)) { // 今天设置会议时间为当前时间
        startTime = new Date(weekday.year, weekday.month, weekday.day, new Date().getHours(), new Date().getMinutes())
        endTime = new Date(weekday.year, weekday.month, weekday.day, new Date().getHours(), new Date().getMinutes() + 30)
      } else { // 非今天设置会议时间为9点
        startTime = new Date(weekday.year, weekday.month, weekday.day, 9)
        endTime = new Date(weekday.year, weekday.month, weekday.day, 9, 30)
      }
      this.$emit('createMeeting', { startTime, endTime })
      weekday.showPopover = false
    },
    // 横向滑动切换月
    swiperChange(index) {
      const preIndex = 1
      console.log('swiperChange index...', index)
      if (preIndex - index === 1 || index - preIndex > 1) {
        // 左移
        console.log('swiperChange...左移')
        this.currentDate = moment(this.currentDate).subtract(1, 'months')._d
        this.provideData.setCurrentDate(this.currentDate)
      } else {
        // 右移
        console.log('swiperChange...右移')
        this.currentDate = moment(this.currentDate).add(1, 'months')._d
        this.provideData.setCurrentDate(this.currentDate)
      }
      this.$nextTick(() => {
        this.timeRadom = Date.now()
      })
    },
    // 获取当前月份对应的日期高度
    itemHeight(index) {
      return `calc((100vh - 140px) / ${this.threeMonthDays[index].length / 7})`
    },
    // 弹窗定位
    getPlacement(i) {
      if ((i + 1) % 7 === 1 || (i + 1) % 7 === 2) {
        return 'right'
      }
      if ((i + 1) % 7 === 6 || (i + 1) % 7 === 0) {
        return 'left'
      }
      return (i + 1) / 7 > 2 ? 'top' : 'bottom'
    },
    // 弹窗挂载容器
    getPopContainer() {
      return document.querySelector('.month-calendar')
    },
    // 是否大于今天
    isOverToday(weekday) {
      return new Date(weekday.year, weekday.month, weekday.day).getTime() >= new Date().setHours(0, 0, 0, 0)
    },
    // 是否今天
    isToday(day) {
      return day.getTime() === new Date(new Date().setHours(0, 0, 0, 0)).getTime()
    }
  }
}
</script>
<style scoped lang="scss">
@import '@/styles/variables.scss';
$week-bar-height: 30px;
.week {
  position:fixed;
  top: $calendar-header-height;
  width: 100%;
  box-sizing: border-box;
  justify-content: space-between;
  background-color: #fff;
  z-index: 10;
  overflow: hidden;
  height: $week-bar-height;
  user-select: none;
  z-index: 1;
  .week-content {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    overflow: hidden;
    display: flex;
    border-bottom: 1px solid #F5F5F5;
  }
  .week-item {
    text-align: center;
    width: calc(100% / 7);
    flex-grow: 1;
    flex-shrink: 0;
    .week-item-label {
      font-size: 13px;
      padding-top: 4px;
    }
    &.active {
      color: #316AF6;
    }
  }
}
.day-content {
  padding-top: calc(#{$week-bar-height} + #{$calendar-header-height});
  // overflow: hidden;
  height: 100%;
  box-sizing: border-box;
  width: 100%;
  transition: transform 0.1s linear;
  .day-content-month-item {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    height: 100%;
    flex-shrink: 0;
  }
  .week-item-days {
    // border-top: 1px solid #EAE9E9;
    text-align: center;
    width: calc(100% / 7);
    height: calc((100vh - 130px) / 6);
    flex-grow: 1;
    flex-shrink: 0;
    color: #BDBCBC;
    padding: 0 2px;
    box-sizing: border-box;
    .van-popover__wrapper {
      width: 100%;
      height: 100%;
    }
    .days-item-label {
      font-size: 13px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      margin: auto;
      margin-bottom: 5px;
    }
    .more {
      font-size: 10px;
      color: #A9A9A9;
      padding: 0 2px;
      margin-top: 4px;
    }
    &.current-month {
      color: #000;
    }
    .days-item-meeting {
      margin-bottom: 3px;
      font-size: 10px;
      border-left: 2px solid #027AFF;
      color: #027AFF;
      background-color:#F6F7FB;
      padding: 1px 0 1px 5px;
      text-align: left;
    }
    &.active {
      color: #316AF6;
      .days-item-label {
        background-color: #027AFF;
        color: #fff;
      }
      .days-item-meeting {
        font-weight: bold;
      }
    }
  }
}
.pop-list {
  width:100%;
  padding: 10px 15px;
  box-sizing: border-box;
  .date-tip {
    margin-bottom: 10px;
  }
  .list {
    max-height: 300px;
    overflow: auto;
  }
  .meeting-item {
    font-size: 12px;
    margin: 8px 0;
    .meeting-item-dot {
      width: 5px;
      height: 5px;
      border-radius: 1px;
      background-color: #027AFF;
      margin-right: 5px;
      flex-shrink: 0;
      margin-top: 4px;
    }
    .meeting-item-subject {
      max-width: 200px;
    }
    .time-line {
      margin:2px 0;
    }
  }
}
</style>
<style lang="scss">
.month-calendar {
  .van-popup {
    // left:0 !important;
    // right: 0 !important;
    // border: 1px solid #EDEDED;
    box-sizing: border-box;
    box-shadow: 0 5px 5px rgba(0, 0, 0, 0.2),0 -5px 5px rgba(0, 0, 0, 0.2);
    .van-popover__content {
      // width: 100vw !important;
      background: #fff;
      box-shadow: unset;
    }
    .van-popover__arrow {
      color:#fff;
    }
    .van-empty {
      padding: 0;
      .van-empty__image {
        width: 80px;
        height: 80px;
      }
    }
  }
}
</style>
