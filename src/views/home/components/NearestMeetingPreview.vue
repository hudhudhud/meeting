<template>
  <div class="nearest-meeting-preview" :class="{'isactive':meetingStatus === '会议进行中'}">
    <div v-if="meetingId" @click="handleClick">
      <div class="nearest-meeting-preview__header">
        <div class="nearest-meeting-preview__header_items">
          <div class="nearest-meeting-preview__header_left header-item">
            <div class="nearest-meeting-preview__header_left_time">
              {{ startTimeStr }}
            </div>
            <div class="nearest-meeting-preview__header_left_text">开始时间</div>
          </div>
          <div class="nearest-meeting-preview__header_middle">
            <div class="nearest-meeting-preview__header_middle_time">
              <div class="nearest-meeting-preview__header_middle_time_container" :class="{'isactive':meetingStatus === '会议进行中'}">
                {{ meetingDuration }}
              </div>
            </div>
            <div class="nearest-meeting-preview__header_middle_text">{{ meetingStatus }}</div>
          </div>
          <div class="nearest-meeting-preview__header_right  header-item">
            <div class="nearest-meeting-preview__header_right_time">
              {{ endTimeStr }}
            </div>
            <div class="nearest-meeting-preview__header_right_text">结束时间</div>
          </div>
        </div>
        <div class="nearest-meeting-preview__header_title" :style="{'font-size':location && location.size > 0?'12px':'15px','line-height':location && location.size > 0?'17px':'34px'}">
          {{ title }}
        </div>
        <div class="nearest-meeting-preview__header_location">
          <div v-if="location && location.size > 0">
            地点：<span v-for="(item ,index ) in location" :key="index">{{ item }}</span>
          </div>
        </div>
      </div>
      <div class="nearest-meeting-preview__body">
        <div class="nearest-meeting-preview__body_date">
          {{ host?`主持人：${host}`:'' }}
        </div>
        <div class="nearest-meeting-preview__body_status">
          {{ nearestMeetingDate }}
        </div>
      </div>
    </div>
    <div v-else style="height:139px;font-size:35px;display:flex;align-items:center;text-align:center;padding-bottom:15px;"><div style="flex:1;">最近暂无会议</div></div>
  </div>
