<!--
 * @Description:会议详情
 * @Autor: z22968
 * @Date: 2021-03-02 21:21:07
 * @LastEditors: z22968
 * @LastEditTime: 2021-11-12 09:48:57
-->
<template>
  <div class="meeting-detail-box">
    <div class="meeting-detail-main" :style="{'padding-bottom': (meeting.source==='PLATFORM'&&this.$store.getters.jobNum===meeting.organizerUserid)?'60px':'0'}">
      <div class="module">
        <!-- 标题 -->
        <van-cell class="van-cell-subject" is-link>
          <template #title>
            <span class="title">{{ meeting.subject }}</span>
            <span v-if="meeting.masterId" class="cycle-tag">周期</span>
            <span v-if="meeting.source === 'WECOM' || meeting.source === 'OUTLOOK'" class="cycle-tag">
              {{ meeting.source === 'WECOM' ?'企微同步': 'OutLook同步' }}
            </span>
          </template>
          <template #right-icon>
            <span
              class="right-status"
              :class="{ ready: meeting.meetingStatus === '即将开始', doing: meeting.meetingStatus === '进行中', over: meeting.meetingStatus === '已结束' }"
            >
              {{ meeting.meetingStatus }}
            </span>
          </template>
        </van-cell>
        <!-- 时间 -->
        <van-cell class="van-cell-time">
          <template #title>
            <span>{{ meeting|changeType('time1') }}</span>
            <span style="margin-left: 3px">{{ meeting|changeType('time2') }}</span>
            <span v-if="new Date(meeting.startTime).getDate() === new Date(meeting.endTime).getDate()">-</span>
            <span v-else style="margin-left: 7px;margin-right: 7px">-</span>
            <span>{{ meeting|changeType('time3') }}</span>
            <span style="margin-left: 3px">{{ meeting|changeType('time4') }}</span>
          </template>
          <!-- <template #label>
            <svg-icon v-if="meeting.rooms && meeting.rooms.length>0" icon-class="location" style="margin-right:6px;" />
            <div v-if="meeting.rooms && meeting.rooms.length>0" class="room-name-box">
              <div class="room-name">
                <span v-for="(item,index) in meeting.rooms" :key="index">{{ item.name }}</span>
              </div>
            </div>
            <div class="user-name" style="margin-top:8px;">
              <svg-icon icon-class="member" style="margin-right:6px;margin-top:1px" />
              <span v-for="(item,index) in formatList" :key="index">{{ item.username }}</span>
            </div>
          </template> -->
        </van-cell>
        <!-- 腾讯会议id -->
        <van-cell v-if="meeting.isOnline&&meeting.meetingOnline" class="van-cell-meeting-online">
          <template #title>
            <div v-if="meeting.meetingOnline.onlineCode=='TENCENT'||meeting.meetingOnline.onlineCode=='TENCENT_BIDDING'" class="meeting-online-type">
              <img src="../../assets/images/home/talent.png" alt="" class="img-type">
              <span>{{ meeting.meetingOnline.meetingCode | formatCode }}</span>
              <img src="../../assets/images/home/copy.png" alt="" class="img-copy" @click.stop="copy(meeting.meetingOnline.meetingCode)">
            </div>
            <div v-else-if="meeting.meetingOnline.onlineCode=='LYNC'" class="meeting-online-type">
              <img src="../../assets/images/home/skype.png" alt="" class="img-type">
              <span>{{ meeting.meetingOnline.onlineInfo }}</span>
              <img src="../../assets/images/home/copy.png" alt="" class="img-copy" @click.stop="copy(meeting.meetingOnline.onlineInfo)">
            </div>
          </template>
        </van-cell>
        <div class="divider" />
        <!-- <van-cell v-if="meeting.isOnline&&meeting.meetingOnline.meetingCode" title="腾讯会议" :value="meeting.meetingOnline.meetingCode | formatCode" /> -->
        <!-- 腾讯会议链接 -->
        <!-- <van-cell v-if="meeting.isOnline&&meeting.meetingOnline&&meeting.meetingOnline.onlineCode==='TENCENT'&&meeting.meetingOnline.onlineInfo" class="online-meeting-url" title="腾讯会议">
          <template #default>
            {{ meeting.meetingOnline.meetingCode | formatCode }}
            <span class="online-meeting-botton" @click="goto(meeting.meetingOnline.onlineInfo)">加入会议</span>
            <span class="online-meeting-botton" @click="copy(meeting.meetingOnline.meetingCode,meeting.meetingOnline.onlineInfo)">复制邀请</span>
          </template>
        </van-cell> -->
        <!-- Lync会议链接 -->
        <!-- <van-cell v-if="meeting.isOnline&&meeting.meetingOnline&&meeting.meetingOnline.onlineCode==='LYNC'&&meeting.meetingOnline.onlineInfo" class="online-meeting-url" title="Lync会议">
          <template #default>
            {{ meeting.meetingOnline.meetingCode }}
            <span class="online-meeting-botton" @click="goto(meeting.meetingOnline.onlineInfo)">加入会议</span>
            <span class="online-meeting-botton" @click="copy(meeting.meetingOnline.meetingCode,meeting.meetingOnline.onlineInfo)">复制邀请</span>
          </template>
        </van-cell> -->
        <!-- <van-cell v-if="meeting.isOnline&&meeting.meetingOnline&&meeting.meetingOnline.onlineCode==='TENCENT_BIDDING'&&meeting.meetingOnline.onlineInfo" class="online-meeting-url" title="招投标会议">
          <template #default>
            {{ meeting.meetingOnline.meetingCode | formatCode }}
            <span class="online-meeting-botton" @click="goto(meeting.meetingOnline.onlineInfo)">加入会议</span>
            <span class="online-meeting-botton" @click="copy(meeting.meetingOnline.meetingCode,meeting.meetingOnline.onlineInfo)">复制邀请</span>
          </template>
        </van-cell> -->
        <!-- 主持人 -->
        <van-cell class="van-cell-host-detail" title="主持人">
          <template #right-icon>
            <span v-for="(item,index) in formatList" :key="index" class="host-name" style="margin-left: 5px">{{ item.username }}</span>
          </template>
        </van-cell>
        <!-- 参会人员 -->
        <van-cell class="van-cell-participants-detail" title="参会人" is-link @click="openParticipantsDetail">
          <!-- <template #right-icon>
            <div style="position: absolute;right: 15px;" @click="handleDetailBox">
              <van-icon name="exchange" />
            </div>
          </template> -->
          <template #default>
            <!-- <transition name="van-slide-left"> -->
            <div class="form-headImg-box-out">
              <div class="form-headImg-box">
                <div v-for="(item,index) in meeting.participants" :key="index" class="form-headImg">
                  <span v-if="item.username.length>=2">
                    {{ item.username|filterName }}
                  </span>
                  <img v-if="item.participantType!=='GROUP' && srcMap[item.userId]!==null" :src="srcMap[item.userId]">
                  <img v-else-if="item.participantType==='GROUP'" src="@/assets/images/icon-group3.png" style="background-color:white">
                </div>
              </div>
              <div v-if="meeting.participants&&meeting.participants.filter(it=>it.participantType!=='GROUP').length" class="user-count">
                {{ meeting.participants.filter(it=>it.participantType!=='GROUP').length }}人
              </div>
            </div>
            <!-- </transition> -->

            <!-- <transition name="van-slide-right">
              <div v-if="showDetailBox" class="form-headImg-detail-box">
                <div v-for="(item,index) in meeting.participants" :key="index" class="form-headImg-detail">
                  <div class="form-headImg-detail-header">
                    <span v-if="item.username.length>=2">
                      {{ item.username|filterName  }}
                    </span>
                    <img v-if="srcMap[item.userId]!==null" :src="srcMap[item.userId]">
                  </div>
                  <div class="form-headImg-detail-name">
                    <span v-if="item.username.length>=2">
                      {{ item.username }} {{ item.userJobNumber }}
                    </span>
                  </div>
                </div>
              </div>
            </transition> -->
          </template>
        </van-cell>
        <!-- 外部参会人 -->
        <van-cell v-if="meeting.externalMails && meeting.externalMails.length" class="van-cell-host-detail" title="外部参会人">
          <template #right-icon>
            <div style="text-align: right">
              <div v-for="(item,index) in meeting.externalMails" :key="index" class="host-name">{{ item }}</div>
            </div>
          </template>
        </van-cell>
        <!-- 会议室 -->
        <van-cell v-if="meeting.rooms && meeting.rooms.length>0" class="van-cell-meeting-room" title="会议室">
          <template #default>
            <div class="room-name">
              <span v-for="(item,index) in meeting.rooms" :key="index">{{ item.name }}</span>
            </div>
          </template>
          <template #right-icon>
            <div class="signin-status">
              {{ meeting.signInStatus == 'SIGNED_IN'?'已签到':'未签到' }}
            </div>
          </template>
        </van-cell>
        <!-- 创建人 -->
        <!-- <van-cell class="van-cell-participants-organizer" title="创建人" :value="meeting.organizer" /> -->
        <!-- 创建时间 -->
        <!-- <van-cell class="van-cell-participants-createdTime" title="创建时间" :value="meeting.createdTime |formatDate" /> -->
        <!-- 重复频率 -->
        <van-cell v-if="meeting.masterId&&meeting.recurringRule" class="van-cell-recu" title="重复频率" :value="meeting.recurringRule|filterRecuType" />
        <!-- 结束重复 -->
        <van-cell v-if="meeting.masterId&&meeting.recurringRule" class="van-cell-recu2" title="结束重复" :value="meeting.recurringRule|filterRecurring" />
      </div>
      <!-- <van-cell v-if="meeting.isOnline&&meeting.meetingOnline&&meeting.meetingOnline.onlineCode==='XIAOYU'&&meeting.meetingOnline.onlineInfo" class="online-meeting-url" title="小鱼易连会议">
        <template #default>
          {{ meeting.meetingOnline.meetingCode | formatCode }}
        </template>
      </van-cell> -->
      <!-- 会议议题 -->
      <div class="module">
        <van-collapse v-model="activeNames">
          <van-collapse-item v-if="meeting.content && meeting.content!=='' && meeting.content!==null" title="会议描述" name="1">
            <div
              class="van-cell-content-label"
              v-html="meeting.content"
            />
          </van-collapse-item>
          <!-- 会议内容（Outlook使用）-->
          <van-collapse-item v-if="meeting.outLookContent && meeting.outLookContent!=='' && meeting.outLookContent!==null" name="2" title="会议内容">
            <div
              class="van-cell-content-label"
              v-html="meeting.outLookContent"
            />
          </van-collapse-item>
          <!-- 会议文件 -->
          <van-collapse-item v-if="meeting.meetingFiles && meeting.meetingFiles.length>0" title="附件" name="3" class="file-list">
            <div v-for="(item,index) in meeting.meetingFiles" :key="index" class="file-item-box">
              <img :src="fileDetailType(item.fileName).icon" alt="">
              <span class="name-span van-ellipsis">
                {{ item.fileName }}
              </span>
              <van-button plain type="info" @click="handlePreview(item.fileId)">预览</van-button>
            </div>
          </van-collapse-item>
        </van-collapse>
      </div>
      <div class="safe-area-inset" />
      <div v-if="(meeting.source !== 'OUTLOOK' || isOutLookTencentMeeting) && allBtns.length" class="foot-bottom-fix">
        <div class="foot">
          <!-- 组织者才有如下按钮 -->
          <template v-if="this.$store.getters.jobNum===meeting.organizerUserid && !isOutLookTencentMeeting">
            <!-- 已结束的按钮 -->
            <template v-if="meeting.meetingStatus=='已结束'">
              <!-- <van-button class="van-button-simple" type="info" @click="copyEdit(meeting.participants,meeting.rooms )">复制会议</van-button>
              <van-button v-if="meeting.masterId && meeting.source !== 'WECOM'" class="van-button-simple" type="primary" @click="openMeetingCreate({'text':'修改系列'})">修改系列</van-button>
              <van-button v-if="meeting.masterId" class="van-button-simple" type="info" @click="deleteMeeting({'text':'取消系列'})">取消系列</van-button> -->
              <van-popover
                v-if="allBtns.length>3"
                v-model="showPopover"
                trigger="click"
                :actions="allBtns.filter(it => it.isAction)"
                placement="top"
                get-container=".meeting-detail-box"
                @select="moreBtnSelect"
              >
                <template #reference>
                  <van-button type="primary" icon="ellipsis" />
                </template>
              </van-popover>
              <van-button v-for="(btn,i) of allBtns.filter(it => !it.isAction&&!it.isFixed)" :key="i" class="van-button-simple" type="primary" @click="btn.handler">
                {{ btn.text }}
              </van-button>
            </template>
            <!-- 未结束的按钮 -->
            <template v-else>
              <van-popover
                v-if="allBtns.length>3"
                v-model="showPopover"
                trigger="click"
                :actions="allBtns.filter(it => it.isAction)"
                placement="top"
                get-container=".meeting-detail-box"
                @select="moreBtnSelect"
              >
                <template #reference>
                  <van-button type="primary" icon="ellipsis" />
                </template>
              </van-popover>
              <!-- <van-button v-if="(!meeting.masterId)&&['未开始','即将开始'].indexOf(meeting.meetingStatus)>-1" class="van-button-simple" type="info" @click="deleteMeeting({'text':'取消会议'})">
                取消会议
              </van-button>
              <van-button v-if="meeting.meetingStatus=='进行中'" class="van-button-simple" type="info" @click="overMeeting()">结束会议</van-button> -->
              <van-button v-if="meeting.source !== 'WECOM'" class="van-button-simple edit" type="primary" @click="openMeetingCreate({'text':'修改会议'})">
                修改会议
              </van-button>
              <van-button v-for="(btn,i) of allBtns.filter(it => !it.isAction&&!it.isFixed)" :key="i" class="van-button-simple" type="primary" @click="btn.handler">
                {{ btn.text }}
              </van-button>
            </template>
          </template>
          <van-button v-if="showJoinMeetingBtn" class="van-button-simple" type="info" @click="goto(meeting.meetingOnline.onlineInfo)">
            加入会议
          </van-button>
        </div>
        <div class="safe-area-inset" />
      </div>
    </div>
    <!-- <transition name="van-slide-right">
      <div v-if="showMeetingUpdate" class="meeting-container" />
    </transition> -->
    <van-popup
      v-model="showPopup"
      :overlay="false"
      :class="transitionClass"
      position="right"
      :style="{ height: '100%',width:'100%' }"
    >
      <UpdateMeeting
        v-if="showMeetingUpdate"
        ref="UpdateMeeting"
        :meeting-id="meetingUpdateId"
        :tmp-src-map="srcMap"
        @closeMeetingUpdate="closePopupContent();refresh()"
        @backToHome="backToHome()"
      />
      <ParticipantsDetail
        v-if="showParticipantsDetail"
        ref="ParticipantsDetail"
        :participants-list="meeting.participants"
        :src-map="srcMap"
        @closeParticipantsDetail="closePopupContent()"
      />
      <Organization
        v-if="showOrganization"
        ref="participants"
        :is-host="true"
        title="选择接收人"
        :plain-choose="true"
        @change="userSelectChange"
        @back="closePopupContent"
      />
      <FilePreview
        v-if="showFilePreview"
        :previewUrl="filePreviewUrl"
        @back="closePopupContent"
      />
    </van-popup>
    <MyLoading v-model="showLoading" />
    <van-popup v-model="transferPopVisible" position="bottom" round class="transfer-pop">
      <div class="title">会议室转让</div>
      <van-form @submit="handleTransferConfirm">
        <van-field
          v-model="transferForm.userId"
          label="接收人"
          input-align="right"
          :rules="[{ required: true, message: '请选择接受人' }]"
          right-icon="arrow"
          readonly
          @click-right-icon="selectParticipants"
          @click-input="selectParticipants"
        >
          <template #input>
            <div v-if="transferForm.userImage" class="form-headImg">
              <img :src="transferForm.userImage">
            </div>
          </template>
        </van-field>
        <van-field v-if="new Date().getTime() < meeting.startTime" label="同步取消日程" input-align="right">
          <template #input>
            <van-switch v-model="transferForm.syncCancel" size="20" :disabled="isNoParticipants" />
          </template>
        </van-field>
        <van-field v-else label="同步转让日程" input-align="right">
          <template #input>
            <van-switch :value="true" size="20" :disabled="true" />
          </template>
        </van-field>
        <div class="btns">
          <van-button type="info" native-type="button" @click="transferPopVisible=false">取消</van-button>
          <van-button type="info" :loading="transferLoading" native-type="submit">确认</van-button>
        </div>
      </van-form>
    </van-popup>
  </div>
