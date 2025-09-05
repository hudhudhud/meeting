<template>
  <div ref="timeLineBox" class="time-line-box" :style="{'height':height}">
    <div class="time">
      <div ref="timeLine" class="time-line">
        <div class="time-line-time-box">
          <div v-for="(item,index) in modelList" :key="'showList'+index" class="time-line-time-div">
            <div class="time-line-time">{{ item.time }}</div>
          </div>
          <div class="time-line-text-start select-time" :class="{red:isBusy}">{{ selectStartTime }}</div>
          <div class="time-line-text-end select-time" :class="{red:isBusy}">{{ selectEndTime }}</div>
        </div>
        <div class="time-line-text-box">
          <div v-for="(item,index) in modelList" :id="'text'+item.key" :key="'text'+index" :ref="'text'+ item.key" class="time-line-text-div">
            <div v-if="item.text!==''" class="time-line-text" />
          </div>
          <div class="day-box" style="position: absolute; top: 0; left: 0;width: 100%;height: 100%;">
            <!-- 按日展示会议 -->
            <div
              v-for="(day, i) in Object.keys(showListByDay)"
              :key="i"
              :data-day="day"
              :style="{height: '100%' ,width: 100 / queryDays + '%', position: 'absolute', top: 0, left: 100*i / queryDays + '%' }"
              class="day-box_meeting">
              <div v-for="(item,index) in showListByDay[day]" :key="'info'+index" :class="'meeting-box '+ item.class" :style="item.style" @click.stop="goDetail(item)">
                <div :class="'meeting-inner-box'" :style="item.innerStyle">
                  <div :class="'meeting-title '">
                    <div style="white-space: nowrap;">
                      {{ item.subject }}
                    </div>
                  </div>
                  <div v-if="item.isShowInfo" :class="'meeting-info'">
                    {{ item.name }} {{ item.phone }}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="showTimeLine" class="time-line-current" :style="currentTimeLineStyle" />
          <div v-if="showAreaSelect" class="time-area-select" :class="{red:isBusy}" @click.stop="createMeeting">
            <div class="top" />
            <div class="bottom" />
            <div class="create-bottom-item">
              添加会议
            </div>
          </div>
        </div>
      </div>
    </div>
    <MyLoading v-model="showLoading" />
  </div>
