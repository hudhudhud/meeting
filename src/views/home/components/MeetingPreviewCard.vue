<template>
  <div class="meeting-preview-card" @click="handleClick">
    <div class="meeting-preview-card__header">
      <div class="clearfix meeting-preview-card__header_item">
        <div class="meeting-preview-card__header_left" :class="{'has-time-tip':meetingStatus==='未开始'}">
          <div class="meeting-preview-card__header_left_title">
            <span class="title">{{ title }} </span>
            <span v-if="masterId" class="cycle-tag">周期</span>
          </div>
          <template v-if="isOnline&&meetingOnline">
            <div v-if="meetingOnline.onlineCode=='TENCENT'||meetingOnline.onlineCode=='TENCENT_BIDDING'" class="meeting-preview-card__header_left_type">
              <img src="../../../assets/images/home/talent.png" alt="" class="img-type">
              <span>{{ meetingOnline.meetingCode }}</span>
              <img src="../../../assets/images/home/copy.png" alt="" class="img-copy" @click.stop="copy(meetingOnline.meetingCode)">
            </div>
            <div v-else-if="meetingOnline.onlineCode=='LYNC'" class="meeting-preview-card__header_left_type">
              <img src="../../../assets/images/home/skype.png" alt="" class="img-type">
              <span>{{ meetingOnline.onlineInfo }}</span>
              <img src="../../../assets/images/home/copy.png" alt="" class="img-copy" @click.stop="copy(meetingOnline.onlineInfo)">
            </div>
          </template>
          <!-- <span v-if="source !== 'PLATFORM'" class="meeting-preview-card__header_left_icon"><img src="@/assets/images/sync.png" style="width:20px;vertical-align: top;margin-top: 11px;margin-left: 7px;" alt=""></span> -->
        </div>
        <div v-if="['即将开始','进行中','已结束'].indexOf(meetingStatus)>-1" class="meeting-preview-card__header_right">
          <div class="meeting-preview-card__header_right_status" :class="[statusBgClass]">{{ meetingStatus }}</div>
        </div>
        <div v-else-if="meetingStatus==='未开始'" class="meeting-preview-card__header_right_tip"><span>{{ disTimeFromNow }}后开始</span></div>
        <!-- <div v-if="signInStatus" class="meeting-preview-card__header_sign-in-status" :style="{color: signInStatus == '会议室未签到' ? 'red' : 'green'}">{{ signInStatus }}</div> -->
      </div>
    </div>
    <div class="meeting-preview-card__body">
      <!-- <div class="meeting-preview-card__body_title">
        {{ title }}
      </div> -->
      <div v-if="location&&location.length>0" class="meeting-preview-card__body_location_sign">
        <div class="meeting-preview-card__body_location">
          <!-- <span class="meeting-preview-card__body_location_icon"><svg-icon icon-class="location" /></span> -->
          <!-- <img class="meeting-preview-card__body_location_icon" src="../../../assets/images/home/location.png" /> -->
          <span class="meeting-preview-card__body_location_text"><span v-for="(item ,index ) in location" :key="index">{{ item }}</span></span>
        </div>
        <div v-if="signInStatus&&!showSignBtn" class="meeting-preview-card__body_sign">
          <span>{{ signInStatus }}</span>
        </div>
      </div>
      <div class="last-line">
        <div class="meeting-preview-card__body_member">
          <!-- <img class="meeting-preview-card__body_member_icon" src="../../../assets/images/home/info.png" /> -->
          <span class="meeting-preview-card__body_member_text">{{ timeperiod }}</span>
          <span v-if="partcipant" class="meeting-preview-card__body_member_text split">|</span>
          <span class="meeting-preview-card__body_member_text">{{ partcipant }}</span>
        </div>
        <div v-if="showSignBtn||showJoinMeetingBtn" class="meeting-preview-card__btns">
          <!-- 签到会议开始前后20分钟显示 -->
          <van-button v-if="showSignBtn" plain type="info" class="sign-btn" @click.stop="signMeeting" :class="{disabled:showSign===0}">
            {{ showSign===0?'待签到':'待签到' }}
          </van-button>
          <van-button v-if="showJoinMeetingBtn" plain type="info" class="attend-btn" @click.stop="goto(meetingOnline.onlineInfo)">入会</van-button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { timeFormat } from '@/utils/format'
