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

          <div v-for="(item,index) in showList" :key="'info'+index" :class="'meeting-box '+ item.class" :style="item.style" @click="getDetail(index)">
            <!-- <div v-for="(item,index) in showList" :key="'info'+index" :class="'meeting-box '+ item.class" :style="item.style"> -->
            <div :class="'meeting-inner-box'" :style="item.innerStyle">
              <div :class="'meeting-title '">
                <div style="white-space: nowrap;">
                  {{ item.subject }}
                </div>
              </div>
              <div v-if="item.isShowInfo" :class="'meeting-info'">
                {{ item.name }} {{ item.phone }}
              </div>
              <!-- <div v-if="item.isShowStatus" :class="'meeting-status'">
                <p v-if="item.status==='已结束'" style="background-color: #9096A0;">{{ item.status }}</p>
                <p v-if="item.status==='正在进行中'" style="background-color: #FB3A4D;">{{ item.status }}</p>
                <p v-if="item.status==='待开始'" style="background-color: #027AFF;">{{ item.status }}</p>
              </div> -->
            </div>
          </div>
          <!-- <div
            v-for="(item,index) in bottonList"
            v-show="new Date().getTime()<=item.endTime.getTime()"
            :key="'botton'+index"
            class="create-bottom-box"
            :style="{top:item.top+'px', height:item.height+'px'}"
          >
            <div class="create-bottom-item" @click="createMeeting(item)">
              <i class="el-icon-circle-plus" /> <div>添加会议</div>
            </div>
          </div> -->
          <div class="time-line-current" :style="currentTimeLineStyle" />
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
import { getRoomMeetings } from '@/api/meetingroom'
import { timeFormat } from '@/utils/format'
import moment from 'moment'
const unitMinutes = 30
const unitTimes = (unitMinutes * 60 * 1000) // 单位毫秒
const unitHeight = 30 // 单位高度，30高度，30*60*1000毫秒
const perTimesHeight = unitHeight / unitTimes
export default {
  props: {
    date: {
      type: Date,
      default: new Date()
    },
    roomId: {
      type: Number,
      default: 0
    },
    height: {
      type: String,
      default: 'calc(100% - 75px)'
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
  data() {
    return {
      showLoading: true,
      modelList: [],
      showList: [],
      bottonList: [],
      // 单位px
      timeQuantamHeight: 60,
      // 会议box宽度
      timeLineBoxWidth: 80,
      currentDate: new Date(),
      scrollTo: null,
      meetingList: [
        // {
        //   'id': '290',
        //   'subject': '1会议管理前端讨论1会议管理前端讨论1会议管理前端讨论1会议管理前端讨论',
        //   'startTime': new Date('2021/02/26 07:30:00').getTime(),
        //   'endTime': new Date('2021/02/26 09:30:00').getTime(),
        //   'organizer': '小明',
        //   'organizerPhone': '161151045043'
        // },
        // {
        //   'id': '290',
        //   'subject': '1会议管理前端讨论1会议管理前端讨论1会议管理前端讨论1会议管理前端讨论',
        //   'startTime': new Date('2021/02/26 03:20:00').getTime(),
        //   'endTime': new Date('2021/02/26 04:30:00').getTime(),
        //   'organizer': '小明',
        //   'organizerPhone': '161151045043'
        // }
      ],
      currentTimeLineStyle: '',
      selectStartTime: '',
      selectEndTime: '',
      showAreaSelect: false,
      isBusy: false
    }
  },
  watch: {
    roomId(value) {
      try {
        this.currentDate = this.date
        this.getRoomMeetings(value, this.date)
        this.initshowList()
      } catch (error) {
        this.showLoading = false
      }
    },
    date: {
      handler(val, old) {
        if (timeFormat(val, 'yyyy/MM/dd') === timeFormat(old, 'yyyy/MM/dd')) {
          return
        }
        try {
          this.currentDate = val
          if (timeFormat(this.currentDate, 'yyyy/MM/dd') < timeFormat(new Date(), 'yyyy/MM/dd')) {
            this.showAreaSelect = false
            this.selectStartTime = ''
            this.selectEndTime = ''
          } else {
            this.showAreaSelect = true
          }
          this.getRoomMeetings(this.roomId, val)
        } catch (error) {
          this.showLoading = false
        }
      }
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
    if (this.roomId) {
      try {
        this.currentDate = this.date
        this.getRoomMeetings(this.roomId, this.date)
      } catch (error) {
        this.showLoading = false
      }
    }
    // 点击定位时间选择框
    document.querySelector('.time-line-text-box').addEventListener('click', (e) => {
      if (this.showAreaSelect) {
        this.$nextTick(() => {
          const disY = e.clientY - document.querySelector('.time-line-text-box').offsetTop - document.querySelector('.time-line-box').offsetTop + document.querySelector('.time-line-box').scrollTop
          this.rePositionSelectArea(disY, true)
        })
      }
    })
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
      if (this.roomId === null || this.roomId === 0) {
        this.showLoading = false
        return
      }
      getRoomMeetings(roomId, date).then(res => {
        this.initshowList()
        if (res.resultCode === 200 && res.data.roomId) {
          this.meetingList = res.data.meetingList
          this.$emit('getRoomMeetings', res.data.meetingList)
          try {
            this.handleMeetingList()
          } catch (error) {
            this.showLoading = false
          }
        } else {
          this.$message({
            message: '获取会议列表失败！',
            type: 'error'
          })
        }
      }).catch(() => {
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
        this.currentTimeLineStyle = `top:${(Date.now() - startTime) * unitHeight / unitTimes}px;`
      }
    },
    handleMeetingList() {
      this.showList = []
      this.bottonList = []
      for (let i = 0; i < this.meetingList.length; i++) {
        const element = this.meetingList[i]
        var tmpDate = new Date(this.date.getTime())
        var meetingStart = new Date(element.startTime).setHours(0, 0, 0, 0)
        var todayStart = tmpDate.setHours(0, 0, 0, 0)
        var meetingEnd = new Date(element.endTime).setHours(23, 59, 59, 59)
        var todayEnd = tmpDate.setHours(23, 59, 59, 59)
        if (todayStart > meetingStart) {
          element.startTime = todayStart
        }
        if (meetingEnd > todayEnd) {
          element.endTime = todayEnd
        }

        var tmpMeeting = {
          subject: element.subject,
          name: element.organizer,
          phone: element.organizerPhone,
          style: '',
          status: this.getStatus(element.startTime, element.endTime),
          class: '',
          innerStyle: '',
          top: 0,
          height: 0,
          isShowInfo: true,
          isShowStatus: true
        }
        var tmpStyle = null
        tmpStyle = this.getStyle(element.startTime, element.endTime, tmpMeeting.status)
        tmpMeeting.style = tmpStyle.style
        tmpMeeting.innerStyle = tmpStyle.innerStyle
        tmpMeeting.top = tmpStyle.top
        tmpMeeting.height = tmpStyle.height
        if (tmpMeeting.height < 59) {
          tmpMeeting.isShowStatus = false
          tmpMeeting.isShowInfo = false
        }
        this.showList.push(tmpMeeting)
      }
      this.changeStyle()
      this.initCreateButton()
      this.positionSelectAreaUncoverMeeting(this.currentDate, this.meetingList)
    },
    // 定位创建会议选择框，不覆盖已有日程
    positionSelectAreaUncoverMeeting(date, list) {
      const myList = list.sort((a, b) => { return a.startTime - b.startTime })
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
      // console.log('startValue:  ' + startValue)
      // 起始时间的top
      var startTop = this.dateToTop(startValue, new Date(startTime))
      // console.log('startTop:  ' + startTop)
      // 结束时间的值
      var endValue = this.dateToValue('end', new Date(endTime))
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
        result.style = 'height:' + height + 'px;top:' + top + 'px;'
      } else if (status === '正在进行中') {
        result.style = 'height:' + height + 'px;top:' + top + 'px;'
      } else if (status === '待开始') {
        result.style = 'height:' + height + 'px;top:' + top + 'px;'
      }
      if (height + 1 < 60 && height + 1 > 20) {
        result.innerStyle = 'padding: 0px 18px;line-height:' + height + 'px ;overflow:hidden'
      } else if (height + 1 <= 20) {
        result.innerStyle = 'padding: 0px 18px;line-height:20px'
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
    changeStyle() {
      // console.log('changeStyle')
      // console.log(this.showList)
      for (let i = 0; i < this.showList.length;) {
        // 获取重叠的个数
        var num = this.getOverlapNums(i)
        if (num !== 0) {
          // console.log('i:' + i + ';  num:' + num)
          var tmp = num + 1
          var width = 'calc( ( 100% - 77px ) / ' + tmp + ')'
          for (let j = i, k = 0; k <= num; j++, k++) {
            const innerElement = this.showList[j]
            var tmpLeft = this.timeLineBoxWidth + 'px'
            if (k !== 0) {
              tmpLeft = 'calc(((( 100% - ' + tmpLeft + ' ) / ' + tmp + ') *' + k + ') + ' + tmpLeft + ')'
              innerElement.innerStyle = 'padding: 0 18px'
            }
            if (tmp > 2) {
              innerElement.isShowInfo = false
            }
            if (tmp > 3) {
              innerElement.isShowStatus = false
            }
            innerElement.style += 'left:' + tmpLeft + ';width:' + width
          }
        }
        if (num !== 0) {
          i += num + 1
        } else {
          i++
        }
      }
    },
    // 判断重叠的有几个
    getOverlapNums(index) {
      // console.log('getOverlapNums')
      for (let i = index; i < this.showList.length; i++) {
        const element = this.showList[i]
        const nextElement = this.showList[i + 1]
        if (nextElement !== undefined && element.top + 20 > nextElement.top) {
          return this.getOverlapNums(i + 1) + 1
        } else {
          return 0
        }
      }
    },
    // 初始化所有创建按钮
    initCreateButton() {
      var todayStart = new Date(this.date.getTime())
      todayStart.setHours(0)
      todayStart.setMinutes(0)
      todayStart.setSeconds(0)
      todayStart.setMilliseconds(0)
      var todayEnd = new Date(this.date.getTime())
      todayEnd.setHours(23)
      todayEnd.setMinutes(59)
      todayEnd.setSeconds(59)
      for (let i = 0; i < this.meetingList.length; i++) {
        const element = this.meetingList[i]
        if (i === 0) {
          this.pushBotton(element.startTime, todayStart.getTime(), 0)
        } else {
          this.pushBotton(element.startTime, this.meetingList[i - 1].endTime, i)
        }
        if (i === this.meetingList.length - 1) {
          this.pushBotton(todayEnd.getTime(), this.meetingList[i].endTime, i + 1)
        }
      }
      if (this.meetingList.length === 0) {
        this.pushBotton(todayEnd.getTime(), todayStart.getTime(), -1)
      }
      setTimeout(() => {
        var tmpDate = new Date(this.currentDate.getTime())
        if (tmpDate.setHours(0, 0, 0, 0) === new Date().setHours(0, 0, 0, 0)) {
          this.$refs.timeLineBox.scrollTop = (Number(new Date().getHours()) * 60) + 15
        } else {
          this.$refs.timeLineBox.scrollTop = (8 * 60) + 15
        }
      }, 10)
      this.showLoading = false
    },
    /**
     * @description: 生成按钮，并放入list
     * @param {*} startTime 起始时间段时间戳
     * @param {*} endTime 结束时间段时间戳
     * @param {*} index meetingList的下标
     * @return {*}
     * @author: z22968
     */
    pushBotton(endTime, startTime, index) {
      if (this.showAdd === false) { return }
      var diffMins = parseInt(Math.abs(endTime - startTime) / 1000 / 60)
      var top = 6.4
      if (index > 0) {
        // 当前会议实际高度（左边的边框高度）
        var timeHeight = this.showList[index - 1].height
        // 当前会议box的显示高度（右边的box高度）
        var diffHeight = timeHeight < 28 ? 28 : timeHeight
        // 该按钮暂时的top（未加高度）
        top = 6.4 + this.showList[index - 1].top
      }
      // 若间隔大于60(一小时)
      var hourNums = parseInt(diffMins / 60)
      var lessMins = diffMins % 60
      for (let i = 0; i < hourNums; i++) {
        var time = new Date(startTime)
        var time2 = new Date(startTime)
        var botton = {
          startTime: new Date(time.setHours(time.getHours() + i)),
          endTime: new Date(time2.setHours(time2.getHours() + i + 1)),
          // 先加上一个小时的高度
          top: top + (i * 2 * (this.timeQuantamHeight)) + 1,
          height: this.timeQuantamHeight * 2 - 1
        }
        // index是会议的下标，只有在第一个会议之后的按钮才会产生溢出计算
        if (index > 0 && i === 0) {
          // 会议后的第一个按钮的top为 之前的top+按钮的实际高度
          botton.top += diffHeight
          // 会议的实际高度小于显示高度 显示高度则会溢出，因此需要减去溢出的部分
          botton.height = timeHeight < diffHeight ? botton.height - (diffHeight - timeHeight) : botton.height
        } else if (index > 0 && i > 0) {
          // 其余按钮由于高度不变，只需加上实际高度即可
          botton.top += timeHeight
        }
        this.bottonList.push(botton)
      }

      if (hourNums > 0 && lessMins >= 30 && lessMins < 60) {
        // 经过循环
        const tmp = this.bottonList[ this.bottonList.length - 1]
        const smallBotton = {
          startTime: tmp.endTime,
          endTime: new Date(endTime),
          top: tmp.top + tmp.height + 1,
          height: ((this.timeQuantamHeight / 30) * lessMins) - 1
        }
        this.bottonList.push(smallBotton)
      } else if (hourNums === 0 && lessMins >= 30 && lessMins < 60) {
        // 未经过循环
        const smallBotton = {
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          top: top + diffHeight + 1,
          height: ((this.timeQuantamHeight / 30) * lessMins) - 1
        }
        smallBotton.height = timeHeight < 28 ? smallBotton.height - (28 - timeHeight) : smallBotton.height
        this.bottonList.push(smallBotton)
      }
      // setTimeout(() => {
      //   var tmpDate = new Date(this.currentDate.getTime())
      //   if (tmpDate.setHours(0, 0, 0, 0) === new Date().setHours(0, 0, 0, 0)) {
      //     this.$refs.timeLineBox.scrollTop = (Number(new Date().getHours()) * 60) + 15
      //   } else {
      //     this.$refs.timeLineBox.scrollTop = (8 * 60) + 15
      //   }
      // }, 10)
    },
    // 获取会议详情
    getDetail(index) {
      // console.log('time-line-getDetail')
      // console.log(index)
      // this.$emit('getDetail', index)
      // var curreentValue = this.dateToValue('start', new Date())
      // var scrollTop = (((curreentValue - 7.5) / 0.5) * this.timeQuantamHeight) + 1
      // document.documentElement.scrollTop = 220
      // console.log(scrollTop)
      // window.scrollTo(0, scrollTop)
      // console.log(document.documentElement.scrollTop)
    },
    createMeeting(item) {
      const startTime = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectStartTime)
      const endTime = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectEndTime)
      this.$emit('createMeeting', { startTime, endTime })
    },
    clearData() {
      this.showList = []
      this.bottonList = []
      this.getRoomMeetings(this.roomId, this.currentDate)
    },
    selectAreaInit(cla) {
      const _this = this
      const parHeight = unitHeight * 24 * 2
      const stepHeight = unitHeight / (unitMinutes / 5)
      if (document.querySelector(cla)) {
        document.querySelector(cla).ontouchstart = (e) => {
          document.querySelector('.time-line-box').classList.add('overflow-hidden')
          const targetDiv = document.querySelector('.time-area-select')
          const parDiv = document.querySelector('.time-line-text-box')
          const preHeight = targetDiv.offsetHeight
          const preBottom = parDiv.scrollHeight - targetDiv.offsetTop - targetDiv.offsetHeight
          const preTop = targetDiv.offsetTop
          const preY = e.touches[0].clientY
          // 算出鼠标相对元素的位置
          document.ontouchmove = (e) => {
            let dis = e.touches[0].clientY - preY
            const step = Math.ceil(dis / stepHeight)
            dis = step * stepHeight
            if (dis === 0) return
            if (e.target.classList.contains('time-area-select') || e.target.classList.contains('create-bottom-item')) { // 拖动框
              let top = preTop + dis
              top = top > 0 ? Math.min(parHeight - preHeight, top) : 0
              targetDiv.setAttribute('style', `top:${top}px;height:${preHeight}px`)
            } else if (e.target.classList.contains('top')) { // 向上拖动
              let height = Math.min(parDiv.scrollHeight - preBottom, -dis + preHeight)
              height = Math.max(height, unitHeight)
              targetDiv.setAttribute('style', `top:auto;bottom:${preBottom}px;height:${height}px;`)
            } else if (e.target.classList.contains('bottom')) { // 向下拖动
              let height = Math.min(parHeight - preTop, dis + preHeight)
              height = Math.max(height, unitHeight)
              targetDiv.setAttribute('style', `top:${preTop}px;bottom:auto;height:${height}px;`)
            }
            // 定位时间以及显示位置
            _this.selectStartTime = _this.minutesToTime(targetDiv.offsetTop / (unitHeight / unitMinutes))
            _this.selectEndTime = _this.minutesToTime((targetDiv.offsetTop + targetDiv.offsetHeight) / (unitHeight / unitMinutes))
            document.querySelector('.time-line-text-start').style = `top:${targetDiv.offsetTop}px;`
            document.querySelector('.time-line-text-end').style = `top:${targetDiv.offsetTop + targetDiv.offsetHeight}px;`
            // 计算会议室忙闲
            _this.calcBusyStatus()
          }
          document.ontouchend = (e) => {
            document.ontouchmove = null
            document.ontouchstart = null
            if (document.querySelector('.time-line-box')) {
              document.querySelector('.time-line-box').classList.remove('overflow-hidden')
            }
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
      if (document.querySelector('.time-area-select')) {
        document.querySelector('.time-area-select').style = `top:${(fromDate.getTime() - startDate.getTime()) * perTimesHeight}px;height:${areaHeight}px;`
      }
      if (document.querySelector('.time-line-text-start')) {
        document.querySelector('.time-line-text-start').style = `top:${(fromDate.getTime() - startDate.getTime()) * perTimesHeight}px;`
      }
      if (document.querySelector('.time-line-text-end')) {
        document.querySelector('.time-line-text-end').style = `top:${(fromDate.getTime() - startDate.getTime()) * perTimesHeight + areaHeight}px;`
      }
      if (isFirst) {
        this.selectAreaInit('.time-area-select')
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
$line-box-width:279px;
.time-line-box{
  margin-top:15px;
  width: 100%;
  padding-left: calc((100% - 350px) / 2);
  height: calc(100% - 60px - 15px);
  overflow-y: scroll;
}
.time-line{
	position: relative;
	margin:0 auto;
}
.time-line-time-box{
  font-size: 12px;
  text-align: center;
  float: left;
  width: $time-line-time-box-width;
  min-height: $height;
  border-right: 1px solid gainsboro;
  position: relative;
}
.time-line-text-box{
  margin-top: 6.4px;
  float: left;
  width:$line-box-width;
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
}
.meeting-inner-box{
  margin-left: 20px;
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
.create-bottom-box{
  position: absolute;
  width:calc(#{$line-box-width} - 22px);
  margin-left: 22px;
  .create-bottom-item{
    position: absolute;
    top: 10%;
    left: 0;
    right: 0;
    bottom: 10%;
    border-radius: 4px;
    padding-left: 16px;
    i{
      position: absolute;
      top: calc(50% - 10px);
      bottom: calc(50% - 10px);
      font-size: 20px;
      color: #027AFF;
    }
    div{
      position: absolute;
      top: calc(50% - 9px);
      bottom: calc(50% - 10px);
      left: 48px;
      font-size: 14px;
      display: inline-block;
    }
  }
}
@media screen and (max-width: 340px){
$line-box-width:250px;
  .time-line-text-box{
    width:$line-box-width;
  }
  .meeting-box{
    width:$line-box-width;
  }
  .create-bottom-box{
    width:calc(#{$line-box-width} - 22px);
  }
}
.time-line-current{
  position: absolute;
  width:$line-box-width;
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