</template>

<script>
/* eslint-disable no-irregular-whitespace */
import { getAvatar } from '@/api/user'
import UpdateMeeting from '../meeting/update'
import ParticipantsDetail from './components/ParticipantsDetail'
import { getMeeting, deleteMeeting } from '@/api/meeting'
import { downloadMeetingFile, getPreviewFileUrl } from '@/api/file'
import { getBrowserVersion } from '@/utils/index'
import { dismissMeeting, transferMeetingRoom, transferEndMeetingRoom } from '@/api/meeting'
import FixIosSlide from '@/views/slidemixin/FixIosSlide'
import Organization from '@/components/Organization'
import FilePreview from './components/FilePreview'
// import { validUsername } from '../../utils/validate'
export default {
  name: 'MeetingDetail',
  components: { UpdateMeeting, ParticipantsDetail, Organization, FilePreview },
  filters: {
    changeType(value, flag) {
      // console.log(flag)
      var startDate = new Date(value.startTime)
      var endDate = new Date(value.endTime)
      var year = startDate.getFullYear()
      var month = startDate.getMonth() + 1
      var day = startDate.getDate()
      var startHour = startDate.getHours()
      var startMinutes = startDate.getMinutes()
      var endDay = endDate.getDate()
      var endHour = endDate.getHours()
      var endMinutes = endDate.getMinutes()
      month = month < 10 ? '0' + month : month
      endDay = endDay < 10 ? '0' + endDay : endDay
      day = day < 10 ? '0' + day : day
      startHour = startHour < 10 ? '0' + startHour : startHour
      startMinutes = startMinutes < 10 ? '0' + startMinutes : startMinutes
      endHour = endHour < 10 ? '0' + endHour : endHour
      endMinutes = endMinutes < 10 ? '0' + endMinutes : endMinutes
      if (flag === 'time1') {
        return year + '-' + month + '-' + day
      } else if (flag === 'time2') {
        return startHour + ':' + startMinutes
      } else if (flag === 'time3') {
        if (endDay !== day) {
          return year + '-' + month + '-' + endDay
        } else {
          return endHour + ':' + endMinutes
        }
      } else if (flag === 'time4') {
        if (endDay !== day) {
          return endHour + ':' + endMinutes
        } else {
          return ''
        }
      }
    },
    formatCode(num) {
      var result = ''
      if (num.length > 9) {
        var last = num.slice(num.length - 4, num.length)
        var mid = num.slice(num.length - 8, num.length - 4)
        var head = num.slice(0, num.length - 8)
        return head + ' ' + mid + ' ' + last
      } else {
        while (num.length > 3) {
          result = ' ' + num.slice(-3) + result
          num = num.slice(0, num.length - 3)
        }
        if (num) { result = num + result }
        return result
      }
    },
    filterName(val) {
      var tmp = val.split('(')
      var x = tmp[0]
      x = x.trim()
      return x.slice(x.length - 2, x.length)
    },
    filterRecuType(val) {
      var customizedRecurringDays
      var ret = ''
      var weeks = []
      switch (val.recurring_type) {
        case 'DAY':
          return '每天'
        case 'WORK_DAY':
          return '每个工作日'
        case 'WEEK':
          return '每周'
        case 'TWO_WEEK':
          return '每两周'
        case 'MONTH':
          return '每月'
        case 'CUSTOMIZED':
          switch (val.customized_recurring_type) {
            case 'DAY':
              if (val.customized_recurring_step === 1) {
                return '每天'
              } else {
                return '每' + val.customized_recurring_step + '天'
              }
            case 'WEEK':
              customizedRecurringDays = val.customized_recurring_days
              if (val.customized_recurring_step === 1) {
                ret = '每周'
              } else {
                ret = '每' + val.customized_recurring_step + '周'
              }
              if (customizedRecurringDays >= 64) { // 周六
                weeks.push('六')
                customizedRecurringDays = customizedRecurringDays - 64
              }
              if (customizedRecurringDays >= 32) { // 周五
                weeks.unshift('五')
                customizedRecurringDays = customizedRecurringDays - 32
              }
              if (customizedRecurringDays >= 16) { // 周四
                weeks.unshift('四')
                customizedRecurringDays = customizedRecurringDays - 16
              }
              if (customizedRecurringDays >= 8) { // 周三
                weeks.unshift('三')
                customizedRecurringDays = customizedRecurringDays - 8
              }
              if (customizedRecurringDays >= 4) { // 周二
                weeks.unshift('二')
                customizedRecurringDays = customizedRecurringDays - 4
              }
              if (customizedRecurringDays >= 2) { // 周一
                weeks.unshift('一')
                customizedRecurringDays = customizedRecurringDays - 2
              }
              if (customizedRecurringDays >= 1) { // 周日
                weeks.push('日')
                customizedRecurringDays = customizedRecurringDays - 1
              }
              ret = ret + '，周' + weeks.join('、')
              return ret
            case 'MONTH_WEEK':
              if (val.customized_recurring_step === 1) {
                ret = '每月，'
              } else {
                ret = '每' + val.customized_recurring_step + '月，'
              }
              customizedRecurringDays = val.customized_recurring_days
              if (customizedRecurringDays >= 2048) { // 第5个周
                ret += '第5个 '
                customizedRecurringDays = customizedRecurringDays - 2048
              }
              if (customizedRecurringDays >= 1024) { // 第4个周
                ret += '第4个 '
                customizedRecurringDays = customizedRecurringDays - 1024
              }
              if (customizedRecurringDays >= 512) { // 第3个周
                ret += '第3个 '
                customizedRecurringDays = customizedRecurringDays - 512
              }
              if (customizedRecurringDays >= 256) { // 第2个周
                ret += '第2个 '
                customizedRecurringDays = customizedRecurringDays - 256
              }
              if (customizedRecurringDays >= 128) { // 第1个周
                ret += '第1个 '
                customizedRecurringDays = customizedRecurringDays - 128
              }
              if (customizedRecurringDays >= 64) { // 周六
                ret += '周六'
                customizedRecurringDays = customizedRecurringDays - 64
              }
              if (customizedRecurringDays >= 32) { // 周五
                ret += '周五'
                customizedRecurringDays = customizedRecurringDays - 32
              }
              if (customizedRecurringDays >= 16) { // 周四
                ret += '周四'
                customizedRecurringDays = customizedRecurringDays - 16
              }
              if (customizedRecurringDays >= 8) { // 周三
                ret += '周三'
                customizedRecurringDays = customizedRecurringDays - 8
              }
              if (customizedRecurringDays >= 4) { // 周二
                ret += '周二'
                customizedRecurringDays = customizedRecurringDays - 4
              }
              if (customizedRecurringDays >= 2) { // 周一
                ret += '周一'
                customizedRecurringDays = customizedRecurringDays - 2
              }
              if (customizedRecurringDays >= 1) { // 周日
                ret += '周日'
              }
              return ret
            case 'MONTH_DAY':
              if (val.customized_recurring_step === 1) {
                ret = '每月'
              } else {
                ret = '每' + val.customized_recurring_step + '月'
              }
              for (let day = 1; day <= 31; day++) {
                if (Math.pow(2, day - 1) === val.customized_recurring_days) {
                  ret += day + '号'
                }
              }
              return ret
          }
      }
    },
    filterRecurring(val) {
      var date = new Date(val.until_date)
      // console.log(date)

      var y = date.getFullYear()
      var m = date.getMonth() + 1
      m = m < 10 ? ('0' + m) : m
      var d = date.getDate()
      d = d < 10 ? ('0' + d) : d
      return '于' + y + '年' + m + '月' + d + '日 ' + val.until_count + '场会议'
    },
    formatDate(date) {
      date = new Date(date)
      var y = date.getFullYear()
      var m = date.getMonth() + 1
      m = m < 10 ? ('0' + m) : m
      var d = date.getDate()
      d = d < 10 ? ('0' + d) : d
      var h = date.getHours()
      h = h < 10 ? ('0' + h) : h
      var minute = date.getMinutes()
      minute = minute < 10 ? ('0' + minute) : minute
      return y + '-' + m + '-' + d + ' ' + h + ':' + minute
    }
  },
  mixins: [FixIosSlide],
  props: {
    meetingId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      isUpdated: false,
      showLoading: false,
      onlineMeetingUrl: null,
      srcMap: {},
      showSmallBox: true,
      showDetailBox: false,
      meetingUpdateId: null,
      meeting: {
      },
      meetingForm: {
        meetingId: '',
        subject: '', // 会议主题
        roomId: this.roomId === 0 ? undefined : this.roomId, // 会议室id
        startTime: '', // 会议开始时间
        endTime: '', // 会议结束时间
        content: '', // 是否是线上会议
        meetingFiles: [], // 会议附件
        rooms: '',
        isMaster: false,
        masterId: '',
        masterMeeting: '',
        meetingOnline: false,
        outLookContent: '',
        source: '',
        recurringRule: {}
      },
      showPopup: false,
      showMeetingUpdate: false,
      showParticipantsDetail: false,
      showPopover: false,
      showPopover2: false,
      changeFlag: false,
      filePreviewUrl: '',
      showFilePreview: false,
      rooms: [],
      attandance: [],
      activeNames: [],
      // 转让会议室
      transferPopVisible: false,
      transferLoading: false,
      showOrganization: false,
      transferForm: {
        userId: null,
        syncCancel: false,
        userImage: ''
      }
    }
  },
  computed: {
    formatList() {
      if (this.meeting.participants) {
        return this.meeting.participants.filter((item) => {
          // console.log(item)
          return item.role === 'HOST' || item.role === 'ORGANIZER'
        })
      } else {
        return []
      }
    },
    showJoinMeetingBtn() {
      return this.meeting.meetingStatus !== '已结束' && this.meeting.isOnline &&
      this.meeting.meetingOnline && ['TENCENT', 'TENCENT_BIDDING'].indexOf(this.meeting.meetingOnline.onlineCode) > -1
    },
    isOutLookTencentMeeting() { // 是否是outlook上建的腾讯会议，是则无法编辑，复制，取消该会议
      return this.meeting.source === 'OUTLOOK' && (this.meeting.isOnline && this.meeting.meetingOnline && ['TENCENT', 'TENCENT_BIDDING'].indexOf(this.meeting.meetingOnline.onlineCode) > -1)
    },
    allBtns() {
      const self = this
      const btns = []
      if (this.showJoinMeetingBtn) {
        btns.push({ text: '加入会议', isFixed: true })
      }
      if (this.$store.getters.jobNum === this.meeting.organizerUserid && !this.isOutLookTencentMeeting) {
        if (this.meeting.meetingStatus !== '已结束' && this.meeting.source !== 'WECOM') {
          btns.push({ text: '修改会议', isFixed: true })
        }
        if (['未开始', '即将开始'].indexOf(this.meeting.meetingStatus) > -1) {
          btns.push({ text: '取消会议', handler() { self.deleteMeeting({ 'text': '取消会议' }) }, isAction: btns.length >= 2 })
        }
        if (this.meeting.meetingStatus === '进行中') {
          btns.push({ text: '结束会议', handler() { self.overMeeting() }, isAction: btns.length >= 2 })
        }
        btns.push({ text: '复制会议', handler() { self.copyEdit(self.meeting.participants, self.meeting.rooms) }, isAction: btns.length >= 2 })
        if (this.meeting.masterId) {
          btns.push({ text: '取消系列', handler() { self.deleteMeeting({ 'text': '取消系列' }) }, isAction: btns.length >= 2 })
          if (this.meeting.source !== 'WECOM') {
            btns.push({ text: '修改系列', handler() { self.openMeetingCreate({ 'text': '修改系列' }) }, isAction: btns.length >= 2 })
          }
        }
      }
      // 转让会议室按钮
      if (this.$store.getters.jobNum === this.meeting.organizerUserid &&
          this.meeting.source === 'PLATFORM' &&
          this.meeting.rooms && this.meeting.rooms.length > 0 &&
          // 会议未开始 或 会议结束后当天
          (new Date().getTime() < this.meeting.startTime ||
            (this.meeting.endTime < new Date().getTime() && new Date(this.meeting.endTime).toLocaleDateString() === new Date().toLocaleDateString())) &&
          // 2.1之前的周期数据结构有问题
          this.meeting.createdTime > new Date('2024/02/01').getTime()) {
        btns.push({ text: '转让会议室', handler() {
          self.transferPopVisible = true
          self.transferForm.userId = null
          self.transferForm.userImage = null
          // 没有参会人的会议，默认勾选上，并且不能改
          self.transferForm.syncCancel = self.isNoParticipants
        }, isAction: btns.length >= 2 })
      }
      if (btns.length <= 3) {
        btns.forEach(it => { it.isAction = false })
      }
      return btns
    },
    // 是否没有参会人
    isNoParticipants() {
      return !this.meeting.participants ||
      !this.meeting.participants.length ||
      (this.meeting.participants.length === 1 && this.meeting.participants[0].role === 'HOST')
    }
  },
  watch: {
    showPopup(val) {
      if (val) {
        if (this.showMeetingUpdate) {
          document.title = '修改会议'
        } else if (this.showFilePreview) {
          document.title = '预览附件'
        }
      } else {
        document.title = '会议详情'
      }
    }
  },
  created() {
  },
  mounted() {
    console.log('show detail')
    this.getMeeting(this.meetingId)
    history.pushState({ page: 'detail' }, 'test', location.href)
    window.addEventListener('popstate', this.back, false)
  },
  destroyed() {
    // alert('destroyed')
    window.removeEventListener('popstate', this.back, false)
  },
  methods: {
    onSelectUpdate(value) {
    },
    onSelectCancel(value) {
      console.log(value)
    },
    moreBtnSelect(action, index) {
      action.handler()
    },
    openMeetingCreate(value) {
      if (value.text === '修改会议') {
        this.meetingUpdateId = this.meeting.id
      } else {
        this.meetingUpdateId = this.meeting.masterId
      }

      window.removeEventListener('popstate', this.back, false)
      this.showPopup = true
      this.showMeetingUpdate = true
    },
    handelCancel(retunVal) {
      console.log(2222)
      this.$emit('changeShow', retunVal)
    },
    openParticipantsDetail() {
      console.log('openParticipantsDetail')
      window.removeEventListener('popstate', this.back, false)
      this.showPopup = true
      this.showParticipantsDetail = true
    },
    back(e) {
      console.log('detail back')
      const bvs = getBrowserVersion()
      if (bvs.ios || bvs.iPhone || bvs.iPad) {
      // 如果是ios系统
        if (e.state && !e.state.page) {
        // 不是下载文件后的回退
          if (this.isUpdated) {
            this.$emit('refresh')
          } else {
            this.$emit('closeMeetingDetail')
          }
        } else if (e.state && e.state.page === 'detail') {
          // 是下载文件的后退
          return
        } else {
          // 其他情况
          if (this.isUpdated) {
            this.$emit('refresh')
          } else {
            this.$emit('closeMeetingDetail')
          }
        }
      } else {
        if (this.isUpdated) {
          this.$emit('refresh')
        } else {
          this.$emit('closeMeetingDetail')
        }
      }
    },
    getMeeting(id) {
      this.showLoading = true
      getMeeting(id).then(res => {
        if (res.resultCode === 200) {
          this.meeting = res.data
          console.log('meeting:' + JSON.stringify(this.meeting))
          for (let i = 0; i < res.data.participants.length; i++) {
            const element = res.data.participants[i]
            if (element.participantType === 'USER') {
              this.getAvatar(element.userId)
            }
          }
          // wx.ready(function(){
          //   wx.onMenuShareWechat({
          //     title: res.data.subject, // 分享标题
          //     link: 'https://open.weixin.qq.com/connect/oauth2/authorize?appid=wxd21f174c4e35eb87&redirect_uri=https%3A%2F%2Fmagicmeetings.h3c.com%2fmobile%2findex.html%23%2f&response_type=code&scope=snsapi_base&state=entry#wechat_redirect'
          //   })
          // })
        } else {
          this.$toast({
            message: '查询失败！',
            type: 'fail',
            duration: 2 * 1000
          })
        }
        this.showLoading = false
      }).catch(error => {
        this.showLoading = false
        this.$emit('refresh')
        var res = JSON.parse(error)
        this.$toast({
          message: res.msg,
          type: 'fail',
          duration: 2 * 1000
        })
      })
    },
    /**
     * 复制会议
     */
    copyEdit(attandance, rooms) {
      var attandanceUsers = []
      if (attandance != null && attandance.length > 0) {
        attandance.forEach(x => {
          attandanceUsers.push({ id: x.userId, username: x.username })
        })
      }

      const myData = { type: 'create', attandance: attandanceUsers, rooms: rooms }
      console.log(rooms)
      console.log(1111)
      this.handelCancel(myData)
    },
    /**
     * @description: 结束会议
     * @author: z22968
     */
    overMeeting() {
      this.$dialog.confirm({
        title: '提示',
        message: '是否确认结束会议?'
      }).then(() => {
        this.showLoading = true
        // var tmpMeeting = JSON.parse(JSON.stringify(this.meeting))
        // var endDate = new Date()
        // // 清零
        // endDate.setSeconds(0)
        // endDate.setMilliseconds(0)
        // tmpMeeting.endTime = endDate.getTime()
        // delete tmpMeeting.participantUsers
        dismissMeeting(this.meeting.id).then(res => {
          if (res.resultCode === 200) {
            this.isUpdated = true
            this.$toast({
              message: '结束会议成功！',
              type: 'success',
              className: 'toast-style'
            })
            this.getMeeting(this.meetingId)
            this.showLoading = false
          } else {
            this.$toast({
              message: '结束会议失败！',
              type: 'fail',
              className: 'toast-style'
            })
          }
        })
      }).catch(() => {
        this.showLoading = false
      })
    },
    deleteMeeting(value) {
      var single = true
      if (value.text === '取消系列') {
        single = false
      }
      this.$dialog.confirm({
        title: '提示',
        message: single ? '是否确认取消会议?' : '是否确认取消系列?'
      }).then(() => {
        this.showLoading = true
        var id = single ? this.meeting.id : this.meeting.masterId
        deleteMeeting(id).then(res => {
          if (res.resultCode === 200) {
            this.$toast({
              message: single ? '取消会议成功！' : '取消系列成功！',
              type: 'success',
              className: 'toast-style'
            })
            if (!single) {
              window.location.reload()
            } else {
              this.$emit('refresh')
            }
          } else {
            this.$toast({
              message: single ? '取消会议失败！' : '取消系列失败！',
              type: 'fail',
              className: 'toast-style'
            })
          }
          this.showLoading = false
        }).catch(() => {
          this.showLoading = false
        })
      }).catch(() => {
        // on cancel
      })
    },
    handlePreview(fileId) {
      getPreviewFileUrl(fileId).then(res => {
        this.filePreviewUrl = res.msg
        window.removeEventListener('popstate', this.back, false)
        this.showFilePreview = true
        this.showPopup = true
      }).catch(err => {
        console.log(err)
      })
    },
    downloadMeetingFile(fileId) {
      downloadMeetingFile(fileId).then(res => {
        console.log(res)
        /**
         * @check
         */
        if (res.msg) {
          const a = document.createElement('a')
          a.href = res.msg
          a.download = (new URL(res.msg)).pathname.split('/').pop()
          a.click()
          // window.open(res.msg, '_blank', null, false)
        }
      })
    },
    refresh() {
      this.isUpdated = true
      this.getMeeting(this.meetingId)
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
        window.addEventListener('popstate', this.back, false)
        this.showMeetingUpdate = false
        this.showParticipantsDetail = false
        this.showOrganization = false
        this.showFilePreview = false
      }, 300)
    },
    backToHome() {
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
      this.$emit('refresh')
    },
    goto(url) {
      window.open(url, '_blank')
    },
    getAvatar(id) {
      getAvatar(id).then(res => {
        if (res.resultCode !== 200) {
          this.$set(this.srcMap, id, null)
          this.$set(this.srcMap, 'user' + id, null)
        } else {
          if (res.data && res.data.avatar && res.data.avatar !== null && res.data.avatar !== '') {
            this.$set(this.srcMap, id, res.data.avatar)
          } else {
            this.$set(this.srcMap, id, null)
          }
          if (res.data && res.data.userid && res.data.userid !== null && res.data.userid !== '') {
            this.$set(this.srcMap, 'user' + id, res.data.userid)
          } else {
            this.$set(this.srcMap, 'user' + id, null)
          }
        }
      }).catch(() => {
        this.$set(this.srcMap, id, null)
        this.$set(this.srcMap, 'user' + id, null)
      })
    },
    handleDetailBox() {
      if (this.changeFlag === false) {
        this.changeFlag = true
        if (this.showSmallBox) {
          this.showSmallBox = false
          setTimeout(() => {
            this.changeFlag = false
            this.showDetailBox = true
          }, 300)
        } else {
          this.showDetailBox = false
          setTimeout(() => {
            this.changeFlag = false
            this.showSmallBox = true
          }, 300)
        }
      }
    },

    copy(code, url) {
      // var content = '会议 ID：' + code + '\r\n' + '点击链接入会，或添加至会议列表：' + '\r\n' + url
      // console.log(content)
      this.$copyText(code).then((e) => {
        this.$toast({
          message: '复制成功！',
          type: 'success'
        })
      }, (e) => {
        this.$message({
          message: '无法复制！',
          type: 'fail'
        })
      })
    },
    fileDetailType(ext) {
      ext = ext.substring(ext.indexOf('.') + 1)
      ext = ext.toLocaleLowerCase()
      const type = {
        'jpg': { type: 'image', icon: require('../../assets/images/meetingDetail/image.png') },
        'gif': { type: 'image', icon: require('../../assets/images/meetingDetail/image.png') },
        'png': { type: 'image', icon: require('../../assets/images/meetingDetail/image.png') },
        'txt': { type: 'txt', icon: require('../../assets/images/meetingDetail/txt.png') },
        'xls': { type: 'excel', icon: require('../../assets/images/meetingDetail/excel.png') },
        'xlsx': { type: 'excel', icon: require('../../assets/images/meetingDetail/excel.png') },
        'doc': { type: 'doc', icon: require('../../assets/images/meetingDetail/doc.png') },
        'docx': { type: 'doc', icon: require('../../assets/images/meetingDetail/doc.png') },
        'pdf': { type: 'pdf', icon: require('../../assets/images/meetingDetail/pdf.png') },
        'ppt': { type: 'ppt', icon: require('../../assets/images/meetingDetail/ppt.png') }
      }
      return type[ext] ? type[ext] : { type: 'other', icon: require('../../assets/images/meetingDetail/other.png') }
    },
    handleTransferConfirm() {
      const params = {
        id: this.meetingId,
        userId: this.transferForm.userId,
        syncCancel: this.transferForm.syncCancel
      }
      let requestFunc = null
      // 会议未开始
      if (new Date().getTime() < this.meeting.startTime) {
        requestFunc = transferMeetingRoom
      } else { // 会议已结束
        requestFunc = transferEndMeetingRoom
        delete params.syncCancel
      }
      this.transferLoading = true
      requestFunc(params).then(res => {
        if (res.resultCode === 200) {
          this.transferPopVisible = false
          this.$toast({
            message: '会议室转让成功',
            type: 'success'
          })
          if (this.transferForm.syncCancel || requestFunc === transferEndMeetingRoom) {
            // 回退
            this.$emit('refresh')
          } else {
            // 刷新
            this.getMeeting(this.meetingId)
          }
        }
      }).catch(err => {
        this.$toast({
          message: '会议室转让失败：' + JSON.parse(err).msg,
          type: 'fail'
        })
      }).finally(() => {
        this.transferLoading = false
      })
    },
    selectParticipants() {
      this.showPopup = true
      this.showOrganization = true
    },
    userSelectChange(res) {
      this.transferForm.userId = res.id
      this.transferForm.userImage = res.src
      this.closePopupContent()
    }
  }
}
</script>

