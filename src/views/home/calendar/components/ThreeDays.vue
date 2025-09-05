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
          v-for="(threeDays, ind) of fullThreeDays"
          :key="ind"
        >
          <div class="week-content">
            <div
              v-for="(item, i) of threeDays"
              :key="i"
              class="week-item flex-columns-center"
              :class="{istoday: isToday(item.date), gray: isBeforeToday(item.date) }"
            >
              <span class="week-item-label">{{ item.label }}</span>
              <span class="week-item-date flex-center">{{ item.day }}</span>
            </div>
          </div>
        </van-swipe-item>
      </van-swipe>
    </div>
    <div class="day-content">
      <TimeLineCalendar
        ref="timeLineCalendar"
        :query="meetingQuery"
        :query-days="3"
        :is-disabled="false"
        @createMeeting="v => this.$emit('createMeeting', v)"
        @goDetail="id => $emit('goDetail', id)"
      />
    </div>
  </section>
</template>
<script>
import moment from 'moment'
import TimeLineCalendar from '@/components/TimeLineCalendar'
const Week = {
  0: '周日',
  1: '周一',
  2: '周二',
  3: '周三',
  4: '周四',
  5: '周五',
  6: '周六'
}
export default {
  name: 'ThreeDays',
  components: {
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
      fullThreeDays: [],
      timeRadom: Date.now()
    }
  },
  computed: {
    meetingQuery() {
      const begin = new Date(this.currentDate)
      const end = new Date(moment(this.currentDate).add(2, 'days')._d.setHours(23, 59, 59, 59))
      const res = {
        begin,
        end,
        userIds: this.provideData.userIds,
        roomIds: this.provideData.roomIds,
        detail: false
      }
      console.log('meetingQuery...2', res)
      return res
    }
  },
  watch: {
    date: {
      handler(val) {
        this.currentDate = new Date(moment(val).format('YYYY/MM/DD'))
        const beforeCurrent = moment(this.currentDate).subtract(3, 'days')._d
        const afterCurrent = moment(this.currentDate).add(3, 'days')._d
        this.fullThreeDays = [
          this.calcWeekDays(beforeCurrent),
          this.calcWeekDays(this.currentDate),
          this.calcWeekDays(afterCurrent)
        ]
      },
      immediate: true
    }
  },
  methods: {
    calcWeekDays(date) {
      const start = date
      const end = moment(date).add(3, 'days')._d
      const days = (end.getTime() - start.getTime()) / 1000 / 60 / 60 / 24
      const res = new Array(days).fill(true).map((it, i) => {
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
    // 横向滑动切换三日
    swiperChange(index) {
      const preIndex = 1
      if (preIndex - index === 1 || index - preIndex > 1) {
        // 左移
        console.log('swiperChange...左移')
        this.currentDate = moment(this.currentDate).subtract(3, 'days')._d
        this.provideData.setCurrentDate(this.currentDate)
      } else {
        // 右移
        console.log('swiperChange...右移')
        this.currentDate = moment(this.currentDate).add(3, 'days')._d
        this.provideData.setCurrentDate(this.currentDate)
      }
      this.$nextTick(() => {
        this.timeRadom = Date.now()
      })
    },
    isToday(day) {
      return day.getTime() === new Date(new Date().setHours(0, 0, 0, 0)).getTime()
    },
    isBeforeToday(date) {
      return date.getTime() < new Date(new Date().setHours(0, 0, 0, 0)).getTime()
    }
  }
}
</script>
<style scoped lang="scss">
@import '@/styles/variables.scss';
$week-bar-height: 50px;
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
    flex-grow: 1
  }
  .week-content {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    display: flex;
  }
  .week-item {
    width: calc(100% / 3);
    flex-grow: 1;
    flex-shrink: 0;
    .week-item-label {
      font-size: 13px;
      padding-top: 4px;
      color: #8E949F;
    }
    .week-item-date {
      margin-top: 2px;
      font-size: 20px;
      color: #00040A;
    }
    &.istoday {
      .week-item-label, .week-item-date{
        color:#316AF6;
      }
    }
    &.gray {
      .week-item-label, .week-item-date{
        color:#828790;
      }
    }
  }
}
.day-content {
  padding-top: calc(#{$week-bar-height} + #{$calendar-header-height});
  height: 100%;
  box-sizing: border-box;
}
</style>
