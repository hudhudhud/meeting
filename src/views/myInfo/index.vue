<template>
  <div class="dashboard">
    <div class="myInfo-head">
      <div class="head-info">
        <div class="head-info-left">
          <div class="head-info-icon">
            <img
              style="width:56px;height:56px;border-radius:50%;"
              :src="this.$store.getters.avatar"
            >
          </div>
          <div class="head-info-label">
            <div class="head-info-username">{{ this.$store.getters.name }}</div>
            <div class="label-role"> {{ this.$store.getters.role }} </div>
          </div>
        </div>

        <!-- 90天未签到次数:没有未签到就是A ,大于等于3次就是C,其余B -->
        <div v-if="!meetingSumDataLoading&&meetingSumData.creditLevel" class="label-level">
          <span class="label-level-code">{{ meetingSumData.creditLevel }}</span>
          <span class="label-level-title">信用等级</span>
        </div>
      </div>
      <div v-if="!meetingSumDataLoading" class="head-prompt">
        <div v-if="meetingSumData.noSignInCount===0" class="prompt-info"><van-icon name="success" /> 您的会议室预订信誉良好，请继续保持！</div>
        <div v-else-if="meetingSumData.canSchedule&&meetingSumData.noSignInCount>0" class="prompt-info prompt-warn">
          <van-icon name="fail" />您在最近{{ meetingSumData.defineViolationDay }}天内已累计{{ meetingSumData.noSignInCount }}次会议室未签到，未来可能会限制您预定会议室!
        </div>
        <div v-else-if="meetingSumData.noSignInCount>=meetingSumData.meetingViolationCount" class="prompt-info prompt-warn">
          <van-icon name="fail" />您在最近{{ meetingSumData.defineViolationDay }}天内已累计{{ meetingSumData.noSignInCount }}次会议室未签到，截止到 {{ dateFormat('YYYY-mm-dd', new Date(maxTime).setDate(new Date(maxTime).getDate() + meetingSumData.defineViolationPenaltyDay)) }}暂停会议室预定权限
        </div>
        <div v-else class="prompt-info prompt-warn">
          <van-icon name="fail" />您在最近{{ meetingSumData.defineViolationDay }}天内已累计{{ meetingSumData.noSignInCount }}次会议室未签到，累计{{ meetingSumData.meetingViolationCount }}次未签到将暂停一个月会议室预订权限！
        </div>
      </div>
    </div>
    <div class="myInfo-content">
      <!-- <div class="meeting-info">
        <div class="meeting-info-title">我的会议数据(次)</div>
        <div class="meeting-info-content">
          <div class="meeting-info-content-item">
            <div class="item-value">{{ meetingSumData.orderCount }}</div>
            <div class="item-name">预约会议</div>
          </div>
          <div class="meeting-info-content-item">
            <div class="item-value">{{ meetingSumData.attendCount }}</div>
            <div class="item-name">已参加会议</div>
          </div>
          <div class="meeting-info-content-item">
            <div class="item-value">{{ meetingSumData.previewAttendCount }}</div>
            <div class="item-name">待参加会议</div>
          </div>
        </div>
        <div class="meeting-info-content">
          <div class="meeting-info-content-item">
            <div class="item-value">{{ meetingSumData.orderRoomCount }}</div>
            <div class="item-name">预约会议室</div>
          </div>
          <div class="meeting-info-content-item">
            <div class="item-value">{{ meetingSumData.signInCount }}</div>
            <div class="item-name">已签到</div>
          </div>
          <div class="meeting-info-content-item">
            <div class="item-value">{{ meetingSumData.noSignInCount }}</div>
            <div class="item-name">未签到</div>
          </div>
        </div>
      </div> -->
      <div v-if="nosigninMeetData!=null && nosigninMeetData.length>0" class="module">
        <div class="module-title">
          <div>会议室未签到记录<span>(90天内数据)</span></div>
        </div>
        <div class="unsign-record-content">
          <template v-for="(item, index) in nosigninMeetData">
            <div v-if="index<3||showMoreNoSignMeet" :key="item.id" class="unsign-record-content-item">
              <div class="unsign-content">
                <div class="unsign-content-top-info">
                  <div class="left-info">
                    <div class="unsign-content-subject">{{ item.subject }}</div>
                    <div class="data-info">{{ dateFormat('YYYY-mm-dd ',item.startTime) }}</div>
                  </div>
                  <div class="unsign-appeal">
                    <div v-if="item.signInStatus==='AUTO_RELEASE'||item.signInStatus==='APPEAL_REJECT'||item.signInStatus==='NO_SIGN_IN'" class="appeal unsign-appeal-btn" @click="showAppealPop(item)">立即申诉</div>
                    <div v-else-if="item.signInStatus==='APPEALED'" class="appealed unsign-appeal-btn">申诉中</div>
                  </div>
                </div>
                <div class="unsign-content-info">{{ item.roomName }} 未签到，有疑问可联系管理员（{{ item.roomAdminName }} {{ item.roomAdminAccount }}）</div>
              </div>
            </div>
          </template>
          <div v-if="nosigninMeetData.length>3" class="more-data">
            <div v-if="!showMoreNoSignMeet" @click="showMoreNoSignMeet=true">更多记录<van-icon name="arrow-down" /></div>
            <div v-else @click="showMoreNoSignMeet=false">收起<van-icon name="arrow-up" /></div>
          </div>
        </div>
      </div>
      <!-- <div class="frequent-room">
        <div class="frequent-room-title">常用会议室</div>
        <van-swipe class="my-swipe" indicator-color="#D8D8D8">
          <van-swipe-item v-for="(item,index) in frequentMeetingRoomData" :key="index">
            <div>
              <div class="frequent-room-content">
                <div>
                  <div class="meetingInfo-content">
                    <div class="meetingInfo-roomName">{{ item.room.name }}</div>
                    <div v-if="item.meeting!=null&& item.meeting.startTime<new Date().getTime() &&item.meeting.endTime>new Date().getTime()" class="underway">进行中</div>
                    <div v-else class="leisure">空闲</div>
                  </div>
                  <div class="meetingInfo-tag">
                    <a v-if="item.room.capacity!=0" class="meetingInfo-tag-count">{{ item.room.capacity }}人</a>
                    <a v-for="equipment in item.room.roomEquipments" :key="equipment.id"> {{ equipment.name }} </a>
                  </div>
                </div>
                <div class="meetingInfo-order" @click="bookRoom(item.room)"> 预约</div>
              </div>
              <div class="frequent-room-bottom">
                <div class="room-meetingInfo">
                  <span v-if="item.meeting!=null&& item.meeting.startTime<new Date() &&item.meeting.endTime>new Date()">当前会议：{{ dateFormat('mm-dd HH:MM',item.meeting.startTime) }}- {{ dateFormat('HH:MM',item.meeting.endTime) }}</span>
                  <span v-else-if="item.meeting!=null">下一场会议：{{ dateFormat('mm-dd HH:MM',item.meeting.startTime) }} - {{ dateFormat('HH:MM',item.meeting.endTime) }}</span>
                </div>
              </div>
            </div>
          </van-swipe-item>
        </van-swipe>
      </div> -->
      <div class="module help-info">
        <div class="module-title">帮助文档</div>
        <div class="help-info-list">
          <template v-for="(item,i) of helpList">
            <div v-if="i<3" :key="i" class="help-info-list-item">
              <van-cell :title="item.title" is-link @click="showHelpDetail(item)" />
            </div>
          </template>
        </div>
        <div v-if="helpList.length>3" class="more-data">
          <div @click="goMoreHelp">更多<van-icon name="arrow" /></div>
        </div>
      </div>
    </div>
    <van-popup
      v-model="showPopup"
      :overlay="false"
      :class="transitionClass"
      position="right"
      :style="{ height: '100%',width:'100%' }"
    >
      <CreateMeeting
        v-if="showMeetingCreate"
        ref="CreateMeeting"
        :room-id="roomId"
        :room-name="roomName"
        :advance-bookable-days="advanceBookableDays"
        @closeMeetingCreate="closePopupContent()"
        @refresh="refresh()"
      />
      <MyLoading v-model="helpInfoLoading" />
      <div
        v-if="showHelpInfo&&currentHelpInfo"
        class="help-info-detail"
        v-html="currentHelpInfo.description"
      />
      <HelpInfo
        v-if="showHelpInfoList"
        @closeHelpInfo="closePopupContent()"
      />
    </van-popup>
    <van-popup v-model="showDialog" position="bottom" round class="appeal-pop">
      <div v-if="currentMeetRoom" class="title">{{ currentMeetRoom.roomName }}会议室申诉</div>
      <div v-if="currentMeetRoom" class="tip">注：该申诉将提交给管理员（{{ currentMeetRoom.roomAdminName }} {{ currentMeetRoom.roomAdminAccount }}）</div>
      <van-field
        v-model="appeaReason"
        rows="4"
        type="textarea"
        autosize
        placeholder="请输入申诉原因"
      />
      <div class="btns">
        <van-button type="info" @click="showDialog=false">取消</van-button>
        <van-button type="info" @click="handelRemarkAppeal()">提交</van-button>
      </div>
    </van-popup>
  </div>
