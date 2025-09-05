<template>
  <div class="app-wrapper">
    <div class="app-section">
      <!-- <div class="app-box"> -->
        <!-- <Home v-if="active === 'home'" ref="home" @openMeetingDetail="openMeetingDetail" @openSyncSetting="openSyncSetting" /> -->
        <Calendar v-if="active === 'home'" ref="home" @openMeetingDetail="openMeetingDetail" @createMeeting="openMeetingCreate" />
        <RoomIndex
          v-else-if="active === 'room'"
          :is-inline="false"
        />
        <MyInfo
          v-else-if="active === 'my'"
          :is-inline="false"
        />
      <!-- </div> -->
      <div v-if="active === 'home'" class="add-btn" v-drag>
        <svg-icon icon-class="add" @click="showPopup=true,showMeetingCreate=true,attandanceUsers=[],rooms=[],startTime=null,endTime=null" />
        <div class="safe-area-inset"></div>
      </div>
      <div class="safe-area-inset"></div>
    </div>
    <van-tabbar v-model="active" style="position: fixed;">
      <van-tabbar-item name="home">
        <span>日历</span>
        <template v-slot:icon="props">
          <svg-icon v-show="props.active" icon-class="meeting-active" />
          <svg-icon v-show="!props.active" icon-class="meeting-inactive" />
        </template>
      </van-tabbar-item>
      <van-tabbar-item name="room">
        <span>会议室</span>
        <template v-slot:icon="props">
          <svg-icon v-show="props.active" icon-class="room-active" />
          <svg-icon v-show="!props.active" icon-class="room-inactive" />
        </template>
      </van-tabbar-item>
      <van-tabbar-item name="my">
        <span>我的</span>
        <template v-slot:icon="props">
          <img v-show="props.active" src="@/assets/images/myInfo-active.png" style="width:21px;height:21px" alt="">
          <img v-show="!props.active" src="@/assets/images/myInfo-inactive.png" style="width:21px;height:21px" alt="">
        </template>
      </van-tabbar-item>
    </van-tabbar>

    <van-popup
      v-model="showPopup"
      :overlay="false"
      :class="transitionClass"
      position="right"
      :style="{
        height:'100%',
        width:'100%',
        top: 0,
        bottom: 0,
        transform: 'none'
      }"
    >
      <CreateMeeting
        v-if="showMeetingCreate"
        ref="CreateMeeting"
        :room-id="roomId"
        :room-name="roomName"
        :rooms="rooms"
        :attandance-users="attandanceUsers"
        :advance-bookable-days="advanceBookableDays"
        @closeMeetingCreate="closePopupContent()"
        @refresh="refresh()"
        :start="startTime"
        :end="endTime"
      />
      <MeetingDetail
        v-if="showMeetingDetail"
        ref="meetingDetail"
        :meeting-id="currentMeetingId"
        @changeShow="closeDetail"
        @closeMeetingDetail="closePopupContent()"
        @refresh="refresh()"
      />
      <SyncCalendar
        v-if="showSyncCalendar"
        ref="syncCalendar"
        @closeSyncCalendar="closePopupContent()"
        @refresh="refresh()"
      />
    </van-popup>
  </div>