export default {
  name: 'MeetingPreviewCard',
  props: {
    meetingId: {
      type: String,
      default: ''
    },
    source: {
      type: String,
      default: ''
    },
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    location: {
      type: Array,
      default: () => []
    },
    members: {
      type: Array,
      default: function() { return [] }
    },
    signInStatus: {
      type: String,
      default: ''
    },
    remind: { // 提前提醒时间,分钟为单位
      type: Number,
      default: function() { return 15 }
    },
    date: {
      type: Date,
      default: new Date()
    },
    isOnline: {
      type: Boolean,
      default: false
    },
    meetingOnline: {
      type: Object,
      default: null
    },
    meetingStatus: {
      type: String,
      default: ''
    },
    showSign: {
      type: Number,
      default: 0
    },
    // 是否周期会议
    masterId: {
      type: String,
      default: ''
    },
    organizerUserid: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      statusBgClass: '',
      timeperiod: null,
      partcipant: null,
      remainTime: null
    }
  },
  computed: {
    // timeperiod: function() {
    //   const start = new Date(this.startTime)
    //   const end = new Date(this.endTime)
    //   // console.log('console.log(start)')
    //   // console.log(start)
    //   return timeFormat(start, 'hh:mm') + '-' + timeFormat(end, 'hh:mm')
    // },
    // partcipant: function() {
    //   let suffix = ''
    //   if (this.members.length > 3) {
    //     suffix = '&...'
    //   }
    //   return this.members.slice(0, 3).join('&') + suffix
    // },
    // remainTime: function() {
    //   const diff = (this.date).getTime() - new Date(this.startTime).getTime()
    //   const enddiff = (this.date).getTime() - new Date(this.endTime).getTime()
    //   const diffMinutes = diff / (1000 * 60)
    //   const enddiffMinutes = enddiff / (1000 * 60)
    //   if (diffMinutes <= 0 && -diffMinutes > this.remind) {
    //     return '未开始'
    //   } else if (diffMinutes <= 0 && -diffMinutes <= this.remind) {
    //     return '未开始'
    //   } else if (diffMinutes > 0 && enddiffMinutes <= 0) {
    //     return '进行中'
    //   } else {
    //     return '已结束'
    //   }
    // }
    showSignBtn() {
      // 放开签到，防止代订会议，秘书需要代签到
      // if (this.$store.getters.jobNum !== this.organizerUserid) {
      //   return false
      // }
      return this.location && this.location.length > 0 && this.meetingStatus !== '已结束' && this.signInStatus === '未签到' && (this.showSign === 0 || this.showSign === 1) // showSign 0待签到，1可签到，2过了签到时间
    },
    showJoinMeetingBtn() {
      return this.meetingStatus !== '已结束' && this.isOnline && this.meetingOnline && this.meetingOnline.onlineInfo && ['TENCENT', 'TENCENT_BIDDING'].indexOf(this.meetingOnline.onlineCode) > -1
    },
    // 距离会议开始时间，会议状态未开始时显示
    disTimeFromNow() {
      const nowDate = new Date((new Date()).toLocaleDateString())
      const startDate =  new Date(new Date(this.startTime).toLocaleDateString())
      if (nowDate.toLocaleDateString() === startDate.toLocaleDateString()) { // 今天
        const disTimes = (new Date(this.startTime)).getTime() - Date.now()
        const hours = Math.floor(disTimes / 1000 / 60 / 60)
        const minutes = Math.floor(disTimes / 1000 / 60)
        return (hours >= 1 ? hours + '小时' : minutes + '分钟')
      } else {
        const days = (startDate.getTime() - nowDate.getTime()) / 1000 / 60 / 60 / 24
        return days + '天'
      }
    }
  },
  watch: {
    meetingStatus: {
      deep: true,
      immediate: true,
      handler(val) {
        if (val === '即将开始') { // 30分钟内
          this.statusBgClass = 'ready'
        } else if (val === '进行中') {
          this.statusBgClass = 'ing'
        } else if (val === '已结束') {
          this.statusBgClass = 'over'
        }
      }
    },
    date: {
      deep: true,
      immediate: true,
      handler(val) {
        // console.log('刷新刷新')
        this.getTimeperiod()
        this.getPartcipant()
        // this.getRemainTime()
      }
    }
  },
  created() {
    this.getTimeperiod()
    this.getPartcipant()
    // this.getRemainTime()
  },
  methods: {
    getTimeperiod() {
      const start = new Date(this.startTime)
      const end = new Date(this.endTime)
      // console.log('console.log(start)')
      // console.log(start)
      this.timeperiod = timeFormat(start, 'hh:mm') + '-' + timeFormat(end, 'hh:mm')
    },
    getPartcipant() {
      let suffix = ''
      if (this.members.length > 3) {
        suffix = '&...'
      }
      this.partcipant = this.members.slice(0, 3).join('&') + suffix
    },
    getRemainTime() {
      const diff = (this.date).getTime() - new Date(this.startTime).getTime()
      const enddiff = (this.date).getTime() - new Date(this.endTime).getTime()
      const diffMinutes = diff / (1000 * 60)
      const enddiffMinutes = enddiff / (1000 * 60)
      if (diffMinutes <= 0 && -diffMinutes > this.remind) {
        this.remainTime = '未开始'
      } else if (diffMinutes <= 0 && -diffMinutes <= this.remind) {
        this.remainTime = '未开始'
      } else if (diffMinutes > 0 && enddiffMinutes <= 0) {
        this.remainTime = '进行中'
      } else {
        this.remainTime = '已结束'
      }
    },
    handleClick() {
      this.$emit('click', this.meetingId)
    },
    goto(url) {
      window.open(url, '_blank')
    },
    copy(content) {
      this.$copyText(content).then((e) => {
        this.$toast({
          message: '复制成功！',
          type: 'success'
        })
      }, (e) => {
        this.$toast({
          message: '无法复制！',
          type: 'fail'
        })
      })
    },
    signMeeting() {
      if (this.showSign === 0) {
        return
      }
      this.$emit('signMeeting')
    }
  }
}
</script>
<style scoped lang="scss">
@import '@/styles/variables.scss';
.meeting-preview-card{
    border-radius: 8px;
    /* border: 1px solid #ebeef5; */
    background-color: #fff;
    // overflow: hidden;
    color: #303133;
    /* transition: .3s; */
    /* box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%); */
    // margin-top:12px;
    margin-bottom:12px;
    padding-top:10px;
    padding-bottom:0;
    width: 100%;
    position:relative;
}
.meeting-preview-card__header{
  padding:0 16px;
}
.meeting-preview-card__header_item{
  border-bottom: 1px solid #eee;
  padding-bottom:10px;
}
.meeting-preview-card__header_left{
  // float: left;
  width:80%;
  &.has-time-tip{
    width:75%;
  }
}
.meeting-preview-card__header_left_icon .svg-icon{
  margin-left: 5px;
  height: 18px;
  width: 18px;
  vertical-align: -3px;
}
.meeting-preview-card__header_left_title{
  display:flex;
  align-items: center;
  .title{
    font-size: 17px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #111111;
    line-height: 24px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .cycle-tag{
    border: solid 1px #999;
    border-radius: 2px;
    color: #999;
    padding:2px 5px;
    font-size:11px;
    white-space: nowrap;
    margin-left:5px;
  }
}
.meeting-preview-card__header_left_type{
  display:flex;
  align-items: center;
  margin-top:8px;
  font-size: 13px;
  font-family: PingFangSC-Medium, PingFang SC;
  font-weight: 500;
  color: #666666;
  line-height: 18px;
  .img-type{
    width:20px;
    height:20px;
    margin-right:10px;
  }
  .img-copy{
    width:14px;
    height:14px;
    margin-left:14px;
  }
  span{
    display:inline-block;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width:80%;
  }

}

.meeting-preview-card__header_right{
  // float: right;
  position:absolute;
  right:-13px;
  top:12px;
  // padding: 11px 0px;
}
.meeting-preview-card__header_right_tip{
  position:absolute;
  top:12px;
  right:16px;
  font-size:12px;
  color:#999;
  line-height: 22px;
}
.meeting-preview-card__header_right_status{
  font-size: 12px;
  font-family: PingFangSC-Medium, PingFang SC;
  font-weight: 500;
  line-height: 21px;
  width:74px;
  height:24px;
  text-align: center;
  &.ready{
    background:url(../../../assets/images/home/ready.png) no-repeat;
    background-size:contain;
    color: #00B578;
  }
  &.ing{
    background:url(../../../assets/images/home/ing.png) no-repeat;
    background-size:contain;
    color: #fff;
  }
  &.over{
    background:url(../../../assets/images/home/over.png) no-repeat;
    background-size:contain;
    color: #777;//#8E8D8D
  }
}

.meeting-preview-card__header_sign-in-status {
  float: right;
  padding-right: 10px;
  font-size: 13px;
  line-height: 44px;
  color: #666;
}

.meeting-preview-card__body{
  padding:0 16px;
}
.meeting-preview-card__body_location_sign{
  margin-top: 10px;
  display:flex;
  justify-content: space-between;
  align-items: center;
}
.meeting-preview-card__body_sign{
  font-size: 12px;
  font-weight: 500;
  color:#999;
  &.unsigned{
    color: #FF5E1A;
  }
  line-height: 17px;
}
.meeting-preview-card__body_location{
  line-height: 20px;
  width: 80%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #999999;
}
.meeting-preview-card__body_location_icon{
 margin-right: 7px;
 font-size: 15px;
 width:12px;
 height:12px;
}
.meeting-preview-card__body_location_text{
  font-size: 13px;
  line-height: 18px;
  margin-top: 1px;
  vertical-align: top;
  span:not(:last-child)::after {
    content: '、';
  }
}
.meeting-preview-card__body_member{
  flex-grow: 1;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}
.meeting-preview-card__body_member_icon{
 margin-right: 7px;
 font-size: 13px;
 width:12px;
 height:12px;
}
.meeting-preview-card__body_member_text{
  font-size: 13px;
  color: #999999;
  line-height: 18px;
  &.split{
    margin:0 8px 0 8px;
  }
}
.last-line{
  display:flex;
  justify-content: space-between;
  align-items: center;
  padding:10px 0;
  flex-wrap: nowrap;
}
.meeting-preview-card__btns{
  // display:flex;
  // justify-content: flex-end;
  // padding-bottom:16px;
  // padding-right:16px;
  flex-shrink: 0;
  .van-button{
    height:unset;
    background: #FFFFFF;
    border-radius: 16px;
    border: none;
    color:$list-button-color;
    font-size: 14px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    padding:5px 15px;
    padding-right:0;
    &:not(:last-child){
      padding-right:15px;
      &:after{
        content: "";
        position: absolute;
        right: 0px;
        top:50%;
        transform: translateY(-50%);
        height: 18px;
        width: 1px;
        display: inline-block;
        background-color: #ebebeb;
      }
    }
    &.disabled{
      color:#999;
    }
  }
  // .attend-btn{
  //   color: #027AFF;
  //   border-color:#027AFF;
  // }
  // .sign-btn{
  //   color: #FF5E1A;
  //   border-color:#FF5E1A;
  // }
}
</style>