</template>
<script>
import CreateMeeting from '@/views/meeting/CreateMeeting'
import { getMeetSumData, getNosigninMeetData, frequentMeetingRoom, appealMeeting, helpInfo, helpInfoDetail } from '@/api/myInfo'
import FixIosSlide from '@/views/slidemixin/FixIosSlide'
import HelpInfo from './helpInfo'
import { ImagePreview } from 'vant'
export default {
  name: 'DashBoard',
  components: {
    CreateMeeting,
    HelpInfo
  },
  mixins: [FixIosSlide],
  data() {
    return {
      showDetail: false,
      showDialog: false,
      appealId: null,
      appeaReason: '',
      showMeetingCreate: false,
      roomId: '',
      advanceBookableDays: 30,
      roomName: '',
      showPopup: false,
      meetingId: '',
      appealRemark: '',
      meetingSumDataLoading: false,
      meetingSumData: {},
      nosigninMeetDataLoading: false,
      maxTime: new Date(),
      nosigninMeetData: [],
      frequentMeetingRoomLoading: false,
      frequentMeetingRoomData: [],
      showMoreNoSignMeet: false,
      helpList: [],
      showHelpInfo: false,
      showHelpInfoList: false,
      currentHelpInfo: null,
      helpInfoLoading: false,
      currentMeetRoom: null
    }
  },
  watch: {
    showPopup(val) {
      if (val) {
        if (this.showHelpInfoList || this.showHelpDetail) {
          document.title = '帮助文档'
        }
      } else {
        document.title = '我的'
      }
    }
  },
  mounted() {
    this.getMeetSumData()
    this.getNosigninMeetData()
    this.frequentMeetingRoom()
    this.getHelpInfo()
  },
  destroyed() {
    window.removeEventListener('popstate', this.closePopupContent, false)
  },
  methods: {
    bookRoom(room) {
      this.showPopup = true
      this.showMeetingCreate = true
      this.roomId = room.id
      this.roomName = room.name
      this.advanceBookableDays = room.advanceBookableDays
    },
    dateFormat(fmt, date) {
      let ret = ''
      date = new Date(date)
      const opt = {
        'Y+': date.getFullYear().toString(), // 年
        'm+': (date.getMonth() + 1).toString(), // 月
        'd+': date.getDate().toString(), // 日
        'H+': date.getHours().toString(), // 时
        'M+': date.getMinutes().toString(), // 分
        'S+': date.getSeconds().toString() // 秒
        // 有其他格式化字符需求可以继续添加，必须转化成字符串
      }
      for (const k in opt) {
        ret = new RegExp('(' + k + ')').exec(fmt)
        if (ret) {
          fmt = fmt.replace(
            ret[1],
            ret[1].length === 1 ? opt[k] : opt[k].padStart(ret[1].length, '0')
          )
        }
      }
      return fmt
    },
    refresh() {
      this.showPopup = false
      // window.location.reload()
      this.date = new Date()
      setTimeout(() => {
        this.showMeetingCreate = false
      }, 300)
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
        this.showHelpInfo = false
        this.showHelpInfoList = false
        document.querySelector('.help-info-detail').removeEventListener('click', this.imgPreview)
      }, 300)
    },
    getMeetSumData() {
      this.meetingSumDataLoading = true
      getMeetSumData().then(res => {
        if (res.resultCode === 200) {
          this.meetingSumData = res.data
        }
        this.meetingSumDataLoading = false
      }).catch(error => {
        console.log(error)
        this.meetingSumDataLoading = false
      })
    },
    getNosigninMeetData() {
      this.nosigninMeetDataLoading = true
      getNosigninMeetData().then(res => {
        if (res.resultCode === 200) {
          var dates = []
          this.nosigninMeetData = res.data
          if (res.data !== null && res.data.length > 0) {
            res.data.forEach(x => {
              dates.push(x.startTime)
            })
            this.maxTime = Math.max.apply(null, dates)
            // this.limitTime = this.maxTime.setDate(this.maxTime.getDate() + this.meetingSumData.defineViolationPenaltyDay)
          }
        }
        this.nosigninMeetDataLoading = false
      }).catch(error => {
        console.log(error)
        this.nosigninMeetDataLoading = false
      })
    },
    frequentMeetingRoom() {
      this.frequentMeetingRoomLoading = true
      frequentMeetingRoom().then(res => {
        if (res.resultCode === 200) {
          this.frequentMeetingRoomData = res.data
        }
        this.frequentMeetingRoomLoading = false
      }).catch(error => {
        console.log(error)
        this.frequentMeetingRoomLoading = false
      })
    },
    handelRemarkAppeal() {
      if (this.appeaReason === '' || this.appeaReason === null) {
        this.$toast({
          message: '请填写原因',
          type: 'fail',
          duration: 2 * 1000
        })
        return
      }
      console.log(this.appealId)
      var appealdata = {
        id: this.appealId,
        appealReason: this.appeaReason
      }
      appealMeeting(appealdata).then(res => {
        this.showDialog = false
        this.appealRemark = ''
        this.appealId = ''
        this.getNosigninMeetData()
        this.$toast({
          message: '申诉成功',
          type: 'success',
          duration: 2 * 1000
        })
      }).catch(err => {
        this.$toast({
          message: '申诉失败，失败详情：' + err,
          type: 'error',
          duration: 3 * 1000
        })
      })
    },
    getHelpInfo() {
      helpInfo({
        condition: {
          published: true, // 是否发布
          moduleId: 12// 移动端帮助中心类别id
        },
        pageNo: 1,
        pageSize: 10,
        asc: 1
      }).then(res => {
        if (res.resultCode === 200) {
          this.helpList = res.data.content
        }
      })
    },
    showHelpDetail(item) {
      this.helpInfoLoading = true
      this.currentHelpInfo = null
      helpInfoDetail(item.id).then((res) => {
        this.currentHelpInfo = res.data
        this.$nextTick(() => {
          document.querySelector('.help-info-detail').addEventListener('click', this.imgPreview)
        })
      }).finally(() => {
        this.helpInfoLoading = false
      })
      this.showPopup = true
      this.showHelpInfo = true
      window.addEventListener('popstate', this.closePopupContent, false)
      history.pushState(null, null, document.URL)
    },
    goMoreHelp() {
      this.showPopup = true
      this.showHelpInfoList = true
      window.removeEventListener('popstate', this.closePopupContent, false)
    },
    imgPreview(e) {
      if (e.target.tagName === 'IMG' && (!e.target.parentElement || e.target.parentElement.tagName !== 'A' || !e.target.parentElement.href)) {
        const urls = []
        const imgEles = document.querySelectorAll('.help-info-detail img')
        if (imgEles.length) {
          Array.from(imgEles).forEach(it => {
            urls.push(it.src)
          })
        }
        ImagePreview(urls)
      }
    },
    showAppealPop(item) {
      this.showDialog = true
      this.appealId = item.id
      this.currentMeetRoom = item
    }
  }
}
</script>
<style scoped lang="scss">
@import '@/styles/variables.scss';
.dashboard{
  background-color: #F2F3F5 ;
  height: 100%;
  box-sizing: border-box;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
  overflow-y:auto;
}