</template>
<script>
import { getSommebodyMeetings } from '@/api/meeting'
import { timeFormat } from '@/utils/format'
import colors from '@/utils/colors'
import moment from 'moment'
const unitMinutes = 30
const unitTimes = (unitMinutes * 60 * 1000) // 单位毫秒
const unitHeight = 30 // 单位高度，30高度，30*60*1000毫秒
const perTimesHeight = unitHeight / unitTimes
export default {
  props: {
    query: {
      type: Object,
      default() {
        return {}
      }
    },
    queryDays: {
      type: Number,
      default: 3
    },
    height: {
      type: String,
      default: 'calc(100%)'
    },
    width: {
      type: String,
      default: undefined
    },
    title: {
      type: String,
      default: undefined
    },
    showAdd: {
      type: Boolean,
      default: false
    }
  },
  inject: ['provideData'],
  data() {
    return {
      colors,
      showLoading: false,
      modelList: [],
      showListByDay: {},
      // 单位px
      timeQuantamHeight: 60,
      // 会议box宽度
      timeLineBoxWidth: 80,
      currentDate: new Date(),
      scrollTo: null,
      meetingList: [],
      currentTimeLineStyle: '',
      selectStartTime: '',
      selectEndTime: '',
      showAreaSelect: false,
      showTimeLine: false,
      isBusy: false
    }
  },
  computed: {
    queryIsOneDay() {
      return this.queryDays === 1
    },
    timeAreaWidth() {
      return 100 / this.queryDays + '%'
    }
  },
  watch: {
    /*  begin,
        end,
        userIds: this.userIds,
        roomIds: this.roomIds,
        detail: false
    */
    query: {
      handler(val) {
        try {
          this.showListByDay = {}
          this.currentDate = this.query.begin
          const nowTimes = new Date().setHours(0, 0, 0, 0)
          const startTimes = new Date(timeFormat(this.query.begin, 'yyyy/MM/dd')).getTime()
          const endTimes = new Date(timeFormat(this.query.end, 'yyyy/MM/dd')).getTime()
          if (startTimes <= nowTimes && endTimes >= nowTimes) {
            this.showTimeLine = true
          } else {
            this.showTimeLine = false
          }
          this.initTimeLine()
          if (endTimes < nowTimes) {
            this.showAreaSelect = false
            this.selectStartTime = ''
            this.selectEndTime = ''
          } else {
            this.showAreaSelect = true
            this.selectStartTime = ''
            this.selectEndTime = ''
          }
          if (this.query.userIds.length || this.query.roomIds.length) {
            this.getMeetings()
          }
          for (let i = 0; i < this.queryDays; i++) {
            const date = moment(this.query.begin).add(i, 'days')._d
            this.showListByDay[date] = []
          }
          this.initshowList()
        } catch (error) {
          console.error(error)
          this.showLoading = false
        }
      },
      deep: true,
      immediate: true
    },
    showAdd: {
      handler(val) {
        this.showAreaSelect = val
        if (!val) {
          this.selectStartTime = ''
          this.selectEndTime = ''
        }
      },
      immediate: true
    },
    showAreaSelect(val) {
      this.$emit('update:showAdd', val)
    }
  },
  created() {
    this.timeQuantamHeight = 30
    this.timeLineBoxWidth = 56 - 2.5
    this.showAreaSelect = true
  },
  mounted() {
    // 点击定位时间选择框
    document.querySelector('.time-line-text-box').addEventListener('click', (e) => {
      if (this.showAreaSelect) {
        this.$nextTick(() => {
          const disY = e.clientY - document.querySelector('.time-line-text-box').offsetTop - document.querySelector('.time-line-box').offsetTop + document.documentElement.scrollTop
          if (!this.queryIsOneDay) {
            if (e.target.classList.contains('day-box_meeting')) {
              this.currentDate = new Date(e.target.getAttribute('data-day'))
            } else {
              this.currentDate = new Date(Object.keys(this.showListByDay)[0])
            }
          }
          this.rePositionSelectArea(disY, false)
        })
      }
    })
  },
  methods: {
    /**
     * @description: 获取会议列表
     */
    getMeetings() {
      // this.showLoading = true
      getSommebodyMeetings(this.query).then(res => {
        try {
          // 跨天情况处理
          // eslint-disable-next-line prefer-const
          let list = []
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
          this.meetingList = list
          this.showListByDay = {}
          if (this.queryIsOneDay) {
            this.handleMeetingList(this.query.begin, moment(this.query.begin).isSameOrAfter(new Date(), 'day'))
          } else {
            for (let i = 0; i < this.queryDays; i++) {
              const date = moment(this.query.begin).add(i, 'days')._d
              this.handleMeetingList(date, i === 0 && moment(date).isSameOrAfter(new Date(), 'day'))
            }
          }
        } catch (error) {
          console.error('timeline error...', error)
          this.showLoading = false
        }
      }).finally(() => {
        this.showLoading = false
      })
    },
    initDetail() {
      var currentDetail = null
      for (let i = 0; i < this.meetingList.length; i++) {
        const element = this.meetingList[i]
        // console.log('startTime:' + new Date(this.meetingList[i].startTime))
        // console.log('endTime:' + new Date(this.meetingList[i].endTime))
        var nowDate = new Date().getTime()
        if (element.startTime < nowDate && nowDate <= element.endTime) {
          currentDetail = i
          break
        }
        // 第一个起始时间 >= 当前时间的
        if (element.startTime >= nowDate) {
          currentDetail = i
          break
        }
      }
      if (currentDetail !== null) {
        // this.$emit('getDetail', currentDetail)
        // this.$emit('scrollTo', this.showList[currentDetail].top)
      }
    },
    initshowList() {
      this.modelList = []
      var first = 0
      var last = 24
      for (let i = first; i < last;) {
        var tmp =
        {
          key: i,
          time: this.valueToTime(i),
          text: ''
        }
        this.modelList.push(tmp)
        i += 0.5
      }

      const startTime = (new Date(timeFormat(this.currentDate, 'yyyy/MM/dd'))).getTime()
      if (timeFormat(this.currentDate, 'yyyy/MM/dd') === timeFormat((new Date()), 'yyyy/MM/dd')) {
        // 今天
        this.currentTimeLineStyle = `top:${(Date.now() - startTime) * unitHeight / unitTimes}px;width: ${this.timeAreaWidth}`
      }
    },
    handleMeetingList(date, needSelectArea = false) {
      let list = []
      list = this.meetingList.filter(it => {
        var queryStart = date.setHours(0, 0, 0, 0)
        var queryEnd = date.setHours(23, 59, 59, 59)
        if (it.startTime > queryEnd || it.endTime < queryStart) {
          return false
        }
        return true
      })
      if (!this.showListByDay[date]) {
        this.$set(this.showListByDay, date, [])
      }
      for (let i = 0; i < list.length; i++) {
        const element = list[i]
        var meetingStart = new Date(element.startTime).setHours(0, 0, 0, 0)
        var queryStart = date.setHours(0, 0, 0, 0)
        var meetingEnd = new Date(element.endTime).setHours(23, 59, 59, 59)
        var queryEnd = date.setHours(23, 59, 59, 59)
        // 跨天控制在当天内
        if (queryStart > meetingStart) {
          element.startTime = queryStart
        }
        if (meetingEnd > queryEnd) {
          element.endTime = queryEnd
        }
        var tmpMeeting = {
          id: element.id,
          subject: '',
          name: element.organizer,
          phone: element.organizerPhone,
          style: '',
          // style: this.generateStyle(new Date('2020/01/10 8:00:00'), new Date('2020/01/10 10:30:00')),
          status: this.getStatus(element.startTime, element.endTime),
          class: '',
          innerStyle: '',
          top: 0,
          height: 0,
          isShowInfo: true,
          isShowStatus: true,
          isOrganizer: false
        }
        let colorIndex = this.provideData.subscribed.find(it => it.id === element.userId)?.colorIndex
        if (element.room) {
          tmpMeeting.subject = element.username + ',已预定'
        } else if (this.$store.getters.id === element.userId) {
          tmpMeeting.subject = element.subject
          tmpMeeting.isOrganizer = true
          colorIndex = null
        } else {
          tmpMeeting.subject = element.username + ',忙碌'
        }
        // tmpMeeting.colorIndex = colorIndex
        var tmpStyle = null
        tmpStyle = this.getStyle(element.startTime, element.endTime, tmpMeeting.status)
        // var tmpStyle = this.getStyle(new Date('2020/01/10 8:0:00').getTime(), new Date('2020/01/10 9:00:00').getTime(), tmpMeeting.status)
        tmpMeeting.style = tmpStyle.style
        tmpMeeting.innerStyle = tmpStyle.innerStyle
        if (typeof colorIndex === 'number' && this.colors[colorIndex]) {
          tmpMeeting.style += `border-left-color:${this.colors[colorIndex].borderColor};`
          tmpMeeting.innerStyle += `;background-color:${this.colors[colorIndex].meetingBackgroundColor};color: ${this.colors[colorIndex].color};`
        }
        tmpMeeting.top = tmpStyle.top
        tmpMeeting.height = tmpStyle.height
        if (tmpMeeting.height < 59) {
          tmpMeeting.isShowStatus = false
          tmpMeeting.isShowInfo = false
        }
        tmpMeeting.style += 'width: 100%;'
        this.showListByDay[date].push(tmpMeeting)
      }
      console.log('showListByDay...', this.showListByDay)
      this.changeStyle(date)
      if (needSelectArea) {
        this.positionSelectAreaUncoverMeeting(date, list)
      }
    },
    // 定位创建会议选择框，不覆盖已有日程
    positionSelectAreaUncoverMeeting(date, list) {
      const myList = list.filter(it => this.$store.getters.id === it.userId).sort((a, b) => { return a.startTime - b.startTime })
      const currentStartTimes = new Date(moment(date).format('YYYY/MM/DD')).setHours(0, 0, 0, 0)
      const currentEndTimes = new Date(moment(date).format('YYYY/MM/DD')).setHours(23, 59, 59, 59)
      const timesToMinutes = (val) => val / 1000 / 60
      const currentDate = new Date()
      // 默认定位方法
      const defaultPosition = () => {
        let nextTime = null
        if (moment(currentStartTimes).isSame(currentDate, 'day')) {
          // 计算最靠近的整点或半整点时间
          const overHalfHour = currentDate.getMinutes() > 30
          nextTime = new Date().setHours(overHalfHour ? currentDate.getHours() + 1 : currentDate.getHours(), overHalfHour ? '00' : '30', 0, 0)
        } else {
          nextTime = new Date(moment(date).format('YYYY/MM/DD 08:30'))
        }
        const disY = (nextTime - currentStartTimes) * perTimesHeight
        this.rePositionSelectArea(disY, true)
      }
      if (moment(currentStartTimes).isSameOrAfter(new Date(), 'day')) {
        defaultPosition()
        const selectStartTimes = new Date(date.toLocaleDateString() + ' ' + this.selectStartTime).getTime()
        const selectEndTimes = new Date(date.toLocaleDateString() + ' ' + this.selectEndTime).getTime()
        // 没有一个会议与当前选择框有交集，则无需重新定位
        if (myList.every(it => selectStartTimes >= it.endTime || selectEndTimes <= it.startTime)) return
        let hasRePosition = false
        let finallyPositionStartTimes = null
        for (let i = 0; i < myList.length; i++) {
          const item = myList[i]
          const nextItem = myList[i + 1]
          // 获取会议的最大结束时间
          finallyPositionStartTimes = Math.max(item.endTime, finallyPositionStartTimes, new Date(currentDate).setHours(currentDate.getHours(), currentDate.getMinutes(), 0, 0))
          // 该会议与下个会议间距超过30分钟，或者该会议距离今天结束大于30分钟，则重新定位选择框
          if ((nextItem && timesToMinutes(nextItem.startTime - finallyPositionStartTimes) >= 30) || (!nextItem && timesToMinutes(currentEndTimes - finallyPositionStartTimes) >= 30)) {
            const disY = (finallyPositionStartTimes - currentStartTimes) * perTimesHeight
            // console.log(123456, i, disY, myList)
            this.rePositionSelectArea(disY, true)
            hasRePosition = true
            break
          }
        }
        // 没有可定位的时间，则直接隐藏选框
        if (!hasRePosition && myList.length) {
          this.showAreaSelect = false
          this.selectStartTime = null
          this.selectEndTime = null
        }
      }
    },
    /**
     * @description: 通过起始时间与结束时间生成相应的style
     * @param {Date} startTime 起始时间
     * @param {Date} endTime结束时间
     * @return {Element} style样式 及innerStyle样式
     * @author: z22968
     */
    getStyle(startTime, endTime, status) {
      // console.log('startTime:  ' + new Date(startTime))
      // console.log('endTime:  ' + new Date(endTime))
      // 起始时间的值
      var startValue = this.dateToValue('start', new Date(startTime))
      // console.log('startValue: ' + startValue, startTime)
      // console.log('startValue:  ' + startValue)
      // 起始时间的top
      var startTop = this.dateToTop(startValue, new Date(startTime))
      // console.log('startTop:  ' + startTop)
      // 结束时间的值
      var endValue = this.dateToValue('end', new Date(endTime))
      // console.log('endValue:  ' + endValue, endTime)
      // 结束时间的top
      var endTop = this.dateToTop(endValue, new Date(endTime))
      // console.log('endTop:  ' + endTop)
      // 时间差
      var timeDiff = endValue - startValue
      // console.log('timeDiff:  ' + timeDiff)
      // 相差时间段
      var quantamNums = (timeDiff / 0.5) + 1
      // console.log('quantamNums:  ' + quantamNums)
      // 该时间段所在时间段的总高度，即假设会议为45分钟，那么就会占两个时间段，tmpHeight=45*2
      var tmpHeight = (quantamNums * this.timeQuantamHeight) - 1
      // console.log('tmpHeight:  ' + tmpHeight)
      // 该会议真正的高度：tmpHeight - 起始时间距离时间段顶部的高度 - 结束时间距离时间段底部的高度（即每个时间段高度 - 结束时间距离时间段顶部的高度）
      var height = tmpHeight - startTop - (this.timeQuantamHeight - endTop)
      // console.log('height:  ' + height, quantamNums)
      // console.log('height:  ' + height)
      // 该时间段距离顶部的高度
      var tmpTop = (((startValue - this.modelList[0].key) / 0.5) * this.timeQuantamHeight) + 1
      // console.log('tmpTop:  ' + tmpTop)
      var top = tmpTop + startTop
      // console.log('height:  ' + height)
      // console.log('top:  ' + top)
      var result = {
        top: top,
        height: height,
        style: null,
        innerStyle: null
      }
      if (status === '已结束') {
        result.style = 'height:' + height + 'px;top:' + top + 'px; opacity: 0.5;'
      } else if (status === '正在进行中') {
        result.style = 'height:' + height + 'px;top:' + top + 'px;'
      } else if (status === '待开始') {
        result.style = 'height:' + height + 'px;top:' + top + 'px;'
      }
      if (height + 1 < 60 && height + 1 > 20) {
        result.innerStyle = 'padding: 0px 18px 0 10px;line-height:' + height + 'px ;overflow:hidden'
      } else if (height + 1 <= 20) {
        result.innerStyle = 'padding: 0px 18px 0 10px;line-height:20px'
      } else {
        result.innerStyle = 'padding: 5px 18px'
      }
      return result
    },
    getStatus(startTime, endTime) {
      var nowTime = new Date()
      if (nowTime < startTime) {
        // 待开始
        return '待开始'
      } else if (startTime <= nowTime && nowTime < endTime) {
        // 进行中
        return '正在进行中'
      } else {
        // 已结束
        return '已结束'
      }
    },
    /**
     * @description: 时间转数值
     * @param {String} flag start/end用于判断是起始时间还是结束时间，默认为start
     * @param {Date} date 时间
     * @return {Number} 时间数值
     * @author: z22968
     */
    dateToValue(flag, date) {
      var value = date.getHours()
      if (date.getMinutes() >= 30) {
        value += 0.5
      }
      if (flag === 'end' && (date.getMinutes() === 30 || date.getMinutes() === 0)) {
        value -= 0.5
      }
      return value
    },
    valueToTime(value) {
      var tmpArr = value.toString().split('.')
      var hour = 0
      var arg2 = 0
      if (tmpArr.length > 1) {
        hour = Number(value.toString().split('.')[0])
        arg2 = Number(value.toString().split('.')[1])
      } else {
        hour = Number(value.toString().split('.')[0])
      }
      if (hour < 10) {
        hour = '0' + hour
      }
      var minute = arg2 * 60 / 10
      if (minute < 10) {
        minute = '0' + minute
      }
      if (minute === '00' || minute === 30) {
        return hour + ':' + minute
      }
    },
    dateToTop(startValue, startDate) {
      var minute = 0
      // 判断startValue的小数位是0 还是5
      var tmpArr = startValue.toString().split('.')
      if (tmpArr.length > 1 && Number(tmpArr[1]) === 5) {
        minute = 30
      }
      var result = Math.abs((startDate.getMinutes() - minute) * (this.timeQuantamHeight / 30))
      return result
    },
    // 判断重复
    changeStyle(date) {
      const showList = this.showListByDay[date]
      const dealIndexs = []
      for (let i = 0; i < showList.length; i++) {
        if (dealIndexs.includes(i)) continue
        // 获取重叠的个数
        var repeatAry = this.getOverlapNums(i, date)
        if (repeatAry.length > 0) {
          repeatAry.unshift(i)
          console.log('repeat...', i, repeatAry)
          var repeatCount = repeatAry.length
          var width = 100 / repeatCount + '%'
          for (let j = 0; j < repeatAry.length; j++) {
            const repeatIndex = repeatAry[j]
            dealIndexs.push(repeatIndex)
            const innerElement = showList[repeatIndex]
            var tmpLeft = this.timeLineBoxWidth + 'px'
            tmpLeft = `${100 * j / repeatCount}%` // 'calc(((( 100% - ' + tmpLeft + ' ) / ' + tmp + ') *' + j + ') + ' + tmpLeft + ')'
            // if (repeatIndex !== 0) {
            //   innerElement.innerStyle = 'padding: 0 18px'
            // }
            if (repeatCount > 2) {
              innerElement.isShowInfo = false
            }
            if (repeatCount > 3) {
              innerElement.isShowStatus = false
            }
            innerElement.style += 'left:' + tmpLeft + ';width:' + width
          }
        }
      }
    },
    // 判断重叠的有几个
    getOverlapNums(index, date) {
      const showList = this.showListByDay[date]
      const res = []
      const currentItem = showList[index]
      for (let i = 0; i < showList.length; i++) {
        if (i === index) continue
        if (Math.abs(currentItem.top - showList[i].top) < 20) {
          res.push(i)
        }
      }
      return res
    },
    initTimeLine() {
      setTimeout(() => {
        var tmpDate = new Date(this.currentDate.getTime())
        if (tmpDate.setHours(0, 0, 0, 0) === new Date().setHours(0, 0, 0, 0)) {
          document.documentElement.scrollTop = (Number(new Date().getHours()) * 60) // + 15
        } else {
          document.documentElement.scrollTop = (8 * 60) // + 15
        }
      }, 10)
    },
    // 获取会议详情
    goDetail(item) {
      if (item.isOrganizer) {
        this.$emit('goDetail', item.id)
      }
    },
    createMeeting(item) {
      const startTime = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectStartTime)
      const endTime = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectEndTime)
      this.$emit('createMeeting', { startTime, endTime })
    },
    clearData() {
      console.log('clearData')
      this.showList = []
      // this.getRoomMeetings(this.roomId, this.currentDate)
    },
    selectAreaInit(cla) {
      const _this = this
      const parHeight = unitHeight * 24 * 2
      const stepHeight = unitHeight / (unitMinutes / 5)
      if (document.querySelector(cla)) {
        document.querySelector(cla).ontouchstart = (e) => {
          // document.documentElement.classList.add('overflow-hidden') // 不生效，故改成move的时候阻止默认事件
          const targetDiv = document.querySelector('.time-area-select')
          const parDiv = document.querySelector('.time-line-text-box')
          const preHeight = targetDiv.offsetHeight
          const preBottom = parDiv.scrollHeight - targetDiv.offsetTop - targetDiv.offsetHeight
          const preTop = targetDiv.offsetTop
          const preY = e.touches[0].clientY
          let left = 0
          if (!this.queryIsOneDay) {
            const index = Object.keys(this.showListByDay).indexOf(this.currentDate.toString())
            left = (index > -1 ? index : 0) * document.querySelector('.day-box_meeting').clientWidth
          }
          const touchMoveFunc = (e) => {
            e.preventDefault()
            let dis = e.touches[0].clientY - preY
            const step = Math.ceil(dis / stepHeight)
            dis = step * stepHeight
            if (dis === 0) return
            if (e.target.classList.contains('time-area-select') || e.target.classList.contains('create-bottom-item')) { // 拖动框
              let top = preTop + dis
              top = top > 0 ? Math.min(parHeight - preHeight, top) : 0
              targetDiv.setAttribute('style', `top:${top}px;height:${preHeight}px;left:${left}px;width: ${this.timeAreaWidth}`)
            } else if (e.target.classList.contains('top')) { // 向上拖动
              let height = Math.min(parDiv.scrollHeight - preBottom, -dis + preHeight)
              height = Math.max(height, unitHeight)
              targetDiv.setAttribute('style', `top:auto;bottom:${preBottom}px;height:${height}px;left:${left}px;width: ${this.timeAreaWidth}`)
            } else if (e.target.classList.contains('bottom')) { // 向下拖动
              let height = Math.min(parHeight - preTop, dis + preHeight)
              height = Math.max(height, unitHeight)
              targetDiv.setAttribute('style', `top:${preTop}px;bottom:auto;height:${height}px;left:${left}px;width: ${this.timeAreaWidth}`)
            }
            // 定位时间以及显示位置
            _this.selectStartTime = _this.minutesToTime(targetDiv.offsetTop / (unitHeight / unitMinutes))
            _this.selectEndTime = _this.minutesToTime((targetDiv.offsetTop + targetDiv.offsetHeight) / (unitHeight / unitMinutes))
            document.querySelector('.time-line-text-start').style = `top:${targetDiv.offsetTop}px;`
            document.querySelector('.time-line-text-end').style = `top:${targetDiv.offsetTop + targetDiv.offsetHeight}px;`
            // 计算会议室忙闲
            _this.calcBusyStatus()
          }
          // 算出鼠标相对元素的位置
          document.addEventListener('touchmove', touchMoveFunc, { passive: false })
          document.ontouchend = (e) => {
            document.removeEventListener('touchmove', touchMoveFunc)
            document.ontouchend = null
            document.ontouchstart = null
            // document.documentElement.classList.remove('overflow-hidden')
          }
        }
      }
    },
    // 计算会议室忙闲
    calcBusyStatus() {
      this.isBusy = false
      const meetStartTime = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectStartTime)
      const meetEndTime = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectEndTime)
      this.meetingList.forEach(m => {
        if ((m.startTime < meetStartTime && m.endTime > meetStartTime) ||
            (m.startTime >= meetStartTime && m.startTime < meetEndTime)) {
          this.isBusy = true
        }
      })
    },
    isToday(day) {
      return day.getTime() === new Date(new Date().setHours(0, 0, 0, 0)).getTime()
    },
    rePositionSelectArea(clickDisY, isFirst) {
      const step = (clickDisY / unitHeight).toFixed(0) - ''
      const dis = step * unitHeight
      this.selectStartTime = isFirst ? this.minutesToTime(clickDisY / (unitHeight / unitMinutes)) : this.minutesToTime(dis / (unitHeight / unitMinutes))
      let endDate = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectStartTime)
      const areaHeight = isFirst ? unitHeight : document.querySelector('.time-area-select').offsetHeight
      const timeDis = isFirst ? 30 * 60 * 1000 : areaHeight / unitHeight * unitTimes
      endDate.setMilliseconds(endDate.getMilliseconds() + timeDis)
      const maxEndDate = new Date(this.currentDate.toLocaleDateString() + ' 23:59')
      if (endDate >= maxEndDate) {
        endDate = maxEndDate
        this.selectStartTime = this.minutesToTime((document.querySelector('.time-line-text-box').scrollHeight - areaHeight) / (unitHeight / unitMinutes))
      }
      const startDate = new Date(this.currentDate.toLocaleDateString())
      const fromDate = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectStartTime)
      this.selectEndTime = timeFormat(endDate, 'hh:mm')
      let left = 0
      if (!this.queryIsOneDay) {
        const index = Object.keys(this.showListByDay).indexOf(this.currentDate.toString())
        left = (index > -1 ? index : 0) * document.querySelector('.day-box_meeting').clientWidth
      }
      document.querySelector('.time-area-select').style = `top:${(fromDate.getTime() - startDate.getTime()) * perTimesHeight}px;height:${areaHeight}px;left: ${left}px;width: ${this.timeAreaWidth}`
      document.querySelector('.time-line-text-start').style = `top:${(fromDate.getTime() - startDate.getTime()) * perTimesHeight}px;`
      document.querySelector('.time-line-text-end').style = `top:${(fromDate.getTime() - startDate.getTime()) * perTimesHeight + areaHeight}px;`

      if (isFirst) {
        this.selectAreaInit('.time-area-select')
        this.$refs.timeLineBox.scrollTop = (8 * 60)
      }
      // 计算会议室忙闲
      this.calcBusyStatus()
    },
    minutesToTime(minutes) {
      let hour = parseInt(minutes / 60)
      let minute = minutes % 60
      if (hour < 10) {
        hour = '0' + hour
      }
      if (minute < 10) {
        minute = '0' + minute
      }
      return hour + ':' + minute
    }
  }
}
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';
$height: 30px;
$time-line-time-box-width:56px;
$line-box-width:324px;
.time-line-box{
  margin-top:15px;
  width: 100%;
  // padding-left: calc((100% - 380px) / 2);
  height: calc(100%);
  // overflow-y: scroll;
}
.time-line{
	position: relative;
	margin:0 auto;
  display: flex;
}
.time-line-time-box{
  font-size: 12px;
  text-align: center;
  // float: left;
  width: $time-line-time-box-width;
  min-height: $height;
  border-right: 1px solid gainsboro;
  position: relative;
}
.time-line-text-box{
  // margin-top: 6.4px;
  // float: left;
  width:calc(100% - 56px);//$line-box-width;
  min-height: $height;
  position:relative;
}
.time-line-time-div{
  width: 100%;
  height: $height;
  color: #999999;
}
.time-line-text-div{
  padding-left: 12.8px;
  border-top: 1px solid #EAEEFA;
  padding-top: 6.4px;
  width: 100%;
  height: $height;
}
.meeting-box{
  position: absolute;
  top: 0px;
  left: 0;
  //margin-top: 6.4px;
  height: calc(( #{$height} * 2 ) + 1px);
  width:calc(#{$line-box-width} + 1.5px);
  border-left:4px solid $reserve-color;
  user-select: none;
}
.meeting-inner-box{
  margin-left: 0px;
  height: 100%;
  min-height: 28px;
  padding: 18px 18px ;
  background-color: #F6F7FB;
  overflow: hidden;
}
.meeting-title{
  overflow:auto;
  height: 28px;
  line-height: 26px;
  font-weight: 600;
  font-size: 13px;
  float: left;
  width: 100%;
  color: #333333;
}
.meeting-info{
  height: 20px;
  font-size: 12px;
  line-height: 18px;
  float: left;
  width: 100%;
  color: #666666;
}
.meeting-status{
  font-size: 12px;
  width: 100%;
  position:absolute;
  right: 9px;
  bottom: 8px;
}
.meeting-status p{
  color: white;
  text-align: right;
  position:absolute;
  right: 1%;
  bottom:1%;
  padding:4px 10px;
  transform: scale(0.9);
  -ms-transform: scale(0.9);         /* IE 9 */
  -webkit-transform: scale(0.9); /* Safari 和 Chrome */
  -moz-transform: scale(0.9);        /* Firefox */
  -o-transform: scale(0.9);      /* Opera */
  font-size: 12px;
  margin:0px;
  border-radius: 3px;
}
@media screen and (max-width: 340px){
$line-box-width:250px;
  .time-line-text-box{
    width:$line-box-width;
  }
  .meeting-box{
    width:$line-box-width;
  }
}
.time-line-current{
  position: absolute;
  width: 100%;
  height:1px;
  background: $current-color;
  &:before{
    content:"";
    display:inline-block;
    width: 5px;
    height: 5px;
    background: $current-color;
    border-radius: 50%;
    position:absolute;
    top:50%;
    transform:translateY(-50%) ;
  }
}
.time-area-select{
  position:absolute;
  top:200px;
  left:0;
  width:100%;
  height:80px;
  border:1px solid $reserve-color;
  box-sizing: border-box;
  border-radius:2px;
  background-color:rgba(2,122,255,0.1);
  .top{
    position:absolute;
    top:-6px;
    left:0;
    width:100%;
    height:11px;
    // background: pink;
    &:before{
      content:'';
      border:1px solid $reserve-color;
      width:11px;
      height:11px;
      border-radius: 50%;
      position:absolute;
      left:10px;
      background-color: #fff;
    }
  }
  .bottom{
    position:absolute;
    bottom:-6px;
    right:0;
    width:100%;
    height:11px;
    // background: pink;
    &:after{
      content:'';
      width:11px;
      height:11px;
      border:1px solid $reserve-color;
      border-radius: 50%;
      position:absolute;
      right:10px;
      background-color: #fff;
    }
  }
  display: flex;
  align-items: center;
  justify-content: center;
  .create-bottom-item{
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;
    color:$reserve-color;
    font-size:14px;
    // width:80%;
    // height:50%;
    // min-height: 15px;
    // background: pink;
  }
  &.red{
    border:1px solid red;
    background-color: rgba(255, 0, 0, 0.1);
    .top{
      &:before{
        border:1px solid red;
      }
    }
    .bottom{
      &:after{
        border:1px solid red;
      }
    }
    .create-bottom-item{
      color:red;
    }
  }
}
.select-time{
  color:$reserve-color;
  position: absolute;
  right: 13px;
  &.red{
    color:red;
  }
}
</style>
