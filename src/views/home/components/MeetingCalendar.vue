<template>
  <div
    class="week-slider"
  >
    <div
      ref="mcalendar"
      class="sliders"
      @touchstart="touchstartHandle"
      @touchmove="touchmoveHandle($event,moveHandler)"
      @touchend="touchendHandle($event,endHandler)"
    >
      <div
        v-for="(item,index) in dateRanges"
        :key="index"
        class="slider"
        :class="'slider' + index"
        :style="getTransform()"
        @webkit-transition-end="onTransitionEnd()"
        @transitionend="onTransitionEnd()"
        @o-transition-end="onTransitionEnd()"
      >
        <calendar
          v-model="dateValue"
          :range="dateRanges[index]"
          :first-day-of-week="7"
        >
          <template
            v-slot:dateCell="props"
          >
            <div :class="props.data.isSelected ? 'is-selected' : ''">
              {{ handleslot(props.data.day) }}
            </div>
          </template>
        </calendar>
      </div>
    </div>

  </div>
</template>
<script>
import { Calendar } from 'element-ui'
import { timeFormat } from '@/utils/format'
import slidemixin from '@/views/slidemixin/slidemixin'

export default {
  name: 'MeetingCalendar',
  components: {
    Calendar
  },
  mixins: [slidemixin],
  data() {
    return {
      dateValue: new Date(),
      dateRanges: []
    }
  },
  watch: {
    dateValue(val) {
      // console.log('dateVale:' + timeFormat(new Date(val), 'yyyy/MM/dd'))
      //   console.log(this.dateRanges)
      this.$emit('selected', val)
    }
  },
  created() {
    this.initWeekDateRanges()
  },
  mounted() {

  },
  methods: {
    handleslot(value) {
      //   console.log('handleslot(value)')
      //   console.log(value)
      //   console.log(value === timeFormat(new Date(), 'yyyy/MM/dd'))
      if (value === timeFormat(new Date(), 'yyyy-MM-dd')) {
        return '今'
      } else {
        return value.split('-').slice(2).join('')
      }
    },
    // emitChangeEvent() {
    // //   const _this = this
    // //   _this.$emit('selectchange', this.value)
    //   console.log('emitChangeEvent')
    //   this.$emit('click', 'emitChangeEvent')
    // },
    initWeekDateRanges() {
      const today = new Date()
      const weekday = today.getDay()
      let sunday = today.setDate(today.getDate() - weekday)
      sunday = new Date(sunday)
      const dateRange1 = []
      dateRange1[0] = timeFormat(sunday, 'yyyy-MM-dd')
      let Saturday = sunday.setDate(sunday.getDate() + 6)
      Saturday = new Date(Saturday)
      dateRange1[1] = timeFormat(Saturday, 'yyyy-MM-dd')
      const dateRange0 = this.genWeekDateRange(-1, dateRange1)
      const dateRange2 = this.genWeekDateRange(1, dateRange1)

      this.dateRanges = []
      this.dateRanges.push(dateRange0)
      this.dateRanges.push(dateRange1)
      this.dateRanges.push(dateRange2)
    },
    genWeekDateRange(val, dateRange) {
      // val 为数字，前进一周或后退一周
      if (val > 0) {
        val = 1
      } else if (val < 0) {
        val = -1
      } else {
        return
      }
      const startDate = new Date(dateRange[0])
      let newStartDate = startDate.setDate(startDate.getDate() + val * 7)
      newStartDate = new Date(newStartDate)
      const endDate = new Date(dateRange[1])
      let newEndDate = endDate.setDate(endDate.getDate() + val * 7)
      newEndDate = new Date(newEndDate)
      const newRange = []
      newRange.push(timeFormat(newStartDate, 'yyyy-MM-dd'))
      newRange.push(timeFormat(newEndDate, 'yyyy-MM-dd'))
      //   this.dateRange = newRange
      return newRange
    //   this.dateRange[1] = timeFormat(newEndDate, 'yyyy-MM-dd')
    //   console.log(this.dateRange)
    },
    changeDateRanges(val) {
      let newRange = null
      if (val > 0) {
        val = 1
        // 左滑
        newRange = this.genWeekDateRange(val, this.dateRanges[2])
        this.dateRanges.push(newRange)
        this.dateRanges.shift()
      } else if (val < 0) {
        // 右滑
        val = -1
        newRange = this.genWeekDateRange(val, this.dateRanges[0])
        this.dateRanges.unshift(newRange)
        this.dateRanges.pop()
      } else {
        return
      }
    },
    moveHandler(direction, distance_x, distance_y, end_x, end_y) {
      const _this = this
      const dom = _this.$refs.mcalendar
      if (direction === 'left') {
        dom.style['transform'] = 'translateX(' + (distance_x) + 'px)'
      } else if (direction === 'right') {
        dom.style['transform'] = 'translateX(' + (distance_x) + 'px)'
      }
    },
    // startHandler(start_x, start_y) {
    //   console.log('startHandler')
    //   console.log(start_x)
    // },
    endHandler(direction, distance_x, distance_y, end_x, end_y) {
      const _this = this
      const dom = _this.$refs.mcalendar
      //   console.log('endHandler')
      //   console.log(distance_x)
      if (Math.abs(distance_x) > 50) {
        this.changeDateRanges(-distance_x)
      }
      //   console.log(this.dateRanges)
      dom.style['transform'] = 'translateX(' + (0) + 'px)'
    }
  }
}
</script>
<style scoped>
.el-calendar >>> .el-calendar__header {
    display: none;
}
.el-calendar >>> .el-calendar-table thead th{
    padding: 5px 0px;
    font-size: 13px;
}
.el-calendar >>> .el-calendar-table tr td:first-child {
    border-left:none;
}
.el-calendar >>> .el-calendar-table tr:first-child td {
    border-top:none;
}
.el-calendar >>> .el-calendar-table td{
    border-bottom:none;
    border-right: none;
}
.el-calendar >>> .el-calendar__body{
  padding:0;
}
.el-calendar >>> .el-calendar-table .el-calendar-day{
    height: auto;
    text-align: center;
}
.el-calendar >>> .el-calendar-table td .el-calendar-day{
    padding: 8px 0;
}
.el-calendar >>> .el-calendar-table td .el-calendar-day div{
    width: 27px;
    line-height: 27px;
    font-size: 15px;
    font-weight: 400;
    margin:0 auto;
}
.el-calendar >>> .el-calendar-table td.is-selected{
    background-color: initial;
}
.el-calendar >>> .el-calendar-table td .el-calendar-day .is-selected{
    background-color: #027AFF;
    border-radius: 50%;
    color: #ffffff;
}
.el-calendar >>> .el-calendar-table .el-calendar-day:hover{
    background-color: initial;
}
.week-slider{
    width: 100%; height: 85px; overflow: hidden; padding: 10px 0;
}
.sliders{
    position: relative;
    height: 100%;
}
.slider{
    height: 100%; width: 100%; display: flex; position: absolute; top: 0; left: 0; overflow: hidden;
}
.slider0{
    transform:translateX(-100%)
}
.slider2{
    transform:translateX(100%)
}
</style>