.myInfo-head{
  width:100%;
  padding:16px;
  padding-bottom:6px;
  background: #fff;
}
.myInfo-content{
  padding:0 16px;
  // position: absolute;
  // top:136px;
  // &.no-unsigned{
  //   top:120px;
  // }
  // bottom:0px;
  width:100%;
  // overflow: auto;
}
.head-info{
  width:100%;
  display: flex;
  justify-content: space-between;
}
.head-info-left{
  display:flex;
  justify-items: center;
}
.head-info-label{
  margin: 5px 0 7px 10px;
  display:flex;
  flex-direction: column;
  .head-info-username{
    font-size: 16px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 22px;
  }
  .label-role{
    font-size: 12px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #999999;
    margin-top:5px;
    line-height: 17px;
  }
}
.label-level{
  margin-right:20px;
  display:flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  .label-level-code{
    font-size: 16px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 600;
    line-height: 22px;
    color:#000;
    &.code-a{
      color: #8BB726;
    }
    &.code-b{
      color: #EADB1B;
    }
    &.code-c{
      color: #EE9B27;
    }
    &.code-d{
      color: #E02020;
    }
  }
  .label-level-title{
    font-size: 12px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color:#999;
    line-height: 17px;
    margin-top:5px;
  }
}
.head-info-label-item{
    display: flex;
    flex-direction: row;
}
.head-info-label-item>div{
    height: 21px;
background: linear-gradient(270deg, #4BA6FF 0%, #3378FF 100%);

font-size: 11px;
font-family: PingFangSC-Regular, PingFang SC;
font-weight: 400;
// color: #FFFFFF;
line-height: 21px;
padding:0 9px;
border-radius: 9px;
margin-right: 6px;
margin-top: 6px;
}
.head-prompt{
  // margin:0px 12px 12px 12px;
  //   display: flex;
  //   align-items: center;
  //  min-height: 28px;
  //  height:auto !important;
  // height:32px;
  padding: 8px 16px 8px 12px;
  background-color: #fff;
  border-radius: 6px;
  font-size: 12px;
  font-family: PingFangSC-Medium, PingFang SC;
  font-weight: 500;
  line-height: 17px;
}
.prompt-info{
  color: #027AFF;
  display: flex;
  align-items: center;
  .van-icon{
    flex-shrink: 0;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 8px;
    background: #027AFF ;
    color:#fff;
  }
}
.prompt-warn{
  color: red;
  .van-icon-fail{
    background:red;
    color:#fff;
  }
}
.head-info{
    display: flex;
    flex-direction: row;
}
.head-info-label{
    display: flex;
    flex-direction: column;
}
.meeting-info{
    // margin-top:10px;
    display: flex;
    flex-direction: column;
    height: 179px;
background: #FFFFFF;
border-radius: 6px;
}
.meeting-info>div{
    margin: 10px 12px;
}
.meeting-info-title{
    height: 22px;
font-size: 16px;
font-family: PingFangSC-Medium, PingFang SC;
font-weight: 500;
font-weight:bold;
color: #333333;
line-height: 22px;
}

.meeting-info-content{
    display: flex;
    flex-direction: row;

}
.meeting-info-content-item{
    display: flex;
    flex-direction: column;
    align-content: center;
    align-items: center;
}
.item-value{
font-size: 18px;
font-family: PingFangSC-Medium, PingFang SC;
font-weight: 500;
font-weight:bold;
color: #333333;
line-height: 25px;
}
.item-name{
    font-size: 12px;
font-family: PingFangSC-Regular, PingFang SC;
font-weight: 400;
color: #999999;
line-height: 17px;
}
.meeting-info-content>div{
    flex:1;
}
.divide{
  height:1px;
background-color:  #ECECEC;
}
.module{
  padding:0 16px;
    display: flex;
    flex-direction: column;
    // margin-top:10px;
background: #FFFFFF;
border-radius: 6px;
margin-top:10px;
}
.help-info{
  margin-top:12px;
  .van-cell{
    padding-left:0;
    padding-right:0;
  }
  .help-info-list-item{
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 20px;
    &:not(:first-child){
      border-top:1px solid #ECECEC;
    }
  }
}
// .unsign-record>div:first-child{
// margin-right: 12px;
//     margin-left: 12px;
//     margin-top: 12px;
// }
// .unsign-record>div:last-child{
// margin-right: 12px;
//     margin-left: 12px;
// }

.module-title{
  font-size: 15px;
  font-family: PingFangSC-Medium, PingFang SC;
  font-weight: 500;
  color: #333333;
  line-height: 21px;
  span{
    color:#848484;
    font-size:12px;
    margin-left:5px;
  }
  border-bottom:1px solid #F9F9F9;
  padding:10px 0;
}

.unsign-record-content{
    display: flex;
    flex-direction: column;
}
.unsign-record-content-item{
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    background: #FFFFFF;
    padding-top: 15px;
    padding-bottom: 15px;
    align-items: center;
    &:not(:first-child){
      border-top:1px solid #ECECEC;
    }
}
.more-data{
  font-size: 12px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #999999;
  line-height: 17px;
  padding:12px 0 15px 0;
  text-align: center;
  .van-icon{
    margin-left:7px;
  }
  border-top:1px solid #ECECEC;
}
.unsign-content{
  display: flex;
  flex-direction: column;
  width:100%;
  .unsign-content-top-info{
    display:flex;
    align-items: center;
    justify-content: space-between;
    font-size:13px;
    .unsign-content-subject{
      max-width: 70%;
      text-overflow: ellipsis;
      overflow: hidden;
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #333333;
      white-space: nowrap;
    }
    .data-info{
      color:#999;
      padding:0 5px;
      font-size:11px;
    }
    .left-info{
      display:flex;
      align-items: flex-end;
      width:80%;
    }
    .unsign-appeal{
      // width:20%;
      white-space: nowrap;
    }
  }
  .unsign-content-info{
    margin-top:5px;
    font-size:13px;
    color:#999;
    line-height: 22px;
    white-space: pre-wrap;
    .value{
      color:#333;
      a{
        color:#333;
      }
    }
    .svg-icon{
      margin-left:10px;
      transform:rotate(-90deg)
    }
  }
}
.unsign-content-time{
font-size: 12px;
font-family: PingFangSC-Regular, PingFang SC;
font-weight: 400;
color: #999999;
line-height: 17px;
margin-top: 4px;
}
.unsign-appeal-btn{
  // width: 72px;
  // height: 27px;
  border-radius: 14px;
  font-size: 12px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  line-height: 17px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.appeal{
  background: #FFFFFF;
  color:$list-button-color;
  border:none;
  font-size:14px;
  font-weight: 500;
  font-family: PingFangSC-Medium, PingFang SC;
}
.appealed{
  background: #FFFFFF;
  color: #999;
  border:none;
  font-size:14px;
  font-weight: 500;
  font-family: PingFangSC-Medium, PingFang SC;
}
.frequent-room{
    margin-top: 10px;
    // margin-left: 12px;
    // margin-right: 12px;
    background: #FFFFFF;
border-radius: 6px;
display: flex;
flex-direction: column;
}

.my-swipe .van-swipe-item {
   min-height: 109px;
height:auto !important;
width:100%;
  }
  .my-swipe .van-swipe-item>div{
      display: flex;
      flex-direction: column;
      margin-left: 12px;
      margin-right: 12px;
      margin-bottom: 24px;
      justify-content: space-between;
      height: calc(100% - 24px);
  }
  .frequent-room-content{
      display: -webkit-box;
      align-items: center;
  }
  .frequent-room-content>:first-child{
    flex: 1;
  }
  .frequent-room-title{
      font-size: 16px;
font-family: PingFangSC-Medium, PingFang SC;
font-weight: 500;
font-weight:bold;
color: #333333;
line-height: 22px;
margin-top: 13px;
margin-bottom: 11px;
margin-left: 12px;
  }
  .meetingInfo-roomName{
      font-size: 14px;
font-family: PingFangSC-Regular, PingFang SC;
font-weight: 400;
color: #333333;
line-height: 20px;
 overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .meetingInfo-content{
      display: flex;
      flex-direction: row;
  }
  .meetingInfo-order{
      background: #1677FF;
border-radius: 3px;
border: 1px solid #1677FF;
font-size: 12px;
font-family: PingFangSC-Regular, PingFang SC;
font-weight: 400;
color: #FFFFFF;
line-height: 22px;
text-align:center;
width: 56px;
height: 24px;
  }
  .meetingInfo-tag{
      margin-top: 10px;
      margin-bottom: 5px;
      display: flex;
flex-direction: row;
flex-wrap: wrap;
  }
  .meetingInfo-tag a{
   height: 18px;
background: #F8F9FC;
border-radius: 2px;
border: 1px solid #DCE7FF;
font-size: 11px;
font-family: PingFangSC-Regular, PingFang SC;
font-weight: 400;
color: #666666;
line-height: 16px;
 margin-right: 8px;
    padding: 0 8px;
    margin-bottom: 5px;
}
.room-meetingInfo>span{
   margin-right: 8px;
    // padding: 0 8px;
    height: 21px;
background: #EBF2FE;
border-radius: 2px;
font-size: 11px;
font-family: PingFangSC-Medium, PingFang SC;
font-weight: 500;
font-weight:bold;
color: #1677FF;
line-height: 16px;
}
  .leisure{
background: #FFF6F0;
border-radius: 2px;
margin-left:5px;
height: 16px;
font-size: 11px;
font-family: PingFangSC-Medium, PingFang SC;
font-weight: 500;
font-weight:bold;
color: #FE5900;
line-height: 16px;
width:34px;
text-align: center;

}
.underway{
background:#FE5E57;
border-radius: 2px;
margin-left:5px;
height: 16px;
font-size: 11px;
font-family: PingFangSC-Medium, PingFang SC;
font-weight: 500;
font-weight:bold;
color:#FFFFFF;
line-height: 16px;
width:45px;
text-align: center;
}
.help-info-detail{
  width:100%;
  height:100%;
  padding:10px;
  box-sizing: border-box;
  ::v-deep img{
    max-width:100%;
  }
}
.appeal-pop{
  box-sizing: border-box;
  padding:10px 16px;
  text-align: center;
  min-height: 250px;
  .title{
    padding:5px 0;
    font-size:16px;
    color:#333;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding:0 20px;
    line-height:22px;
  }
  .tip{
    font-size:12px;
    color:#999;
    line-height: 20px;
  }
  .btns{
    display:flex;
    justify-content: space-around;
    height:50px;
    position:absolute;
    bottom:0;
    left:0;
    right:0;
  }
  .van-button{
    background-color:#fff;
    border:none;
    border-top: 1px solid #eff0ef;
    color:#000;
    flex-grow: 1;
    ::v-deep.van-button__text{
      font-weight: 500;
    }
    &:not(:last-child){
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
  }
  .van-cell::after{
    border:none;
  }
  .van-cell{
    border-top: 1px solid #EFECEC;
    margin-top:10px;
    padding:10px 0;
  }
}
</style>
<style>
.van-swipe__indicator{
background-color: #4BA6FF;
}
</style>

