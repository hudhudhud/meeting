<template>
  <section class="full-height bg-white">
    <div class="week flex-align-center">
      <div style="width: 56px;height: 100%;flex-shrink: 0" />
      <van-swipe
        :key="timeRadom"
        ref="swiper"
        :show-indicators="false"
        :initial-swipe="1"
        :loop="true"
        :duration="200"
        @change="swiperChange"
      >
        <van-swipe-item
          v-for="(weekDays, ind) of fullThreeWeeks"
          :key="ind"
        >
          <div class="week-content">
            <div
              v-for="(item, i) of weekDays"
              :key="i"
              class="week-item flex-columns-center"
              :class="{istoday: isToday(item.date),active: currentDate.getTime() === item.date.getTime(), gray: isBeforeToday(item.date)}"
              @click="handleDateClick(item.date)"
            >
              <span class="week-item-label">{{ item.label }}</span>
              <span class="week-item-date flex-center">{{ item.day }}</span>
            </div>
          </div>
        </van-swipe-item>
      </van-swipe>
    </div>
    <!-- <div class="week">
      <div :class="{'date-month':!isShowWeekView}" @click="handleShowChange(true)">
        <DatetimePicker
          :default-datetime="currentDate"
          :visible="true"
          :mark-date="[{color: '#D8D8D8',date: markDateList}]"
          :mark-type="'dot'"
          :is-show-arrow="false"
          :is-show-action="false"
          :picker-type="'date'"
          :is-show-week-view="isShowWeekView"
          :scroll-change-date="true"
          @change="dateChange"
          @showchange="handleShowChange"
          @slidechange="handleSlideChange"
        />
      </div>
    </div> -->
    <div class="day-content">
      <TimeLineCalendar
        ref="timeLineCalendar"
        :query="meetingQuery"
        :query-days="1"
        :is-disabled="false"
        @createMeeting="v => this.$emit('createMeeting', v)"
        @goDetail="id => $emit('goDetail', id)"
      />
    </div>
  </section>
</template>
<script>
// import DatetimePicker from '@/components/vueHashCalendar'
import TimeLineCalendar from '@/components/TimeLineCalendar'
import moment from 'moment'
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
  name: 'Day',
  components: {
    // DatetimePicker,
    TimeLineCalendar
  },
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
      currentDate: new Date(),
      // isShowWeekView: true,
      // markDateList: [],
      // weekSlide: 0,
      // monthSlide: 0,
      // dateList: [],
      fullThreeWeeks: [],
      timeRadom: Date.now()
    }
  },
  computed: {
    meetingQuery() {
      const begin = new Date(moment(this.currentDate).format('YYYY/MM/DD 00:00:00'))
      const end = new Date(moment(this.currentDate).format('YYYY/MM/DD 23:59:59'))
      const res = {
        begin,
        end,
        userIds: this.provideData.userIds,
        roomIds: this.provideData.roomIds,
        detail: false
      }
      console.log('meetingQuery...1', begin, end)
      return res
    }
  },
  watch: {
    date: {
      handler(val) {
        this.currentDate = new Date(moment(val).format('YYYY/MM/DD'))
        const beforeCurrent = moment(this.currentDate).subtract(7, 'days')._d
        const afterCurrent = moment(this.currentDate).add(7, 'days')._d
        this.fullThreeWeeks = [
          this.calcWeekDays(beforeCurrent),
          this.calcWeekDays(this.currentDate),
          this.calcWeekDays(afterCurrent)
        ]
        console.log('date...change', this.currentDate.getTime())
      },
      immediate: true
    }
  },
  methods: {
    calcWeekDays(date) {
      const day = date.getDay() // 获取星期
      const start = moment(date).subtract(day, 'days')._d // 取到周日日期
      const res = new Array(7).fill(true).map((it, i) => {
        const date = moment(start).add(i, 'days')._d
        const times = date.getTime()
        return {
          date,
          times,
          day: date.getDate(),
          month: date.getMonth(),
          year: date.getFullYear(),
          week: date.getDay(),
          label: Week[date.getDay()]
        }
      })
      return res
    },
    handleDateClick(date) {
      this.currentDate = date
      this.provideData.setCurrentDate(this.currentDate)
    },
    // 横向滑动切换周
    swiperChange(index) {
      const preIndex = 1
      if (preIndex - index === 1 || index - preIndex > 1) {
        // 左移
        this.currentDate = moment(this.currentDate).subtract(7, 'days')._d
        this.provideData.setCurrentDate(this.currentDate)
      } else {
        // 右移
        this.currentDate = moment(this.currentDate).add(7, 'days')._d
        this.provideData.setCurrentDate(this.currentDate)
      }
      this.$nextTick(() => {
        this.timeRadom = Date.now()
      })
    },
    isToday(date) {
      return date.getTime() === new Date(new Date().setHours(0, 0, 0, 0)).getTime()
    },
    isBeforeToday(date) {
      return date.getTime() < new Date(new Date().setHours(0, 0, 0, 0)).getTime()
    }
  }
}
</script>
<style scoped lang="scss">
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
@import '@/styles/variables.scss';
$week-bar-height: 60px;
.week {
  position:fixed;
  top: $calendar-header-height;
  width: 100%;
  box-sizing: border-box;
  box-shadow: 0 5px 5px rgba(0,0,0, 0.1);
  background-color: #fff;
  z-index: 2;
  height: $week-bar-height;
  user-select: none;
  .van-swipe {
    flex-grow: 1;
  }
  .week-content {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    overflow: hidden;
    display: flex;
  }
  .week-item {
    width: calc(100% / 7);
    flex-grow: 1;
    flex-shrink: 0;
    color: #00040A;
    .week-item-label {
      font-size: 13px;
      padding-top: 4px;
    }
    .week-item-date {
      margin-top: 3px;
      font-size: 17px;
      width: 25px;
      height: 25px;
      border-radius: 50%;
    }
    &.istoday {
      .week-item-date {
        color:#316AF6;
      }
    }
    &.active {
      .week-item-date {
        background-color:#B2B2B2;
        color: #00040A;
      }
      &.istoday {
        color: #316AF6;
        .week-item-date {
          background-color:#316AF6;
          color: #fff;
        }
      }
      &.gray {
        color: #828790;
        .week-item-date {
          background-color:#DFE0E3;
          color: #828790;
        }
      }
    }
    &.gray {
      color: #828790;
    }
  }
}
.day-content {
  padding-top: calc(#{$week-bar-height} + #{$calendar-header-height});
  height: 100%;
  box-sizing: border-box;
}
</style>