<style lang="scss" scoped>
$form-headImg-width:32px;
.van-button--info {
    border: 0px;
}
.van-cell__title{
  font-weight: 500;
  white-space: nowrap;
  font-size: 14px;
  font-family: PingFangSC-Medium, PingFang SC;
  color: #333333;
  width:100px;
}
.meeting-container{
  position: absolute;
  top: 0;
  bottom: 0px;
  left: 0;
  right: 0;
  z-index: 99;
  background-color: white;
}
.meeting-detail-box{
  position: absolute;
  top: 0;
  bottom: 0px;
  left: 0;
  right: 0;
  z-index: 99;
  background: #F2F3F5;
  width: 100vw;
  // height: 100vh;
  height:100%;
  overflow: hidden;
}
.van-cell-meeting-room{
  padding-top:16px;
  padding-bottom:0;
  .van-cell__title{
    flex:0;
    flex-shrink: 0;
    width:100px;
  }
  .van-cell__value{
   display:flex;
   justify-content: flex-end;
  }
  .room-name{
    max-width: 200px;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    // height: 22px;
    // display: inline-block;
    // vertical-align: middle;
    // width: calc(100vw - 50px);
    white-space:nowrap;
    overflow:hidden;
    overflow-x: scroll;
    span:not(:last-child)::after {
      content: '、';
    }
  }
  .signin-status{
    font-size: 12px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #999999;
    margin-left:8px;
    white-space: nowrap;
    &.unsign{
      color:#FF5E1A;
    }
  }
}
.user-name{
  span:not(:last-child)::after {
    content: '&';
  }
}
.module{
  border-radius: 8px;
  margin-bottom:12px;
  overflow:hidden;
  margin:12px;
  .van-cell:last-child{
    padding-bottom:16px;
  }
  &:first-child{
    margin-top:-75px;
  }
}

