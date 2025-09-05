<template>
  <div class="participants-busy-box">
    <!-- <van-nav-bar
      left-arrow
      title="查看忙闲"
      safe-area-inset-top
      fixed
      right-text="确定"
      @click-left="back"
      @click-right="confirm"
    /> -->
    <van-dropdown-menu class="time-select">
      <van-dropdown-item ref="item" title="">
        <template #title>
          <div class="time-show">
            <span>{{ timeFormat(currentDate,'yyyy/MM/dd')==timeFormat((new Date()),'yyyy/MM/dd')?'今天 ':'' }}{{ timeFormat(currentDate,'MM月dd日') }}</span>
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
    <van-popup
      v-model="showPopup"
      :duration="0.3"
      :class="transitionClass"
      :overlay="false"
      position="right"
      :style="{ height: '100%',width:'100%' }"
      @close="closePopupContent()"
    >
      <Organization
        v-if="showOrganization"
        ref="participants"
        :is-host="true"
        :tmp-form="{hosts:userList}"
        :title="'添加参会人'"
        :tmp-src-map="userSrcMap"
        @back="closePopupContent"
        @hostResult="setParticipants"
      />
    </van-popup>

    <div class="scroll-content">
      <!-- 表头固定，整个横向滚动 -->
      <div class="hori-scroll-view">
        <div class="user-show">
          <div class="user-item btn" style="opacity:0" @click="selectParticipants">
            <div class="add-btn">
              <i class="el-icon-plus" />
            </div>
            <span class="name">添加参会人</span>
            <span class="name gray">(3-10人)</span>
          </div>
          <div class="user-show-list">
            <div v-for="(item,i) of userList" :key="i" class="user-item">
              <div class="user-item-img" :class="{busy:busyParticipantsIds.indexOf(item.split(',')[0])>-1}" @click="userList.splice(i,1)">
                <span v-if="item.split(',')[1].length>=2">
                  {{ item.split(',')[1]|filterName }}
                </span>
                <img v-if="userSrcMap[item.split(',')[0]]!==null" :src="userSrcMap[item.split(',')[0]]">
              </div>
              <span class="name"> {{ item.split(',')[1] }} </span>
            </div>
          </div>
        </div>
        <!-- 内容滚动区，设置宽度、高度，横向不可滚动（横向靠外部滚动），纵向滚动 -->
        <div id="vert-scroll-content" class="time-line-box" :style="`overflow:hidden auto;min-width:100%;width:${timeContentWidth+leftTimeBarWidth}px`">
          <div class="time-line-time-box" style="opacity:0">
            <div v-for="(item,index) in modelList" :key="'showList'+index" class="time-line-time-div">
              <div class="time-line-time">{{ item.time }}</div>
            </div>
          </div>
          <div class="time-line-text-box">
            <div v-for="(item,index) in modelList" :id="'text'+item.key" :key="'text'+index" :ref="'text'+ item.key" class="time-line-text-div">
              <div v-if="item.text!==''" class="time-line-text" />
            </div>

            <div v-for="(user,i) of userList" :key="'info'+i" class="user-meeting-box">
              <template v-if="userLines[user.split(',')[0]]">
                <div v-for="(line,j) of userLines[user.split(',')[0]].lines" :key="j" class="user-meeting-inner-box" :style="line.style" />
              </template>
            </div>
            <div class="time-line-current" :style="currentTimeLineStyle" />
            <div class="time-area-select" :class="{red:busyParticipantsIds.length>0}">
              <div class="top" />
              <div class="bottom" />
            </div>
            <div class="safe-area-inset" />
          </div>
        </div>
      </div>
      <!-- 列固定，整个纵向滚动-->
      <div class="vert-scroll-view" id="fix-column-container" :style="`width:${leftTimeBarWidth}px`">
        <!-- 表头 -->
        <div class="user-show">
          <div class="user-item btn" @click="selectParticipants">
            <div class="add-btn">
              <i class="el-icon-plus" />
            </div>
            <span class="name">添加参会人</span>
            <span class="name gray">({{ userList.length }}/{{ maxUserCount }}人)</span>
          </div>
        </div>
        <div id="fix-column-content" class="time-line-box">
          <div class="time-line-time-box">
            <div v-for="(item,index) in modelList" :key="'showList'+index" class="time-line-time-div">
              <div class="time-line-time">{{ item.time }}</div>
            </div>
            <div class="time-line-text-start select-time" :class="{red:busyParticipantsIds.length>0}">{{ selectStartTime }}</div>
            <div class="time-line-text-end select-time" :class="{red:busyParticipantsIds.length>0}">{{ selectEndTime }}</div>
            <div class="safe-area-inset" />
          </div>
        </div>
      </div>
    </div>
    <div class="foot-bottom-info">
      <div class="foot">
        <div class="info">
          <div class="date-info">
            <span>{{ timeFormat(currentDate,'yyyy/MM/dd')==timeFormat((new Date()),'yyyy/MM/dd')?'今天 ':'' }}</span>
            <span>{{ timeFormat(currentDate,'MM月dd日') }}</span>
            <span> {{ selectStartTime }} - {{ selectEndTime }}</span>
          </div>
          <div class="busy-info" :class="{red:busyParticipantsIds.length>0}">{{ busyParticipantsIds.length > 0 ? busyParticipantsIds.length + '名成员在忙' : '所有人都有空' }}</div>
        </div>
        <van-button type="info" @click="confirm">确认该时间</van-button>
      </div>
      <div class="safe-area-inset" />
    </div>
  </div>