</template>
<script>
// import Home from './index'
import Calendar from './calendar'
import RoomIndex from '@/views/meetingroom/RoomIndex'
import MyInfo from '@/views/myInfo'
import CreateMeeting from '@/views/meeting/CreateMeeting'
import MeetingDetail from '@/views/meeting/detail'
import SyncCalendar from '@/views/setting/syncCalendar'
import 'vant/lib/index.css'
import FixIosSlide from '@/views/slidemixin/FixIosSlide'
export default {
  name: 'Layout',
  components: {
    // Home,
    Calendar,
    CreateMeeting,
    RoomIndex,
    MyInfo,
    MeetingDetail,
    SyncCalendar
  },
  mixins: [FixIosSlide],
  data() {
    return {
      active: null,
      showPopup: false,
      showMeetingCreate: false,
      showMeetingDetail: false,
      showSyncCalendar: false,
      currentMeetingId: 0,
      meetingId: null,
      roomId: null,
      roomName: null,
      advanceBookableDays: 30,
      attandanceUsers: [],
      rooms: [],
      startTime: null,
      endTime: null
    }
  },
  watch: {
    showPopup(val) {
      if (val) {
        if (this.showMeetingCreate) {
          document.title = '创建会议'
        } else if (this.showMeetingDetail) {
          document.title = '会议详情'
        }
      } else {
        document.title = '我的会议'
      }
    },
    active(val) {
      if (val === 'home') {
        document.title = '我的会议'
      } else if (val === 'room') {
        document.title = '会议室'
      } else if (val === 'my') {
        document.title = '我的'
      }
    }
  },
  created() {
    this.active = 'home'
  },
  mounted() {
    console.log('show layout')
    console.log('show home')

    if (this.$route.query.meetingId) {
      this.meetingId = this.$route.query.meetingId
      this.openMeetingDetail(this.meetingId)
      // 清空参数
      this.$router.replace({ query: {}})
      console.log(this.$route)
    }
    if (this.$route.query.roomId && this.$route.query.roomName) {
      this.roomId = Number(this.$route.query.roomId)
      this.roomName = this.$route.query.roomName
      this.advanceBookableDays = Number(this.$route.query.advanceBookableDays)
      this.openMeetingCreate()
      // 清空参数
      this.$router.replace({ query: {}})
      console.log(this.$route)
    }
    // this.setShare()
  },
  methods: {
    openSyncSetting() {
      this.showPopup = true
      this.showSyncCalendar = true
    },
    openMeetingCreate({ startTime, endTime }) {
      console.log('openMeetingCreate', startTime, endTime)
      this.showPopup = true
      this.showMeetingCreate = true
      this.startTime = startTime || null
      this.endTime = endTime || null
    },
    openMeetingDetail(id) {
      console.log(id)
      this.currentMeetingId = id
      this.showPopup = true
      this.showMeetingDetail = true
    },
    onConfirm(obj) {
      console.log(obj)
    },
    onCancel() {
      console.log('oncancel')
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
      setTimeout(() => {
        this.showMeetingCreate = false
        this.showMeetingDetail = false
        this.showSyncCalendar = false
      }, 300)
    },
    refresh() {
      this.showPopup = false
      // window.location.reload()
      this.$refs.home.refresh()
      // this.$refs.home.getNearestMeeting()
      setTimeout(() => {
        this.showMeetingCreate = false
        this.showMeetingDetail = false
        this.showSyncCalendar = false
      }, 300)
      // this.setShare()
    },
    closeDetail(v) {
      console.log(v)
      this.showPopup = true
      this.showMeetingCreate = true
      this.showMeetingDetail = false
      if (v && v.type === 'create') {
        this.attandanceUsers = v.attandance
        this.rooms = v.rooms
        document.title = '创建会议'
      }
    }
    // setShare() {
    //   wx.ready(function(){
    //     wx.onMenuShareWechat({
    //     })
    //   })
    // }
  },
  directives: {
    drag: {
      // 指令的定义
      bind: function(el) {
        const odiv = el
        odiv.ontouchstart = (e) => {
          document.body.style = 'overflow:hidden'
          // 算出鼠标相对元素的位置
          const disX = e.touches[0].clientX - odiv.offsetLeft
          const disY = e.touches[0].clientY - odiv.offsetTop
          document.ontouchmove = (e) => {
            // 用鼠标的位置减去鼠标相对元素的位置，得到元素的位置
            let left = e.touches[0].clientX - disX
            let top = e.touches[0].clientY - disY

            if (left > 0) {
              left = Math.min(document.body.offsetWidth - odiv.offsetWidth, left)
            }
            if (left < 0) {
              left = 0
            }
            if (top > 0) {
              top = Math.min(document.body.offsetHeight - odiv.offsetHeight, top)
            }
            if (top < 0) {
              top = 0
            }
            // 移动当前元素
            odiv.setAttribute('style', `position:fixed;left:${left}px;top:${top}px;bottom:auto;right:auto`)
          }
          document.ontouchend = (e) => {
            document.body.style = ''
            document.ontouchmove = null
            document.ontouchstart = null
          }
        }
      }
    }
  }
}
</script>
<style scoped lang="scss">
.app-wrapper{
    height:100%;
    // position:fixed;
    width: 100%;
    background-color:#f2f3f5;
}
.app-section{
    // position:absolute;
    // top:0px;
    // bottom:60px;
    // left:0px;
    // right:0px;
    width: 100%;
    // height:100%;
    padding-bottom: 50px;
}
.app-box{
    position:relative;
    height:100%;
    overflow:hidden;
}
.meeting-container{
  position: fixed;
  top: 0;
  bottom: 0px;
  left: 0;
  right: 0;
  z-index: 99;
  background-color: white;
}
.add-btn{
  font-size: 62px;
  position: fixed;
  bottom:60px;
  right:20px;
  z-index:9;
}
.van-hairline--top-bottom::after{
  border-bottom-width: 0;
}
</style>