.van-cell{
  .van-cell::after{
    display:none;
  }
  margin-top:-1px;
}
.meeting-detail-main{
  // height: calc(100vh - 60px);
  overflow: hidden;
  overflow-y: auto;
  padding-bottom:60px;
  height:100%;
  // margin:12px;
  // margin-top:-75px;
  &:before{
    content:'';
    display:block;
    width:100%;
    height:88px;
    background: #3974C6;
  }
  .van-cell-subject{
    padding-top: 16px;
    padding-bottom: 3px;
    .van-cell__title{
      display:flex;
      align-items: center;
      padding-right: 10px;
      .title{
        font-size: 17px;
        font-family: PingFangSC-Medium, PingFang SC;
        font-weight: 500;
        color: #222222;
        line-height: 24px;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .cycle-tag{
        border: solid 1px #999;
        border-radius: 2px;
        color: #999;
        padding:2px 5px;
        font-size:11px;
        line-height:1;
        margin-left:5px;
      }
    }
    .right-status{
      font-size: 12px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #999999;
      &.ready{
        color: #027AFF;
      }
      &.doing{
        color:#00B578;
      }
      &.over{
        color:#999;
      }
    }
  }
  .van-cell-time{
    padding-top: 0;
    padding-bottom:0;
    .van-cell__title{
      font-size: 12px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #999999;
    }
    .van-cell__label{
      font-size: 12px;
      line-height: 12px;
      color: #999999;
      margin-top: 11px;
      div:first-child{
        margin-bottom: 4px;
      }
    }
  }
  .van-cell-meeting-online{
    padding-top:12px;
    padding-bottom:17px;
    &::after{
      display: block;
    }
    .meeting-online-type{
        display:flex;
        align-items: center;
        font-size: 14px;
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
          margin-left:10px;
        }
        span{
          display:inline-block;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width:80%;
        }
    }

  }
  .divider{
    margin:0 16px;
    background-color:#E7E7E7;
    height:1px;
  }
  .van-cell-host-detail{
    padding-top:16px;
    padding-bottom: 0px;
    .host-name{
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666666;
    }
  }
  .van-cell-participants-detail{
    padding-top:16px;
    padding-bottom: 0px;
    display:flex;
    align-items: center;
    // border-top: 9px solid #f6f6f6;
    // width: 100vw;
    &:active{
      background-color: #fff;
    }
    .van-cell__title{
      flex:0;
    }
    .van-cell__label{
      padding-top: 11px;
      margin-top: 0px;
      width: calc(100vw - 32px);
      min-height: 36.8px;
    }
    .form-headImg-box-out{
      display:flex;
      align-items: center;
      justify-content: flex-end;
      // max-height: calc(#{$form-headImg-width} + 6px);
    }
    .form-headImg-box-out{
      position: relative;
    }
    .van-icon-arrow{
      color:#979797;
      font-size: 17px;
    }
    .form-headImg-box{
      // padding-bottom: 6px;
      overflow: hidden;
      overflow-x:auto;
      white-space: nowrap;
      max-width:200px;
      height:32px;
    }
    .user-count{
      margin-left:12px;
      white-space:nowrap;
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666666;
    }
    .form-headImg:first-child{
      margin-left: 0;
    }
    .form-headImg-detail-box{
      max-height: calc(((#{$form-headImg-width } + 7px) * 3 ) );
      overflow: hidden;
      overflow-y: auto;
      .form-headImg-detail{
        float: left;
        width: 100%;
        padding-bottom: 6px;
        line-height: calc(#{$form-headImg-width + 2px});
      }
      .form-headImg-detail-header{
        float: left;
        position: relative;
        background-color: var(--header-BG-0);
        width: $form-headImg-width;
        height: $form-headImg-width;
        border-radius: calc(#{$form-headImg-width} / 2);
        text-align: center;
        color: white;
        overflow: hidden;
        span{
          line-height: calc(#{$form-headImg-width} * 2);
          font-size: 19.2px;
          transform-origin:0 0;
          transform: scale(0.5);
          -ms-transform: scale(0.5);         /* IE 9 */
          -ms-transform-origin:0 0;       /* IE 9 */
          -webkit-transform: scale(0.5); /* Safari 和 Chrome */
          -webkit-transform-origin:0 0;   /* Safari 和 Chrome */
          -moz-transform: scale(0.5);        /* Firefox */
          -moz-transform-origin:0 0;      /* Firefox */
          -o-transform: scale(0.5);      /* Opera */
          -o-transform-origin:0 0;        /* Opera */
          width: calc(#{$form-headImg-width} * 2);
          display:inline-block;
          vertical-align: middle;
        }
        img{
          position:absolute;
          top:0;
          left:0;
          width: $form-headImg-width;
          height: $form-headImg-width;
        }
      }
      .form-headImg-detail-name{
        float: left;
        font-size: 14.4px;
        height: calc(#{$form-headImg-width} + 1px);;
        padding-left: 10px;
        margin-left: 15px;
        width: calc(100% - #{$form-headImg-width} - 15px);
        padding-bottom: 6px;
        border-bottom: 1px solid #f1ebeb;
      }
      .form-headImg-detail-name:last-child{
        border-bottom: 0px;
      }
    }
  }
  .van-cell-participants-organizer{
    .van-cell__title{
      font-weight: 500;
      line-height: 28px;
    }
    .van-cell__value{
      span{
        line-height: 28px;
      }
    }
  }
  .van-cell-participants-createdTime{
    .van-cell__title{
      font-weight: 500;
      line-height: 28px;
    }
    .van-cell__value{
      span{
        line-height: 28px;
      }
    }
  }
  .van-cell-recu{
    padding-top:16px;
    padding-bottom:0;
    .van-cell__title{
      font-weight: 500;
      line-height: 28px;
    }
    .van-cell__value{
      span{
        line-height: 28px;
      }
    }
  }
  .van-cell-recu2{
     padding-top:16px;
     padding-bottom:0;
    .van-cell__title{
      flex:1;
      font-weight: 500;
      line-height: 28px;
    }
    .van-cell__value{
      flex:auto;
      span{
        line-height: 28px;
      }
    }
  }
  .van-cell-content{
    .van-cell__title{
      width: 100%;
      font-size: 14px;
      margin-top: 2px;
    }
    img{
      vertical-align: top;
      margin-top: 4px;
      margin-right: 6px;
    }
    .van-cell__label {
      margin-top: 0px;
      overflow-x: auto;
    }
  }
  .van-cell-content-label{
    word-break: break-all;
    word-wrap: break-word;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    line-height: 24px;
  }
  .online-meeting-url{
    line-height: 28px;
    .van-cell__title{
      -webkit-box-flex: .3;
      -webkit-flex: .3;
      flex: .3;
      line-height: 28px;
    }
    .van-cell__label{
      text-align: right;
      height: 28px;
      line-height: 28px;
    }
    .van-cell__value {
      line-height: 25px;
      height: 28px;
      line-height: 28px;
    }
    .online-meeting-botton{
      color: #027AFF;
      font-size: 12px;
      padding: 3.5px 8px;
      border-radius: 3px;
      border: 1px solid #027AFF;
      vertical-align: top;
      margin-left: 5px;
    }
  }
  .van-collapse{
    ::v-deep.van-cell__title{
      font-size: 15px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #333333;
      line-height: 21px;
    }
    .van-cell{
      padding:13px 16px;
    }
  }
  .file-list{
    svg{
      font-size: 16px;
      margin-right: 4.8px;
    }
    .name-span{
      font-size: 14px;
      flex-grow:1;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666666;
    }
    .file-item-box{
      display:flex;
      align-items: center;
      width: 100%;
      padding: 5px 0;
      border-bottom: 1px solid #f6f6f6;
      img{
          width:18px;
          height:18px;
          margin-right:8px;
        }
    }
    .file-item-box:last-child{
      border-bottom: none;
    }
    button{
      float: right;
      font-size: 12px;
      height: 24px;
      border-radius: 3px;
      padding: 0 12px;
      font-size: 12px;
      flex-shrink: 0;
    }
    button:last-child{
      margin: 0 8px;
      margin-right:0;
    }
  }
  .van-cell-summary{
    svg{
      font-size: 16px;
      margin-right: 5px;
    }
    .summary-box{
      padding: 11px 10px;
      background-color: #F6F7F9;
    }
  }
}

.van-popover__wrapper{
  // width:80px;
  // margin-right:12px;
  flex-grow:1;
  display:flex;
  justify-content: center;
  align-items: center;
  .van-button:after{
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
.room-file-dialog{
  height: 100vh;
  width: 100vw;
  top: 50%;
  border-radius: 0;
}
.room-file-dialog ::v-deep .van-dialog__content{
  height: calc(100vh - 48px);
}
#meetingfilefrm{
  border: none;
}
.transfer-pop {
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
    padding-bottom: 10px;
    border-bottom: 1px solid #EFECEC;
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
  .van-cell:first-child{
    margin-top: 0
  }
  ::v-deep.van-field__error-message {
    text-align: right
  }
  ::v-deep.van-field__right-icon {
    padding: 0;
  }
}
.form-headImg{
  position: relative;
  background-color: var(--header-BG-0);
  width: $form-headImg-width;
  height: $form-headImg-width;
  border-radius: calc(#{$form-headImg-width} / 2);
  // line-height: calc(#{$form-headImg-width} * 2);
  text-align: center;
  color: white;
  margin-right: 4.8px;
  margin-left: 4.8px;
  display: inline-block;
}
.form-headImg span{
  line-height: calc(#{$form-headImg-width} * 2);
  font-size: 19.2px;
  transform-origin:0 0;
  transform: scale(0.5);
  width: calc(#{$form-headImg-width} * 2);
  -ms-transform: scale(0.5);         /* IE 9 */
  -ms-transform-origin:0 0;       /* IE 9 */
  -webkit-transform: scale(0.5); /* Safari 和 Chrome */
  -webkit-transform-origin:0 0;   /* Safari 和 Chrome */
  -moz-transform: scale(0.5);        /* Firefox */
  -moz-transform-origin:0 0;      /* Firefox */
  -o-transform: scale(0.5);      /* Opera */
  -o-transform-origin:0 0;        /* Opera */
  display:inline-block;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
.form-headImg img{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: calc(#{$form-headImg-width} / 2);
  width: #{$form-headImg-width} ;
  height: #{$form-headImg-width} ;
  vertical-align:middle
}
</style>
<style lang="scss">
@import '@/styles/variables.scss';
  .toast-style{
    width: 100px;
  }
  .meeting-detail-box{
    .van-popover{
      .van-popover__action{
        font-size:14px;
        padding:0 8px;
      }
      .van-popover__action-text{
        color:$van-button-color;
      }
    }
  }
</style>