</template>
<script>
// import CreateMeeting from '@/views/meeting/CreateMeeting'
import DatetimePicker from '@/components/vueHashCalendar'
import { personalMeetings } from '@/api/meeting'
import { timeFormat } from '@/utils/format'
import Organization from '@/components/Organization'
import FixIosSlide from '@/views/slidemixin/FixIosSlide'
const unitMinutes = 30
const unitTimes = (unitMinutes * 60 * 1000) // 单位毫秒
const unitHeight = 30 // 单位高度，30高度，30*60*1000毫秒
const perTimesHeight = unitHeight / unitTimes
const meetingWidth = 100
const leftTimeBarWidth = 65
export default {
  name: 'ParticipantsBusy',
  components: { DatetimePicker, Organization },
  filters: {
    filterName(val) {
      var tmp = val.split('(')
      var x = tmp[0]
      x = x.trim()
      // console.log(x)
      return x.slice(x.length - 2, x.length)
    }
  },
  mixins: [FixIosSlide],
  props: {
    startDate: {
      type: Date,
      default: null
    },
    endDate: {
      type: Date,
      default: null
    },
    participants: {
      type: Array,
      default: () => []
    },
    participantsSrcMap: {
      type: Object,
      default: () => {}
    },
    meetingId: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      timeFormat,
      meetingList: [],
      modelList: [],
      showList: [],
      currentDate: '',
      showDateTime: false,
      transitionClass: [],
      showPopup: false,
      showOrganization: false,
      userList: [], // ["5260,胡丹 (CW)","6,许莹 (CW)","7,张三","8,张三","9,张三","10,张三"],
      userSrcMap: {},
      userLines: {},
      currentTimeLineStyle: '',
      leftTimeBarWidth,
      unitHeight,
      busyParticipantsIds: [],
      selectStartTime: '',
      selectEndTime: '',
      meetings: [],
      maxUserCount: 20
    }
  },
  computed: {
    timeContentWidth() {
      return this.userList.length * (meetingWidth + 2)
    }
  },
  watch: {
    startDate: {
      handler(val) {
        this.currentDate = val
        this.selectStartTime = timeFormat(val, 'hh:mm')
      },
      immediate: true
    },
    endDate: {
      handler(val) {
        this.selectEndTime = timeFormat(val, 'hh:mm')
      },
      immediate: true
    },
    participants: {
      handler(val) {
        if (val.length > this.maxUserCount) {
          this.userList = JSON.parse(JSON.stringify(val)).slice(0, this.maxUserCount)
          this.$toast({
            message: `查看忙闲人员不可超过${this.maxUserCount}人`,
            type: 'info',
            duration: 3 * 1000
          })
        } else {
          this.userList = JSON.parse(JSON.stringify(val))
        }
      },
      immediate: true,
      deep: true
    },
    participantsSrcMap: {
      handler(val) {
        this.userSrcMap = JSON.parse(JSON.stringify(val))
      },
      immediate: true,
      deep: true
    },
    userList: {
      handler(val) {
        this.getPersonalMeetings()
      },
      deep: true
    },
    currentDate: {
      handler(val) {
        this.getPersonalMeetings()
      }
    }
  },
  mounted() {
    this.getPersonalMeetings()
    this.initshowList()
    history.pushState(null, null, document.URL)
    window.addEventListener('popstate', this.back, false)
    // 默认滚动到9点
    this.$nextTick(() => {
      document.getElementById('vert-scroll-content').scrollTop = 9 * 2 * unitHeight
    })
    // 固定列同步滚动
    document.getElementById('vert-scroll-content').addEventListener('scroll', function() {
      document.getElementById('fix-column-content').scrollTop = this.scrollTop
    })

    this.popElement = document.querySelector('.participants-busy-box') //从会议预定进忙闲，因弹框模式会取到多个同名区域框，需要区分
    this.$nextTick(() => {
      this.selectAreaInit('.time-area-select')
    })
    // 点击定位时间选择框
    this.popElement.querySelector('.time-line-text-box').addEventListener('click', (e) => {
      if (e.target.classList.contains('time-area-select') || e.target.parentElement.classList.contains('time-area-select')) {
        return
      }
      this.$nextTick(() => {
        const disY = e.clientY - this.popElement.querySelector('.time-line-text-box').offsetTop - this.popElement.querySelector('.time-line-box').offsetTop + this.popElement.querySelector('.time-line-box').scrollTop
        this.rePositionSelectArea(disY)
        // 计算忙闲
        this.calcPersonBusyStatus()
      })
    })
  },
  destroyed() {
    window.removeEventListener('popstate', this.back, false)
  },
  methods: {
    selectParticipants() {
      if (this.userList.length >= this.maxUserCount) {
        this.$toast({
          message: `查看忙闲人员不可超过${this.maxUserCount}人`,
          type: 'info',
          duration: 3 * 1000
        })
        return
      }
      window.removeEventListener('popstate', this.back, false)
      this.showPopup = true
      this.showOrganization = true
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
      this.showPopup = false
      window.addEventListener('popstate', this.back, false)
      setTimeout(() => {
        this.showOrganization = false
      }, 300)
    },
    handleDateChange(val) {
      this.currentDate = new Date(val)
    },
    setParticipants(res) {
      console.log('setParticipants')
      console.log(res)
      if (res.showMiniList.length > this.maxUserCount) {
        this.$toast({
          message: `查看忙闲人员不可超过${this.maxUserCount}人`,
          type: 'info',
          duration: 3 * 1000
        })
      }
      this.userList = res.showMiniList.splice(0, this.maxUserCount)
      this.userSrcMap = res.srcMap
      this.closePopupContent()
    },
    getPersonalMeetings() {
      const userIds = this.userList.map(it => it.split(',')[0])
      const startDate = new Date(timeFormat(this.currentDate, 'yyyy/MM/dd'))
      const startTime = startDate.getTime()
      const endTime =  (new Date(this.currentDate.toLocaleDateString() + ' ' + '23:55:00')).getTime()
      const nextDayTime = startTime + 24 * 3600 * 1000
      this.userLines = {}
      personalMeetings(userIds, timeFormat(startDate, 'yyyy/MM/dd')).then(res => {
        const meetings = res.data
        this.meetings = meetings
        this.calcPersonBusyStatus()
        // 绘制会议
        userIds.forEach((uid, i) => {
          const lines = []
          let temMeetings = meetings.filter(m => m.userId.toString() === uid && m.id !== this.meetingId && (m.startTime >= startTime && m.startTime < nextDayTime))
          if (this.meetingId) { // 从修改会议进
            temMeetings = temMeetings.filter(m => m.id !== this.meetingId)
          }
          temMeetings.forEach(m => {
            if(m.endTime >= nextDayTime){ //跨天会议
              m.endTime = endTime
            }
            const line = {
              height: (m.endTime - m.startTime) * perTimesHeight,
              left: i * meetingWidth + i * 2, // 间距,
              top: (m.startTime - startTime) * perTimesHeight
            }
            line.style = `top:${line.top}px;left:${line.left}px;height:${line.height}px;width:${meetingWidth}px`
            lines.push(line)
          })
          this.$set(this.userLines, uid, { lines })
        })
      }).catch(err => {
        console.log(err)
      })
    },
    // 计算忙闲状态
    calcPersonBusyStatus() {
      this.busyParticipantsIds = []
      // 用创建页面的时间，当前页面的日期，查看用户忙闲状态
      const meetStartTime = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectStartTime)
      const meetEndTime = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectEndTime)
      this.userList.map(it => it.split(',')[0]).forEach(uid => {
        let temMeetings = this.meetings.filter(m => m.userId.toString() === uid && m.id !== this.meetingId)
        if (this.meetingId) { // 从修改会议进
          temMeetings = temMeetings.filter(m => m.id !== this.meetingId)
        }
        temMeetings.forEach(m => {
          if ((m.startTime < meetStartTime && m.endTime > meetStartTime) ||
              (m.startTime >= meetStartTime && m.startTime < meetEndTime)) {
            if (this.busyParticipantsIds.indexOf(uid) === -1) {
              this.busyParticipantsIds.push(uid)
            }
          }
        })
      })
    },
    confirm() {
      this.$emit('confirm', {
        startDateTime: new Date((this.currentDate).toLocaleDateString() + ' ' + this.selectStartTime),
        endDateTime: new Date((this.currentDate).toLocaleDateString() + ' ' + this.selectEndTime),
        userList: this.userList,
        srcMap: this.userSrcMap
      })
    },
    back() {
      this.$emit('back')
    },
    // 时间线
    initshowList() {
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
      // 定位当前时间位置
      const startTime = (new Date(timeFormat(new Date(), 'yyyy/MM/dd'))).getTime()
      this.currentTimeLineStyle = `top:${(Date.now() - startTime) * perTimesHeight}px;`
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
    selectAreaInit(cla) {
      const _this = this
      const parHeight = unitHeight * 24 * 2
      const stepHeight = unitHeight / (unitMinutes / 5)
      this.popElement.querySelector(cla).ontouchstart = (e) => {
        this.popElement.querySelector('#vert-scroll-content').classList.add('overflow-hidden')
        const targetDiv = this.popElement.querySelector('.time-area-select')
        const parDiv = this.popElement.querySelector('#vert-scroll-content')
        const preHeight = targetDiv.offsetHeight
        const preBottom = parDiv.offsetHeight - targetDiv.offsetTop - targetDiv.offsetHeight
        const preTop = targetDiv.offsetTop
        const preY = e.touches[0].clientY
        document.ontouchmove = (e) => {
          let dis = e.touches[0].clientY - preY
          const step = Math.ceil(dis / stepHeight)
          dis = step * stepHeight
          if (dis === 0) return
          if (e.target.classList.contains('time-area-select')) { // 拖动框
            let top = preTop + dis
            top = top > 0 ? Math.min(parHeight - preHeight, top) : 0
            targetDiv.setAttribute('style', `top:${top}px;height:${preHeight}px`)
          } else if (e.target.classList.contains('top')) { // 向上拖动
            let height = Math.min(parDiv.offsetHeight - preBottom, -dis + preHeight)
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
          this.popElement.querySelector('.time-line-text-start').style = `top:${targetDiv.offsetTop}px;`
          this.popElement.querySelector('.time-line-text-end').style = `top:${targetDiv.offsetTop + targetDiv.offsetHeight}px;`
          // 计算忙闲
          _this.calcPersonBusyStatus()
        }
        document.ontouchend = (e) => {
          document.ontouchmove = null
          document.ontouchstart = null
          if (this.popElement.querySelector('#vert-scroll-content')) {
            this.popElement.querySelector('#vert-scroll-content').classList.remove('overflow-hidden')
          }
        }
      }
      // 定位当前选择框位置
      const startTime = new Date(timeFormat(new Date(), 'yyyy/MM/dd')).getTime()
      const fromDateTime = new Date((new Date()).toLocaleDateString() + ' ' + this.selectStartTime)
      const endDateTime = new Date((new Date()).toLocaleDateString() + ' ' + this.selectEndTime)
      const timeDis = endDateTime.getTime() - fromDateTime.getTime()
      this.popElement.querySelector('.time-area-select').style = `top:${(fromDateTime.getTime() - startTime) * perTimesHeight}px;height:${timeDis * perTimesHeight}px;`
      this.popElement.querySelector('.time-line-text-start').style = `top:${(fromDateTime.getTime() - startTime) * perTimesHeight}px;`
      this.popElement.querySelector('.time-line-text-end').style = `top:${(fromDateTime.getTime() - startTime + timeDis) * perTimesHeight}px;`
    },
    rePositionSelectArea(clickDisY) {
      const step = (clickDisY / unitHeight).toFixed(0) - ''
      const dis = step * unitHeight
      this.selectStartTime = this.minutesToTime(dis / (unitHeight / unitMinutes))
      let endDate = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectStartTime)
      const areaHeight = this.popElement.querySelector('.time-area-select').offsetHeight
      const timeDis = areaHeight / unitHeight * unitTimes
      endDate.setMilliseconds(endDate.getMilliseconds() + timeDis)
      const maxEndDate = new Date(this.currentDate.toLocaleDateString() + ' 23:59')
      if (endDate >= maxEndDate) {
        endDate = maxEndDate
        this.selectStartTime = this.minutesToTime((this.popElement.querySelector('.time-line-text-box').scrollHeight - areaHeight) / (unitHeight / unitMinutes))
      }
      const startDate = new Date(this.currentDate.toLocaleDateString())
      const fromDate = new Date(this.currentDate.toLocaleDateString() + ' ' + this.selectStartTime)
      this.selectEndTime = timeFormat(endDate, 'hh:mm')
      this.popElement.querySelector('.time-area-select').style = `top:${(fromDate.getTime() - startDate.getTime()) * perTimesHeight}px;height:${areaHeight}px;`
      this.popElement.querySelector('.time-line-text-start').style = `top:${(fromDate.getTime() - startDate.getTime()) * perTimesHeight}px;`
      this.popElement.querySelector('.time-line-text-end').style = `top:${(fromDate.getTime() - startDate.getTime()) * perTimesHeight + areaHeight}px;`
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
<style lang='scss' scoped>
@import '@/styles/variables.scss';
$form-headImg-width:35px;
.participants-busy-box{
  width: 100%;
  height: 100%;
  overflow:hidden;
  // padding-top:46px;
  box-sizing: border-box;
  position:relative;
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
$time-select-height:66px;
$bottom-fix-height:50px;
.time-select{
  margin:0;
  height:$time-select-height;
  display:flex;
  justify-content: center;
  align-items: center;
  .time-show{
    border-radius: 18px;
    font-size: 16px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333;
    width:158px;
    height:36px;
    white-space: nowrap;
    display:flex;
    align-items:center;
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
  ::v-deep.hash-calendar{
    margin-top:5px;
  }
  border-bottom:10px solid #F2F3F5;
}
$user-show-height:85px;
.user-show{
    display:flex;
    height:$user-show-height;
    .user-show-list{
        display:flex;
        // overflow: hidden;
        // overflow-x:auto;
        // -webkit-overflow-scrolling: touch;
    }
    .user-item{
        display:flex;
        flex-direction: column;
        width: fit-content;
        align-items: center;
        flex-shrink: 0;
        // width:65px;
        padding:0 5px;
        box-sizing: border-box;
        background-color: #fff;
        &.btn{
            .add-btn{
                width: $form-headImg-width;
                height: $form-headImg-width;
                border-radius:50%;
                text-align: center;
                line-height: $form-headImg-width;
                font-size:15px;
                background: #EBF2FE;
                color:#027AFF;
            }
        }
        &:not(.btn){
            // margin-left:30px;
            // margin-right:30px;
            width:102px;
        }
        .user-item-img{
            position: relative;
            background-color: var(--header-BG-0);
            width: $form-headImg-width;
            height: $form-headImg-width;
            border-radius: 50%;
            text-align: center;
            line-height:$form-headImg-width;
            color: white;
            &.busy:after{
                content:"";
                position:absolute;
                top:25px;
                left:25px;
                width: 10px;
                height: 10px;
                background: #E92216;
                border-radius: 50%;
            }
            span{
                font-size: 7px;
                color:#fff;
            }
            img{
                width: $form-headImg-width;
                height: $form-headImg-width;
                border-radius:50%;
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
            }
        }
        .name{
            font-size: 12px;
            font-family: PingFangSC-Regular, PingFang SC;
            font-weight: 400;
            color: #333333;
            line-height: 17px;
            margin-top:5px;
            color:#333;
            white-space: nowrap;
            &.gray{
                color:#999;
            }
        }
    }
}

// 表格线
$time-line-height: 30px;
$time-line-time-box-width:65px;
$scroll-top-distance:15px;
.time-line-box{
  width: 100%;
  height:calc(100% - #{$time-select-height} - #{$user-show-height} - #{$bottom-fix-height} - #{$scroll-top-distance});
  overflow: hidden;
  display:flex;
  // padding-bottom:15px;
  &#vert-scroll-content{
    height:calc(100% - #{$time-select-height} - #{$user-show-height} - #{$bottom-fix-height});
  }
}
.time-line-time-box{
  font-size: 12px;
  text-align: center;
  width: $time-line-time-box-width;
//   min-height: $time-line-height;
  // border-right: 1px solid gainsboro;
//   position:fixed;
//   z-index:3;
  background-color:#fff;
  // overflow:hidden;
  // overflow-y:auto;
  height: 100%;
  -webkit-overflow-scrolling: touch;
  flex-shrink: 0;
  position:relative;
}
.time-line-text-box{
  margin-top: 6.4px;
  height: 100%;
  position:relative;
  // z-index:2;
  width:100%;
}
.user-meeting-box{
  position:absolute;
  left:0;
  top:0;
}
.time-line-current{
  position:absolute;
  left:0;
  width:100%;
  height:1px;
  background:$current-color;
  min-width:100%;
  &:before{
    content:"";
    display:inline-block;
    width: 5px;
    height: 5px;
    background:$current-color;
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
  }
}
.user-meeting-inner-box{
    position:absolute;
    background-color:#E7F1FF;
}
.time-line-time-div{
  height: $time-line-height;
  color: #999999;
  border-right: 1px solid #EAEEFA;
}
.time-line-text-div{
  padding-left: 12.8px;
  border-top: 1px solid #EAEEFA;
  padding-top: 6.4px;
  min-width: 100%;
  height: $time-line-height;
}
.select-time{
  color:$reserve-color;
  position: absolute;
  right: 18px;
  &.red{
    color:red;
  }
}

.foot-bottom-info{
  position:absolute;
  left:0;
  right:0;
  bottom:0;
  background-color:#F1F1F0;
  z-index: 11;
  -webkit-transform: translate3d(0,0,2px); // 解决在ios端z-index失效问题
  transform: translate3d(0,0,2px); // 解决在ios端z-index失效问题
  padding:0 15px;
  .foot{
    width:100%;
    padding:5px 0;
    display:flex;
    justify-content: space-between;
    align-items: center;
    height:50px;
    .info{
      color:#333;
      .date-info{
        font-size:12px;
        line-height: 22px;
      }
      .busy-info{
        font-size:10px;
        color:$reserve-color;
        &.red{
          color:red;
        }
      }
    }
    .van-button{
      height:unset;
      border:none;
      font-size: 12px;
      color: $reserve-color;
      padding:2px 0;
      background-color: unset;
      border-radius: 5px;
      font-family: PingFangSC-Semibold, PingFang SC;
      margin:0;
      font-weight:500;
      width:80px;
      height:30px;
      border:none;
    }
  }
}
.scroll-content{
  width:100%;
  height:100%;
  position:relative;
  overflow:hidden;
  padding-top:$scroll-top-distance;
  .hori-scroll-view{
    overflow:auto hidden;
    position:relative;
    height:100%;
    z-index:1;
  }
  .vert-scroll-view{
    position:absolute;
    top:$scroll-top-distance;
    left:0px;
    height:100%;
    z-index:2;
    -webkit-transform: translate3d(0,0,1px); // 解决在ios端z-index失效问题
    transform: translate3d(0,0,1px); // 解决在ios端z-index失效问题
    background:#fff;
  }
}
</style>