</template>
<script>
import { timeFormat } from '@/utils/format'
export default {
  name: 'NearestMeetingPreview',
  props: {
    meetingId: {
      type: String,
      default: ''
    },
    startTime: {
      type: String,
      default: ''
    },
    endTime: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: ''
    },
    location: {
      type: Array,
      default: () => []
    },
    members: {
      type: Array,
      default: function() {
        return []
      }
    },
    remind: {
      // 提前提醒时间,分钟为单位
      type: Number,
      default: function() {
        return 15
      }
    },
    date: {
      type: Date,
      default: new Date()
    }
  },
  data() {
    return {
      startTimeStr: null,
      endTimeStr: null,
      nearestMeetingDate: null,
      meetingStatus: null,
      host: null,
      meetingDuration: null
    }
  },
  watch: {
    date: {
      deep: true,
      immediate: true,
      handler(val) {
        // console.log('刷新刷新head')
        this.getHost()
        this.getMeetingDuration()
        this.getStartTimeStr()
        this.getEndTimeStr()
        this.getNearestMeetingDate()
        this.getMeetingStatus()
      }
    }
  },
  created() {
    this.getHost()
    this.getMeetingDuration()
    this.getStartTimeStr()
    this.getEndTimeStr()
    this.getNearestMeetingDate()
    this.getMeetingStatus()
  },
  methods: {
    getStartTimeStr: function() {
      const start = new Date(this.startTime)
      this.startTimeStr = timeFormat(start, 'hh:mm')
    },
    getEndTimeStr: function() {
      const end = new Date(this.endTime)
      this.endTimeStr = timeFormat(end, 'hh:mm')
    },
    getNearestMeetingDate: function() {
      const start = new Date(this.startTime)
      this.nearestMeetingDate = timeFormat(start, 'yyyy-MM-dd')
    },
    getMeetingStatus: function() {
      console.log('meetingStatus')
      const diff = this.date.getTime() - new Date(this.startTime).getTime()
      const enddiff = this.date.getTime() - new Date(this.endTime).getTime()
      const diffMinutes = diff / (1000 * 60)
      const enddiffMinutes = enddiff / (1000 * 60)
      // console.log('diffMinutes')
      // console.log(diffMinutes)
      // console.log('enddiffMinutes')
      // console.log(enddiffMinutes)
      if (diffMinutes <= 0 && -diffMinutes > this.remind) {
        this.meetingStatus = '会议未开始'
      } else if (diffMinutes <= 0 && -diffMinutes <= this.remind) {
        this.meetingStatus = '会议' + Math.floor(-diffMinutes) + '分钟后开始'
      } else if (diffMinutes > 0 && enddiffMinutes < 0) {
        // diffMinutes > 0
        this.meetingStatus = '会议进行中'
      } else {
        // enddiffMinutes < 0
        this.meetingStatus = '会议已结束'
      }
    },
    getHost: function() {
      // let suffix = ''
      // if (this.members.length > 1) {
      //   suffix = '&...'
      // }
      this.host = this.members.join('&')
    },
    getMeetingDuration: function() {
      const tempstart = new Date(this.startTime)
      const tempend = new Date(this.endTime)
      tempstart.setSeconds(0)
      tempstart.setMilliseconds(0)
      tempend.setSeconds(0)
      tempend.setMilliseconds(0)
      const diff = tempend.getTime() - tempstart.getTime()
      const diffMinutes = diff / (1000 * 60)
      const hour = parseInt(diffMinutes / 60)
      const minute = parseInt(diffMinutes % 60)
      if (hour > 0) {
        if (minute > 0) {
          this.meetingDuration = `${hour}小时${minute}分`
        } else {
          this.meetingDuration = `${hour}小时`
        }
      } else {
        this.meetingDuration = `${minute}分钟`
      }
    },
    handleClick() {
      console.log('nearmeetingclick')
      this.$emit('click', this.meetingId)
    }
  }
}
</script>
<style scoped lang="scss">
.nearest-meeting-preview {
  border-radius: 8px;
  background-color: #1677FF;
  overflow: hidden;
  color: #ffffff;
  transition: 0.3s;
  padding: 13px 16px 0px 16px;
  width: 100%;
  font-size: 14px;
}
.nearest-meeting-preview.isactive{
  background-color: #FF6057;
}
.nearest-meeting-preview__header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  padding-bottom: 10px;
}
.nearest-meeting-preview__header_items {
  display: -webkit-box;
  display: -webkit-flex;
  display: flex;
}
.header-item{
  flex: 1;
}
.nearest-meeting-preview__header_left {
  /* float: left; */
}
.nearest-meeting-preview__header_left_time {
  font-size: 24px;
  line-height: 29px;
  font-weight: 500;
}
.nearest-meeting-preview__header_middle {
  /* float: left; */
}
.nearest-meeting-preview__header_middle_time {
  height: 29px;
  font-weight: 500;
  padding-top: 3px;
  text-align: center;
  min-width: 130px;
  position: relative;;
}
.nearest-meeting-preview__header_middle_time:after{
    content: "";
    display: block;
    width: 100%;
    height: 1px;
    background: #ffffff;
    margin-top: -12px;
}
.nearest-meeting-preview__header_middle_time_container{
  line-height: 24px;
  font-size: 14px;
  background-color:#FFFFFF ;
  color: #1677FF;
  text-align: center;
  padding:0 18px;
  border-radius: 12px;
  display: inline-block;
}
.nearest-meeting-preview__header_middle_time_container.isactive{
  color: #FF6057;
}
.nearest-meeting-preview__header_middle_text{
  color: #ffffff;
  line-height: 17px;
  font-size: 12px;
  text-align: center;
}
.nearest-meeting-preview__header_right {
  /* float: right; */
}
.nearest-meeting-preview__header_right_time {
  font-size: 24px;
  color: #ffffff;
  line-height: 29px;
  font-weight: 500;
  text-align: right;
}
.nearest-meeting-preview__header_left_text,.nearest-meeting-preview__header_right_text {
    color: hsla(0, 0%, 100%, 0.7);
    line-height: 17px;
    font-size: 12px;
}
.nearest-meeting-preview__header_right_text{
    text-align: right;
}
.nearest-meeting-preview__header_title{
    margin-top: 12px;
    line-height: 17px;
    font-size: 12px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.nearest-meeting-preview__header_location{
  margin-top: 3px;
  line-height: 17px;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  span:not(:last-child)::after {
    content: '、';
  }
}
.nearest-meeting-preview__body {
  line-height: 33px;
}

.nearest-meeting-preview__body_date{
  font-size: 12px;
  float: left;
  width: calc( 100% - 80px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nearest-meeting-preview__body_status{
  font-size: 12px;
    float: right;
}
</style>
