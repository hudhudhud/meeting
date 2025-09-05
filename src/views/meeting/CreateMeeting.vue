<!--
 * @Description:会议相关组件
 * @Autor: z22968
 * @Date: 2021-03-01 16:07:50
 * @LastEditors: z22968
 * @LastEditTime: 2021-11-12 17:49:57
-->
<template>
  <div class="meeting-create-box">
    <!-- <div class="meeting-create-main"> -->
    <van-form>
      <div class="card">
        <van-cell title="" class="van-cell-subject has-border">
          <template #label>
            <van-field v-model="tmpForm.subject" placeholder="请输入会议主题" />
          </template>
        </van-cell>
        <!-- 开始时间 -->
        <van-field
          class="van-field-time van-field-blod"
          input-align="right"
          readonly
          clickable
          name="dateStartPicker"
          :value="showStartTime"
          label="开始时间"
          placeholder="点击选择时间"
          is-link
          arrow-direction="down"
          @click="showStartPicker = true"
        >
          <!-- <template #left-icon>
            <img src="@/assets/images/createMeeting/clock.png" style="width:16px" alt="">
          </template> -->
        </van-field>
        <van-popup v-model="showStartPicker" position="bottom">
          <van-datetime-picker
            v-model="tmpForm.startTime"
            type="datetime"
            :filter="filter"
            :formatter="formatter"
            :min-date="minDate"
            @confirm="onConfirm"
            @cancel="showStartPicker = false"
          />
        </van-popup>
        <!-- 结束时间 -->
        <van-field
          class="van-field-time van-field-blod"
          input-align="right"
          readonly
          clickable
          name="dateEndPicker"
          :value="showEndTime"
          label="结束时间"
          placeholder="点击选择时间"
          is-link
          arrow-direction="down"
          @click="showEndPicker = true"
        >
          <!-- <template #left-icon>
            <van-icon name="clock-o" color="white" style="font-size:16px" />
          </template> -->
        </van-field>
        <van-popup v-model="showEndPicker" position="bottom">
          <van-datetime-picker
            v-model="tmpForm.endTime"
            type="datetime"
            :filter="filter"
            :formatter="formatter"
            :min-date="minDate"
            @confirm="onConfirm"
            @cancel="showEndPicker = false"
          />
        </van-popup>
        <!-- 周期会议 -->
        <van-field
          class="van-field-cycle"
          name="switch"
          label="周期会议"
          input-align="right"
        >
          <!-- <template #left-icon>
            <img src="@/assets/images/createMeeting/cycle.png" style="width:16px" alt="">
          </template> -->
          <template #input>
            <van-switch v-model="tmpForm.isMaster" size="20" :disabled="tmpForm.meetingOnline.onlineCode==='TENCENT_BIDDING'" @change="openRecu" />
          </template>
        </van-field>
        <!-- 重复频率 -->
        <van-cell v-if="tmpForm.isMaster" is-link :value="recurringType" @click="showRecurringType = true">
          <template #title>
            <span class="label">
              重复频率
            </span>
          </template>
        </van-cell>
        <van-action-sheet v-model="showRecurringType" :actions="recurringTypes" @select="onSelectRecurringTypes" />
        <van-tabs v-if="this.recurringType === '自定义'" v-model="customizedType" :color="activeColor" :title-active-color="activeColor" @click="changeCustomizedTab">
          <van-tab title="天" name="Day">
            <van-cell is-link :value="customizedDayType" @click="showCustomizedDayType = true">
              <template #title>
               <span class="label">
                每
               </span>
              </template>
            </van-cell>
            <van-action-sheet v-model="showCustomizedDayType" :actions="customizedDayTypes" @select="onSelectCustomizedDayTypes" />
          </van-tab>
          <van-tab title="周" name="Week">
            <van-cell is-link :value="customizedWeekType" @click="showCustomizedWeekType = true">
              <template #title>
               <span class="label">
                每
               </span>
              </template>
            </van-cell>
            <van-action-sheet v-model="showCustomizedWeekType" :actions="customizedWeekTypes" @select="onSelectCustomizedWeekTypes" />
            <van-cell>
              <van-checkbox-group v-model="selectedWeek" icon-size="18px" direction="horizontal">
                <van-checkbox name="Monday" :disabled="startWeekDay === 'Monday'" style="height:30px">周一</van-checkbox>
                <van-checkbox name="Tuesday" :disabled="startWeekDay === 'Tuesday'" style="height:30px">周二</van-checkbox>
                <van-checkbox name="Wednesday" :disabled="startWeekDay === 'Wednesday'" style="height:30px">周三</van-checkbox>
                <van-checkbox name="Thursday" :disabled="startWeekDay === 'Thursday'" style="height:30px">周四</van-checkbox>
                <van-checkbox name="Friday" :disabled="startWeekDay === 'Friday'" style="height:30px">周五</van-checkbox>
                <van-checkbox name="Saturday" :disabled="startWeekDay === 'Saturday'" style="height:30px">周六</van-checkbox>
                <van-checkbox name="Sunday" :disabled="startWeekDay === 'Sunday'" style="height:30px">周日</van-checkbox>
              </van-checkbox-group>
            </van-cell>
          </van-tab>
          <van-tab title="月" name="Month">
            <van-cell is-link :value="customizedMonthType" @click="showCustomizedMonthType = true">
              <template #title>
               <span class="label">
                每
               </span>
              </template>
            </van-cell>
            <van-action-sheet v-model="showCustomizedMonthType" :actions="customizedMonthTypes" @select="onSelectCustomizedMonthTypes" />
            <van-tabs v-model="customizedMonthTab" :color="activeColor" :title-active-color="activeColor" @click="changeCustomizedMonthTab">
              <van-tab title="日期" name="Days">
                <van-cell>
                  每月 {{ customizedSelectedDay }} 号
                </van-cell>
                <!-- <div class="van-calendar__month">
                  <div class="van-calendar__days">
                    <div v-for="item in Array.from({length: 31}, (v, i) => i + 1)" :key="item" class="van-calendar__day">
                      <div v-if="customizedSelectedDay === item" class="van-calendar__selected-day">{{item}}</div>
                      <div v-else>{{item}}</div>
                    </div>
                  </div>
                </div> -->
              </van-tab>
              <van-tab title="星期" name="Weeks">
                <van-cell>
                  {{showCustomizedWeeks}}
                </van-cell>
              </van-tab>
            </van-tabs>
          </van-tab>
        </van-tabs>
        <!-- 结束重复 -->
        <van-cell v-if="tmpForm.isMaster" class="vue-cell-recu-over" is-link :value="recurringOverType" @click="openRecurringPopup">
          <template #title>
            <span class="label">
              结束重复
            </span>
          </template>
        </van-cell>
        <van-popup
          v-model="showRecurringPopup"
          round
          position="bottom"
          @close="showRecuNumPicker=false;showRecuTimePicker=false"
        >
          <van-picker
            v-if="showRecuNumPicker"
            v-model="showUntilCount"
            :default-index="Number(showUntilCount)-1"
            show-toolbar
            title=""
            :columns="columns"
            @cancel="showRecurringPopup=false;"
            @confirm="onSelecetRecurringOver"
          />
          <van-datetime-picker
            v-if="showRecuTimePicker"
            v-model="showUntilDate"
            type="date"
            title="选择年月日"
            :min-date="minRecuDate"
            :max-date="maxDate"
            @cancel="showRecurringPopup=false;"
            @confirm="onSelecetRecurringOver"
          />
          <div v-if="showRecuType" style="height:308px">
            <button type="button" class="van-action-sheet__item" style="padding-left:30px;padding-right:30px" @click="onSelectRecurringOverTypes('结束于某天')">
              <div style="width: 50%;display: inline-block;text-align: left;">结束于某天</div>
              <div style="width: 50%;display: inline-block;text-align: right;"><van-icon v-if="tmpForm.recurringRule.until_type===0" name="success" /></div>
            </button>
            <button type="button" style="padding-left:30px;padding-right:30px" class="van-action-sheet__item" @click="onSelectRecurringOverTypes('限定会议次数')">
              <div style="width: 50%;display: inline-block;text-align: left;">限定会议次数</div>
              <div style="width: 50%;display: inline-block;text-align: right;"><van-icon v-if="tmpForm.recurringRule.until_type===1" name="success" /></div>
            </button>
          </div>
        </van-popup>
      </div>

      <div class="card">
        <!-- 主预定人 -->
        <van-cell
          v-if="bookingAgentAuth"
          class="van-cell-participants"
        >
          <template #icon>
            <span style="margin-right:5px">
              主预定人
            </span>
          </template>
          <template #default>
            <div
              class="form-headImg-box"
              @click="showMainBooker=!showMainBooker"
            >
              <div
                class="form-headImg"
                :class="{busy:busyParticipantsIds.indexOf(tmpMaikBooker.id)>-1}"
              >
                <img v-if="!isEmptyObject(tmpMaikBooker)" :src="tmpMaikBooker.src">
              </div>
            </div>
          </template>
          <!-- 使用 right-icon 插槽来自定义右侧图标 -->
          <template #right-icon>
            <!-- <img src="@/assets/images/createMeeting/add.png" style="width:18px;height:18px;margin-top:3px" alt="" @click="selectParticipants"> -->
            <div class="van-right-choose" @click="selectMainBooker">
              <span v-if="isEmptyObject(tmpMaikBooker)">请选择</span>
              <van-icon name="arrow" />
            </div>
          </template>
        </van-cell>
        <transition name="van-slide-left">
          <div v-if="showMainBooker&& !isEmptyObject(tmpMaikBooker)" class="form-headImg-detail-box">
            <div class="form-headImg-detail">
              <div class="form-headImg-detail-header">
                <img :src="tmpMaikBooker.src">
              </div>
              <div class="form-headImg-detail-name">
                <span >
                  {{ tmpMaikBooker.name }} {{ tmpMaikBooker.userId }}
                </span>
              </div>
              <van-icon class="form-headImg-del" name="cross" style="position: absolute;right:18px;top:5px;" @click="deleteMainBooker()" />
            </div>
          </div>
        </transition>
        <!-- 参会人员 -->
        <van-cell
          class="van-cell-participants"
        >
          <template #icon>
            <span style="margin-right:5px">
              参会人
            </span>
          </template>
          <template #default>
            <div
              class="form-headImg-box"
              @click="showDetailBox1=!showDetailBox1"
            >
              <div
                v-for="(item,index) in tmpForm.tmpParticipants"
                :key="index"
                class="form-headImg"
                :class="{busy:busyParticipantsIds.indexOf(item.split(',')[0])>-1}"
              >
                <span v-if="item.split(',')[1].length>=2">
                  {{ item.split(',')[1]|filterName }}
                </span>
                <img v-if="item.split(',').length < 3 && srcMap[item.split(',')[0]]" :src="srcMap[item.split(',')[0]]">
                <img v-else-if="item.split(',').length>2" src="@/assets/images/icon-group.png" style="background-color:white">
              </div>
            </div>
            <div v-if="tmpForm.tmpParticipants.length&&participantsUsers.length" class="user-count">
              {{ participantsUsers.length }}人
            </div>
          </template>
          <!-- 使用 right-icon 插槽来自定义右侧图标 -->
          <template #right-icon>
            <!-- <img src="@/assets/images/createMeeting/add.png" style="width:18px;height:18px;margin-top:3px" alt="" @click="selectParticipants"> -->
            <div class="van-right-choose" @click="selectParticipants">
              <span v-if="!tmpForm.tmpParticipants||!tmpForm.tmpParticipants.length">请选择</span>
              <van-icon name="arrow" />
            </div>
          </template>
        </van-cell>
        <transition name="van-slide-left">
          <div v-if="showDetailBox1&& tmpForm.tmpParticipants && tmpForm.tmpParticipants.length>0" class="form-headImg-detail-box">
            <div v-for="(item,index) in tmpForm.tmpParticipants" :key="index" class="form-headImg-detail">
              <div class="form-headImg-detail-header">
                <span v-if="item.split(',')[1].length>=2">
                  {{ item.split(',')[1]|filterName }}
                </span>
                <img v-if="item.split(',').length<3 && srcMap[item.split(',')[0]]" :src="srcMap[item.split(',')[0]]">
                <img v-else-if="item.split(',').length>2" src="@/assets/images/icon-group.png" style="background-color:white">
              </div>
              <div class="form-headImg-detail-name">
                <span v-if="item.split(',')[1].length>=2">
                  {{ item.split(',')[1] }} {{ getUserWorkId(item.split(',')[0]) }}
                </span>
              </div>
              <van-icon class="form-headImg-del" name="cross" style="position: absolute;right:18px;top:5px;" @click="deleteParticipants(index)" />
            </div>
          </div>
        </transition>
        <!-- 查看忙闲 -->
        <van-cell
          v-if="participantsUsers.length"
          class="vue-cell-busy has-border"
          is-link
          :value="participantsBusyStatus"
          :class="{active:busyParticipantsIds.length}"
          clickable
          @click="showBusy"
        >
          <template #title>
            <span>
              查看忙闲
            </span>
          </template>
        </van-cell>
        <!-- 会议室 -->
        <van-cell class="vue-cell-meeting has-border" readonly clickable name="meeting" @click="selectMeetingRoom">
          <template #title>
            <span class="label">
              会议室
            </span>
          </template>
          <template #default>
            <div class="vue-cell-meeting-box">
              <span v-for="(item,index) in tmpForm.rooms" :key="index">{{ item.title }}</span>
            </div>
          </template>
          <template #right-icon>
            <div class="van-right-choose">
              <span v-if="!tmpForm.rooms||!tmpForm.rooms.length">请选择</span>
              <van-icon name="arrow" />
            </div>
          </template>
        </van-cell>
        <!-- 线上会议 -->
        <van-field name="switch" class="form-radio" input-align="right">
          <template #label>
            <span>线上会议</span>
          </template>
          <template #input>
            <van-switch v-model="tmpForm.isOnline" size="20" />
          </template>
        </van-field>
        <!-- 线上会议 -->
        <van-field v-if="tmpForm.isOnline" class="has-border" input-align="right">
          <template #input>
            <van-radio-group v-model="tmpForm.meetingOnline.onlineCode" @change="radioChange">
              <van-radio name="TENCENT" icon-size="18px" v-if="showTENCENT">
                <span style="color:#666">腾讯会议</span>
                <template #icon="props">
                  <img v-if="props.checked" class="img-icon" src="@/assets/images/checked.png" style="width: 18px;height: 18px;">
                </template>
              </van-radio>
              <van-radio name="TENCENT_BIDDING" icon-size="18px">
                <span style="color:#666">招投标(腾讯会议)</span>
                <template #icon="props">
                  <img v-if="props.checked" class="img-icon" src="@/assets/images/checked.png" style="width: 18px;height: 18px;">
                </template>
              </van-radio>
              <!-- <van-radio name="XIAOYU" icon-size="18px">小鱼易连</van-radio> -->
              <!-- <van-radio name="DING_TALK" icon-size="16px" disabled>钉钉</van-radio> -->
              <!-- <van-radio name="LYNC" icon-size="16px" disabled>Lync</van-radio> -->
            </van-radio-group>
          </template>
        </van-field>
        <!-- 会议设置 -->
        <van-cell v-if="tmpForm.isOnline && tmpForm.meetingOnline.onlineCode === 'TENCENT'" class="van-cell-participants has-border">
          <template #icon>
            <span style="margin-right:21px">
              会议设置
            </span>
          </template>
          <template #default>
          </template>
          <template #right-icon>
            <div class="van-right-choose" @click="openMeetingSettings">
              <van-icon name="arrow" />
            </div>
          </template>
        </van-cell>

        <!-- 主持人 -->
        <van-cell class="van-cell-participants has-border">
          <template #icon>
            <span style="margin-right:21px">
              主持人
            </span>
          </template>
          <template #default>
            <div
              class="form-headImg-box"
              @click="showDetailBox2=!showDetailBox2"
            >
              <div v-for="(item,index) in tmpForm.hosts" :key="index" class="form-headImg">
                <span v-if="item.split(',')[1].length>=2">
                  {{ item.split(',')[1]|filterName }}
                </span>
                <img v-if="srcMap[item.split(',')[0]]" :src="srcMap[item.split(',')[0]]">
              </div>
            </div>
            <div v-if="tmpForm.hosts.length" class="user-count">{{ tmpForm.hosts.length }}人</div>
          </template>
          <template #right-icon>
            <div class="van-right-choose" @click="selectHosts">
              <span v-if="!tmpForm.hosts||!tmpForm.hosts.length">请选择</span>
              <van-icon name="arrow" />
            </div>
          </template>
        </van-cell>
        <transition name="van-slide-left">
          <div v-if="showDetailBox2&& tmpForm.hosts && tmpForm.hosts.length>0" class="form-headImg-detail-box">
            <div v-for="(item,index) in tmpForm.hosts" :key="index" class="form-headImg-detail">
              <div class="form-headImg-detail-header">
                <span v-if="item.split(',')[1].length>=2">
                  {{ item.split(',')[1]|filterName }}
                </span>
                <img v-if="srcMap[item.split(',')[0]]" :src="srcMap[item.split(',')[0]]">
              </div>
              <div class="form-headImg-detail-name">
                <span v-if="item.split(',')[1].length>=2">
                  {{ item.split(',')[1] }} {{ getUserWorkId(item.split(',')[0]) }}
                </span>
              </div>
              <van-icon class="form-headImg-del" name="cross" style="position: absolute;right:20px;top:5px;" @click="deleteHosts(index)" />
            </div>
          </div>
        </transition>
        <!-- 外部参会人邮箱 -->
        <van-field
          v-model="externalMailStr"
          class="van-field-blod"
          label="外部参会人"
          type="textarea"
          :autosize="{ maxHeight: 200 }"
          placeholder="请输入外部参会人邮箱，多个以英文“;”分隔"
          @blur="validateEmail"
        />
        <div v-if="isValidateEmail" style="color:red;font-size:12px;padding-left:114px;padding-top:10px;">请输入正确邮箱格式</div>
        <!-- 会议描述 -->
        <van-cell
          class="van-field-blod van-cell-content has-border"
          size="large"
        >
          <template #title>
            <span>会议描述</span>
          </template>
          <template #label>
            <Tinymce v-model="tmpForm.content" height="300" width="100%"/>
          </template>
        </van-cell>
        <!-- 文件上传 -->
        <van-cell class="vue-cell-upload has-border" readonly name="uploader">
          <template #title>
            <span>附件</span>
            <div style="float:right">
              <van-uploader :after-read="uploadFile">
                <span class="vue-cell-upload_button">上传</span><van-icon name="arrow" />
              </van-uploader>
            </div>
          </template>
          <template #label>
            <div v-for="(item,index) in fileList" :key="index" class="file-list-item">
              <div v-if="item.state==='UPLOADING'" class="file-item">
                <div class="file-name">{{ item.fileName }}</div>
                <van-icon class="file-icon" style="font-size:16px" name="cross" @click="deleteFile(index)" />
                <div class="file-state">正在上传</div>
              </div>
              <div v-else-if="item.state==='UPLOAD_SUCCESS'" class="file-item">
                <div @click="previewFile(item)" class="file-name" style="color:#1989fa">{{ item.fileName }}</div>
                <van-icon class="file-icon" style="font-size:16px" name="cross" @click="deleteFile(index)" />
                <div class="file-state">上传成功</div>
              </div>
              <div v-else-if="item.state==='UPLOAD_FAILED'" class="file-item">
                <span class="file-name">{{ item.fileName }}</span>
                <van-icon class="file-icon" style="font-size:16px" name="cross" @click="deleteFile(index)" />
                <span class="file-state">上传失败</span>
              </div>
            </div>
          </template>
        </van-cell>
        <!-- 是否签到 -->
        <!-- <van-field name="switch" label="需要签到" input-align="right">
        <template #input>
          <van-switch v-model="tmpForm.isMaster" size="20" />
        </template>
      </van-field> -->
      </div>
      <div class="safe-area-inset" />
      <div class="foot-bottom-fix">
        <div class="foot">
          <van-button type="info" class="cancel" @click="back()">取消</van-button>
          <van-button type="info" @click="onSubmit">提交</van-button>
        </div>
        <div class="safe-area-inset" />
        <!-- <van-button round block type="info" native-type="submit">提交</van-button> -->
      </div>
    </van-form>
    <!-- </div> -->
    <van-popup
      v-model="showPopup"
      :duration="showMeetingRoom===false?'0.3':'0'"
      :class="{transitionClass: true,'no-transform': showMeetingRoom}"
      :overlay="false"
      position="right"
      :style="{ height: '100%',width:'100%'}"
      @close="closePopupContent()"
    >
      <RoomIndex
        v-if="showMeetingRoom"
        ref="meetingRoom"
        :is-inline="true"
        :start-date="tmpForm.startTime"
        :end-date="tmpForm.endTime"
        :tmp-checked-list="tmpForm.rooms"
        @cancel="closePopupContent"
        @back="closePopupContent"
        @confirm="setMeetingRoom"
      />
      <Organization
        v-if="showOrganization"
        ref="participants"
        :is-host="isHost"
        :tmp-form="tmpForm"
        :title="dialogTitle"
        :tmp-src-map="srcMap"
        @back="closePopupContent"
        @hostResult="setHosts"
        @participantsResult="setParticipants"
      />
      <MainBooker
        v-if="showMainBooker"
        ref="mainBookers"
        :is-host="true"
        title="选择主预定人"
        :plain-choose="true"
        @change="mainBookerSelectChange"
        @back="closePopupContent"
      />
      <ParticipantsBusy
        v-if="showParticipantsBusy"
        :start-date="tmpForm.startTime"
        :end-date="tmpForm.endTime"
        :participants="participantsUsers"
        :participants-src-map="srcMap"
        @back="closePopupContent"
        @confirm="resetDateUser"
      />
      <MeetingSettings
        v-if="showMeetingSettings"
        :initData="initMeetingSettingsData"
        @back="closePopupContent"
        @getMeetingSettings="getMeetingSettings"
      />
      <FilePreview
        v-if="showFilePreview"
        :previewUrl="filePreviewUrl"
        @back="closePopupContent"
      />
    </van-popup>
    <MyLoading v-model="showLoading" />
  </div>
</template>

<script>
import Organization from '@/components/Organization'
import { createMeeting, whetherschedul, personalMeetings, getBookingAgentAuth } from '@/api/meeting'
import { uploadFile, deleteMeetingFile, getPreviewFileUrl } from '@/api/file'
import { getAvatar } from '@/api/user'
import FixIosSlide from '@/views/slidemixin/FixIosSlide'
import { longMeetingPowerRoles, longMeetingReserveRoles } from '@/utils/common'
import { timeFormat } from '@/utils/format'
import ParticipantsBusy from './components/ParticipantsBusy'
import MeetingSettings from './components/MeetingSettings'
import FilePreview from './components/FilePreview'
import Tinymce from '@/components/Tinymce'
import MainBooker from '@/components/Organization'
import { getEndDateByDays, getEndDateByWeeks, getEndDateByMonthDays, getEndDateByMonthWeeks, getMeetingCountByDays, getMeetingCountByWeeks, getMeetingCountByMonthDays, getMeetingCountByMonthWeeks } from '@/utils/recurrent-meeting'
export default {
  components: {
    Organization,
    // 必须怎么写，因为这里有一个组件循环嵌套的问题，参考https://cn.vuejs.org/v2/guide/components-edge-cases.html#%E7%BB%84%E4%BB%B6%E4%B9%8B%E9%97%B4%E7%9A%84%E5%BE%AA%E7%8E%AF%E5%BC%95%E7%94%A8
    RoomIndex: () => import('@/views/meetingroom/RoomIndex'),
    ParticipantsBusy,
    MeetingSettings,
    FilePreview,
    MainBooker,
    Tinymce
  },
  filters: {
    filterName(val) {
      var tmp = val.split('(')
      var x = tmp[0]
      x = x.trim()
      return x.slice(x.length - 2, x.length)
    }
  },
  mixins: [FixIosSlide],
  props: {
    start: {
      type: Date,
      default: function() {
        return new Date(new Date().setMinutes(Math.ceil(new Date().getMinutes() / 5) * 5))
      }
    },
    end: {
      type: Date,
      default: function() {
        return new Date(new Date().setMinutes((Math.ceil(new Date().getMinutes() / 5) * 5) + 30))
      }
    },
    roomId: {
      type: Number,
      default: null
    },
    roomName: {
      type: String,
      default: null
    },
    advanceBookableDays: {
      type: Number,
      default: 30
    },
    attandanceUsers: {
      type: Array,
      default() {
        return []
      }
    },
    rooms: {
      type: Array,
      default() {
        return []
      }
    }
  },
  data() {
    return {
      externalMailStr: '',
      activeColor: '#1989fa',
      isValidateEmail: false,
      showLoading: false,
      showStartPicker: false,
      showEndPicker: false,
      showStartTime: null,
      showEndTime: null,
      startWeekDay: null,
      dialogTitle: '添加参会者',
      showPopup: false,
      showOrganization: false,
      showMeetingRoom: false,
      showDetailBox1: false,
      showDetailBox2: false,
      showMainBooker: false,
      filePreviewUrl: '',
      isHost: false,
      minDate: new Date(),
      maxDate: new Date(),
      minRecuDate: new Date(),
      fileList: [],
      srcMap: {},
      showRecuType: true,
      showRecuNumPicker: false,
      showRecuTimePicker: false,
      showRecurringType: false,
      showCustomizedDayType: false,
      showCustomizedWeekType: false,
      showCustomizedMonthType: false,
      recurringType: '每天',
      recurringTypes: [{ name: '每天', value: 'DAY' }, { name: '每个工作日', value: 'WORK_DAY' }, { name: '每周', value: 'WEEK' }, { name: '每两周', value: 'TWO_WEEK' }, { name: '每月', value: 'MONTH' }, { name: '自定义', value: 'CUSTOMIZED' }],
      recurringOverType: null,
      showRecurringPopup: false,
      showUntilCount: null,
      showUntilDate: null,
      columns: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47', '48', '49', '50'],
      customizedDayStep: 1,
      customizedDayType: '1 天',
      customizedDayTypes: [],
      customizedWeekStep: 1,
      customizedWeekType: '1 周',
      customizedWeekTypes: [],
      customizedMonthStep: 1,
      customizedMonthType: '1 月',
      customizedMonthTypes: [],
      selectedWeek: [],
      customizedWhichWeek: '',
      customizedDayOfWeek: '',
      customizedSelectedDay: 1,
      showCustomizedWeeks: '',
      tmpForm: {
        subject: '',
        startTime: new Date(new Date().setMinutes(Math.ceil(new Date().getMinutes() / 5) * 5)),
        endTime: new Date(new Date().setMinutes((Math.ceil(new Date().getMinutes() / 5) * 5) + 30)),
        isMaster: false,
        rooms: [],
        tmpParticipants: [],
        hosts: [],
        isOnline: true,
        meetingOnline: {
          onlineCode: 'TENCENT'
        },
        content: null,
        password: '',
        recurringRule: {
          recurring_type: 'DAY',
          until_count: null,
          until_date: null,
          until_type: null,
          customized_recurring_type: null,
          customized_recurring_step: null,
          customized_recurring_days: null
        },
        settings: {
          mute_enable_type_join: '2',
          mute_enable_join: true,
          allow_unmute_self: true,
          allow_in_before_host: true,
          auto_in_waiting_room: false,
          allow_screen_shared_watermark: true,
          only_enterprise_user_allowed: false,
          auto_record_type: 'none',
          participant_join_auto_record: false,
          enable_host_pause_auto_record: false,
          allow_multi_device: true
        },
        externalMails: [],
        beReplacedUserId: ''
      },
      tmpMaikBooker: {},
      customizedType: 'Day',
      customizedMonthTab: 'Days',
      bookingAgentAuth: false,
      /**
       * 是否可以预定会议室
       */
      canBookMeetingWithRoom: true,
      participantsBusyStatus: '所有人都有空', // 忙闲状态
      busyParticipantsIds: [], // 忙碌人员
      showParticipantsBusy: false, // 忙闲弹框
      showMeetingSettings: false,
      showFilePreview: false,
      showTENCENT: true,
      initMeetingSettingsData: {}
    }
  },
  computed: {
    // 参会人中非群组的数量
    participantsUsers() {
      return this.tmpForm.tmpParticipants.filter(it => it.split(',').length < 3)
    }
  },
  created() {
    for (let index = 1; index < 100; index++) {
      this.customizedDayTypes.push({ value: index, name: index + ' 天' })
    }
    for (let index = 1; index < 13; index++) {
      this.customizedWeekTypes.push({ value: index, name: index + ' 周' })
    }
    for (let index = 1; index < 13; index++) {
      this.customizedMonthTypes.push({ value: index, name: index + ' 月' })
    }
    this.customizedSelectedDay = new Date().getDate()
    const dayOfWeek = new Date().getDay()
    switch (dayOfWeek) {
      case 0:
        this.selectedWeek.push('Sunday')
        this.startWeekDay = 'Sunday'
        break
      case 1:
        this.selectedWeek.push('Monday')
        this.startWeekDay = 'Monday'
        break
      case 2:
        this.selectedWeek.push('Tuesday')
        this.startWeekDay = 'Tuesday'
        break
      case 3:
        this.selectedWeek.push('Wednesday')
        this.startWeekDay = 'Wednesday'
        break
      case 4:
        this.selectedWeek.push('Thursday')
        this.startWeekDay = 'Thursday'
        break
      case 5:
        this.selectedWeek.push('Friday')
        this.startWeekDay = 'Friday'
        break
      case 6:
        this.selectedWeek.push('Saturday')
        this.startWeekDay = 'Saturday'
        break
    }
    this.getBookingAgentAuth()
  },
  watch: {
    $route: {
      handler: function(route) {
        this.redirect = route.query && route.query.redirect
      },
      immediate: true
    },
    attandanceUsers: {
      handler(val) {
        const list = val.map((item) => {
          return item.id + ',' + item.username
        })
        if (val.length > 0) {
          this.tmpForm.tmpParticipants = list
        }
      },
      immediate: true
    },
    rooms: {
      handler(val) {
        if (val.length > 0) {
          this.tmpForm.rooms = val.map((item) => {
            return { id: item.id,
              advanceBookableDays: item.advanceBookableDays,
              checked: true,
              title: item.name
            }
          })
        }
      },
      immediate: true
    },
    // 参会人变化查忙闲
    participantsUsers: {
      handler(val) {
        this.getPersonalMeetings(true)
      },
      immediate: true,
      deep: true
    },
    showPopup(val) {
      if (val) {
        if (this.showMeetingRoom) {
          document.title = '会议室选择'
        } else if (this.showOrganization) {
          document.title = '添加参会人'
        } else if (this.showParticipantsBusy) {
          document.title = '查看忙闲'
        } else if (this.showMeetingSettings) {
          document.title = '会议设置'
        } else if (this.showFilePreview) {
          document.title = '预览附件'
        }
      } else {
        document.title = '创建会议'
      }
    },
    'tmpForm.rooms': {
      handler(v) {
        const targetMeetingRoomName = '杭州总部B区行政楼1409'
        const hasTargetMeetingRoom = v.find(r => { return r.title.indexOf(targetMeetingRoomName) > -1 })
        if (hasTargetMeetingRoom) {
          this.tmpForm.meetingOnline.onlineCode = 'TENCENT_BIDDING'
          this.showTENCENT = false
        } else {
          this.tmpForm.meetingOnline.onlineCode = 'TENCENT'
          this.showTENCENT = true
        }
      },
      deep: true,
      immediate: true
    },
    'tmpForm.recurringRule.recurring_type': {
      handler(v) {
        if (v === 'CUSTOMIZED') {
          if (this.tmpForm.recurringRule.customized_recurring_step === null) {
            this.tmpForm.recurringRule.customized_recurring_step = 1
          }
          if (this.tmpForm.recurringRule.customized_recurring_type === null) {
            this.tmpForm.recurringRule.customized_recurring_type = 0
          }
          this.calculateCustomizedRecurringDays()
        }
      }
    },
    selectedWeek: {
      handler(v) {
        this.calculateCustomizedRecurringDays()
        this.setRules()
      }
    },
    showStartTime: {
      handler(v) {
        this.minRecuDate = new Date(v)
        this.setshowCustomizedWeeks(new Date(v))
        this.customizedSelectedDay = new Date(v).getDate()
        const weekDay = this.getWeekDayByDate(new Date(v))
        if (this.startWeekDay !== weekDay) {
          this.selectedWeek = this.selectedWeek.filter(item => item !== this.startWeekDay)
          this.startWeekDay = weekDay
          this.selectedWeek.push(weekDay)
        }
        this.calculateCustomizedRecurringDays()
        if (this.tmpForm.isMaster) {
          this.setRules()
        }
      }
    },
    externalMailStr: {
      handler(v) {
        this.tmpForm.externalMails = v.split(';')
      }
    }
  },
  mounted() {
    this.whetherschedul()
    if (this.roomId !== null && this.roomName !== null) {
      this.tmpForm.rooms.push({
        id: this.roomId,
        title: this.roomName,
        advanceBookableDays: this.advanceBookableDays
      })
    }
    if (this.start !== null && this.end !== null) {
      var tmpStart = new Date(this.start.getTime())
      if (this.start.getTime() < new Date()) {
        tmpStart = new Date(new Date().setMinutes(Math.ceil(new Date().getMinutes() / 5) * 5))
      }
      this.showStartTime = this.formatDate(tmpStart)
      this.showEndTime = this.formatDate(this.end)
      this.tmpForm.startTime = this.start
      this.tmpForm.endTime = this.end
    } else {
      const currentTimes = new Date().setMinutes(Math.ceil(new Date().getMinutes() / 5) * 5)
      this.tmpForm.startTime = new Date(currentTimes)
      this.tmpForm.endTime = new Date(currentTimes + 30 * 60 * 1000)
      this.showStartTime = this.formatDate(this.tmpForm.startTime)
      this.showEndTime = this.formatDate(this.tmpForm.endTime)
    }
    history.pushState(null, null, document.URL)
    window.addEventListener('popstate', this.back, false)
    // 自动带出主持人
    const uid = this.$store.getters.id
    this.tmpForm.hosts = [uid + ',' + this.$store.getters.name]
    getAvatar(uid).then(res => {
      if (res.resultCode !== 200) {
        this.$set(this.srcMap, uid, null)
        this.$set(this.srcMap, 'user' + uid, null)
      } else {
        if (res.data && res.data.avatar && res.data.avatar !== null && res.data.avatar !== '') {
          this.$set(this.srcMap, uid, res.data.avatar)
        } else {
          this.$set(this.srcMap, uid, null)
        }
        if (res.data && res.data.userid && res.data.userid !== null && res.data.userid !== '') {
          this.$set(this.srcMap, 'user' + uid, res.data.userid)
        } else {
          this.$set(this.srcMap, 'user' + uid, null)
        }
      }
    }).catch(() => {
      this.$set(this.srcMap, uid, null)
      this.$set(this.srcMap, 'user' + uid, null)
    })
  },
  destroyed() {
    window.removeEventListener('popstate', this.back, false)
  },
  methods: {
    validateEmail() {
      const emailRegex = /^[\w.%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}(\s*;\s*[\w.%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})*$/
      if (!emailRegex.test(this.externalMailStr) && this.externalMailStr !== '') {
        this.isValidateEmail = true
      } else {
        this.isValidateEmail = false
      }
    },
    isEmptyObject(obj) {
      return Object.keys(obj).length === 0
    },
    getBookingAgentAuth() {
      getBookingAgentAuth().then(res => {
        if (res.data === 1) {
          this.bookingAgentAuth = true
        } else {
          this.bookingAgentAuth = false
        }
      }).catch(err => {
        console.log(err)
      })
    },
    getWeekDayByDate(date) {
      const dayOfWeek = date.getDay()
      let weekDay
      switch (dayOfWeek) {
        case 0:
          weekDay = 'Sunday'
          break
        case 1:
          weekDay = 'Monday'
          break
        case 2:
          weekDay = 'Tuesday'
          break
        case 3:
          weekDay = 'Wednesday'
          break
        case 4:
          weekDay = 'Thursday'
          break
        case 5:
          weekDay = 'Friday'
          break
        case 6:
          weekDay = 'Saturday'
          break
      }
      return weekDay
    },
    getMeetingSettings(meetingSettings) {
      this.initMeetingSettingsData = meetingSettings
      if (meetingSettings.isEnterPwd) {
        this.tmpForm.password = meetingSettings.password
      } else {
        this.tmpForm.password = ''
      }
      this.tmpForm.settings = meetingSettings.settings
      this.closePopupContent()
    },
    getWeekNumber(date) {
      var dayOfMonth = date.getDate()
      return Math.ceil(dayOfMonth / 7)
    },
    setCustomizedRecurringType() {
      switch (this.customizedType) {
        case 'Day':
          this.tmpForm.recurringRule.customized_recurring_step = this.customizedDayStep
          this.tmpForm.recurringRule.customized_recurring_type = 0
          break
        case 'Week':
          this.tmpForm.recurringRule.customized_recurring_step = this.customizedWeekStep
          this.tmpForm.recurringRule.customized_recurring_type = 1
          break
        case 'Month':
          this.tmpForm.recurringRule.customized_recurring_step = this.customizedMonthStep
          if (this.customizedMonthTab === 'Days') {
            this.tmpForm.recurringRule.customized_recurring_type = 3
          }
          if (this.customizedMonthTab === 'Weeks') {
            this.tmpForm.recurringRule.customized_recurring_type = 2
          }
          break
      }
    },
    changeCustomizedTab(name, title) {
      this.calculateCustomizedRecurringDays()
      this.setCustomizedRecurringType()
      this.setRules()
    },
    setshowCustomizedWeeks(date) {
      const weekNum = this.getWeekNumber(date)
      this.customizedWhichWeek = weekNum
      this.customizedDayOfWeek = date.getDay()
      this.showCustomizedWeeks = '第' + weekNum + '个 '
      switch (date.getDay()) {
        case 0:
          this.showCustomizedWeeks += '周日'
          break
        case 1:
          this.showCustomizedWeeks += '周一'
          break
        case 2:
          this.showCustomizedWeeks += '周二'
          break
        case 3:
          this.showCustomizedWeeks += '周三'
          break
        case 4:
          this.showCustomizedWeeks += '周四'
          break
        case 5:
          this.showCustomizedWeeks += '周五'
          break
        case 6:
          this.showCustomizedWeeks += '周六'
          break
      }
    },
    changeCustomizedMonthTab(name, title) {
      if (name === 'Weeks') {
        const currday = new Date(this.showStartTime)
        this.setshowCustomizedWeeks(currday)
      }
      this.calculateCustomizedRecurringDays()
      this.setCustomizedRecurringType()
      this.setRules()
    },
    selectCustomizedDay(item) {
      this.customizedSelectedDay = item
      this.calculateCustomizedRecurringDays()
    },
    whetherschedul() {
      whetherschedul().then(res => {
        this.canBookMeetingWithRoom = res.data
      }).catch(err => {
        console.log(err)
      })
    },
    onConfirm(time) {
      this.getPersonalMeetings()
      if (this.showStartPicker) {
        this.showStartPicker = false
        this.tmpForm.startTime = time
        this.showStartTime = this.formatDate(time)
        if (this.tmpForm.endTime <= time) {
          const endTime = new Date(time)
          endTime.setMinutes(endTime.getMinutes() + 30)
          this.tmpForm.endTime = endTime
          this.showEndTime = this.formatDate(endTime)
        }
      } else if (this.showEndPicker) {
        this.showEndPicker = false
        this.tmpForm.endTime = time
        this.showEndTime = this.formatDate(time)
      }
    },
    formatter(type, val) {
      if (type === 'year') {
        return val + '年'
      }
      if (type === 'month') {
        return val + '月'
      }
      if (type === 'day') {
        return val + '日'
      }
      if (type === 'hour') {
        return val + '时'
      }
      if (type === 'minute') {
        return val + '分'
      }
      return val
    },
    filter(type, options) {
      if (type === 'minute') {
        return options.filter((option) => option % 5 === 0)
      }
      return options
    },
    formatDate(date) {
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
    },
    formatDate2(date) {
      var y = date.getFullYear()
      var m = date.getMonth() + 1
      m = m < 10 ? ('0' + m) : m
      var d = date.getDate()
      d = d < 10 ? ('0' + d) : d
      return y + '年' + m + '月' + d + '日 '
    },
    setMaxDate() {
      var maxDate = this.generateInfoByNum(50)
      this.maxDate = new Date(maxDate)
    },
    openRecu(isMaster) {
      if (isMaster) {
        this.setDefaultRule()
        this.setMaxDate()
      }
    },
    onSelectCustomizedMonthTypes(action) {
      this.customizedMonthType = action.name
      this.tmpForm.recurringRule.customized_recurring_step = action.value
      this.customizedMonthStep = action.value
      this.showCustomizedMonthType = false
      this.setRules()
    },
    onSelectCustomizedWeekTypes(action) {
      this.customizedWeekType = action.name
      this.tmpForm.recurringRule.customized_recurring_step = action.value
      this.customizedWeekStep = action.value
      this.showCustomizedWeekType = false
      this.setRules()
    },
    onSelectCustomizedDayTypes(action) {
      this.customizedDayType = action.name
      this.tmpForm.recurringRule.customized_recurring_step = action.value
      this.customizedDayStep = action.value
      this.showCustomizedDayType = false
      this.setRules()
    },
    // 选择重复频率
    onSelectRecurringTypes(action) {
      if (this.tmpForm.recurringRule.recurring_type !== action.value) {
        this.tmpForm.recurringRule.recurring_type = action.value
        this.recurringType = action.name
        if (this.tmpForm.recurringRule.recurring_type === 'CUSTOMIZED' && this.tmpForm.recurringRule.customized_recurring_type === null) {
          this.tmpForm.recurringRule.customized_recurring_type = 0
        }
        if (this.tmpForm.recurringRule.recurring_type === 'CUSTOMIZED' && this.tmpForm.recurringRule.customized_recurring_step === null) {
          this.tmpForm.recurringRule.customized_recurring_step = 1
        }
        this.setDefaultRule()
        this.setMaxDate()
      }
      this.showRecurringType = false
    },
    // 次数/时间
    onSelecetRecurringOver(value) {
      if (this.tmpForm.recurringRule.until_type === 1) {
        var endDate = this.generateInfoByNum(value)
        var tmp = new Date(endDate)
        tmp.setHours(23, 59, 59, 59)
        this.tmpForm.recurringRule.until_date = tmp.getTime()
        this.tmpForm.recurringRule.until_count = value
        this.showUntilCount = value
        this.showUntilDate = tmp
        this.recurringOverType = '于' + this.formatDate2(tmp) + value + '场会议'
      } else {
        value.setHours(23, 59, 59, 59)
        var days = this.generateInfoByEndDate(value)
        this.tmpForm.recurringRule.until_date = value.getTime()
        this.tmpForm.recurringRule.until_count = days
        this.showUntilCount = days
        this.showUntilDate = value
        this.recurringOverType = '于' + this.formatDate2(value) + days + '场会议'
      }
      this.showRecurringPopup = false
      this.showRecuNumPicker = false
    },
    // 选择结束重复类型
    openRecurringPopup() {
      this.showRecurringPopup = true
      this.showRecuType = true
    },
    // 初始化规则(切换时间时使用)
    setRules() {
      if (this.tmpForm.recurringRule.until_type === 0) {
        var days = this.generateInfoByEndDate(this.showUntilDate)
        if (days > 0 && days <= 50) {
          this.showUntilCount = days
          this.tmpForm.recurringRule.until_date = this.showUntilDate.getTime()
          this.recurringOverType = '于' + this.formatDate2(this.showUntilDate) + days + '场会议'
        } else {
          this.setDefaultRule()
        }
      } else if (this.tmpForm.recurringRule.until_type === 1) {
        var endDate = this.generateInfoByNum(this.showUntilCount)
        var tmp = new Date(endDate)
        tmp.setHours(23, 59, 59, 59)
        this.showUntilDate = tmp
        this.tmpForm.recurringRule.until_date = tmp.getTime()
        this.recurringOverType = '于' + this.formatDate2(tmp) + this.showUntilCount + '场会议'
      } else {
        this.setDefaultRule()
      }
      this.setMaxDate()
    },
    setDefaultRule() {
      this.tmpForm.recurringRule.until_type = 0
      var tmp = this.generateInfoByNum(7)
      var tmp2 = new Date(tmp)
      tmp2.setHours(23, 59, 59, 59)
      this.tmpForm.recurringRule.until_date = tmp2.getTime()
      this.tmpForm.recurringRule.until_count = 7
      this.showUntilCount = 7
      this.showUntilDate = tmp2
      this.recurringOverType = '于' + this.formatDate2(tmp2) + 7 + '场会议'
    },
    onSelectRecurringOverTypes(action) {
      if (action === '结束于某天') {
        this.showRecuType = false
        this.showRecuTimePicker = true
        this.tmpForm.recurringRule.until_type = 0
      } else {
        this.showRecuType = false
        this.showRecuNumPicker = true
        this.tmpForm.recurringRule.until_type = 1
      }
    },

    // 通过会议次数 生成结束重复内容
    generateInfoByNum(value) {
      var endDate = new Date(this.tmpForm.startTime)
      switch (this.tmpForm.recurringRule.recurring_type) {
        case 'DAY':
          endDate = endDate.setDate(endDate.getDate() + Number(value - 1))
          break
        case 'WORK_DAY':
          for (let i = 0; i < value - 1; i++) {
            if (endDate.getDay() === 0 || endDate.getDay() === 6) {
              i--
            }
            endDate = new Date(endDate.setDate(endDate.getDate() + 1))
          }
          endDate = endDate.getTime()
          break
        case 'WEEK':
          endDate = endDate.setDate(endDate.getDate() + Number(value - 1) * 7)
          break
        case 'TWO_WEEK':
          endDate = endDate.setDate(endDate.getDate() + Number(value - 1) * 7 * 2)
          break
        case 'MONTH':
          endDate = endDate.setMonth(endDate.getMonth() + Number(value - 1))
          break
        case 'CUSTOMIZED':
          // 0 天 1 周 2 月(星期) 3 月(天)
          switch (this.tmpForm.recurringRule.customized_recurring_type) {
            case 0:
              endDate = getEndDateByDays(endDate, this.tmpForm.recurringRule.customized_recurring_step, value)
              break
            case 1:
              endDate = getEndDateByWeeks(endDate, this.tmpForm.recurringRule.customized_recurring_step, this.selectedWeek, value)
              break
            case 2:
              endDate = getEndDateByMonthWeeks(endDate, this.tmpForm.recurringRule.customized_recurring_step, this.customizedWhichWeek, this.customizedDayOfWeek, value)
              break
            case 3:
              endDate = getEndDateByMonthDays(endDate, this.tmpForm.recurringRule.customized_recurring_step, this.customizedSelectedDay, value)
              break
          }
          endDate = new Date(endDate)
          break
      }

      return endDate
    },
    // 通过周期结束时间 生成结束重复内容
    generateInfoByEndDate(endTime) {
      var startTime = new Date(this.tmpForm.startTime)
      startTime = new Date(startTime.getFullYear(), startTime.getMonth(), startTime.getDate())
      endTime = new Date(endTime.getFullYear(), endTime.getMonth(), endTime.getDate())
      let days = 0
      switch (this.tmpForm.recurringRule.recurring_type) {
        case 'DAY':
          for (let i = startTime.getTime(); i <= endTime.getTime(); i += 24 * 3600 * 1000) {
            days++
          }
          break
        case 'WORK_DAY':
          for (let i = startTime.getTime(); i <= endTime.getTime(); i += 24 * 3600 * 1000) {
            const d = new Date(i)
            if (d.getDay() >= 1 && d.getDay() <= 5) {
              days++
            }
          }
          break
        case 'WEEK':
          for (let i = startTime.getTime(); i <= endTime.getTime(); i += 24 * 3600 * 1000 * 7) {
            days++
          }
          break
        case 'TWO_WEEK':
          for (let i = startTime.getTime(); i <= endTime.getTime(); i += 24 * 3600 * 1000 * 14) {
            days++
          }
          break
        case 'MONTH':
          for (let i = startTime.getTime(); i <= endTime.getTime();) {
            var tmp = new Date(i)
            tmp = tmp.setMonth(tmp.getMonth() + Number(1))
            days++
            i = tmp
          }
          break
        case 'CUSTOMIZED':
          // 0 天 1 周 2 月(星期) 3 月(天)
          switch (this.tmpForm.recurringRule.customized_recurring_type) {
            case 0:
              days = getMeetingCountByDays(startTime, endTime, this.tmpForm.recurringRule.customized_recurring_step)
              break
            case 1:
              days = getMeetingCountByWeeks(startTime, endTime, this.tmpForm.recurringRule.customized_recurring_step, this.selectedWeek)
              break
            case 2:
              days = getMeetingCountByMonthWeeks(startTime, endTime, this.tmpForm.recurringRule.customized_recurring_step, this.customizedWhichWeek, this.customizedDayOfWeek)
              break
            case 3:
              days = getMeetingCountByMonthDays(startTime, endTime, this.tmpForm.recurringRule.customized_recurring_step, this.customizedSelectedDay)
              break
          }
          break
      }
      return days
    },
    selectParticipants() {
      window.removeEventListener('popstate', this.back, false)
      this.showPopup = true
      this.showOrganization = true
      this.dialogTitle = '添加参会者'
      this.isHost = false
    },
    selectHosts() {
      window.removeEventListener('popstate', this.back, false)
      this.showPopup = true
      this.showOrganization = true
      this.dialogTitle = '选择主持人'
      this.isHost = true
    },
    mainBookerSelectChange(res) {
      this.tmpMaikBooker = res
      this.tmpForm.beReplacedUserId = res.id
      window.removeEventListener('popstate', this.back, false)
      this.showPopup = true
      this.showMainBooker = true
      this.dialogTitle = '选择主预定人'
      this.closePopupContent()
    },
    openMeetingSettings() {
      window.removeEventListener('popstate', this.back, false)
      this.showMeetingSettings = true
      this.showPopup = true
    },
    selectMainBooker() {
      window.removeEventListener('popstate', this.back, false)
      this.showMainBooker = true
      this.showPopup = true
    },
    selectMeetingRoom() {
      window.removeEventListener('popstate', this.back, false)
      this.showMeetingRoom = true
      this.showPopup = true
    },
    showBusy() {
      window.removeEventListener('popstate', this.back, false)
      this.showPopup = true
      this.showParticipantsBusy = true
    },
    setParticipants(res) {
      this.tmpForm.tmpParticipants = res.showMiniList
      this.srcMap = res.srcMap
      this.closePopupContent()
    },
    // 获取参会人忙闲状态
    getPersonalMeetings(needReLoad = false) {
      // 计算参会人忙闲状态
      const calcPersonBusyStatus = () => {
        this.busyParticipantsIds = []
        const userIds = this.participantsUsers.map(it => it.split(',')[0])
        const startTime = this.tmpForm.startTime.getTime()
        const endTime = this.tmpForm.endTime.getTime()
        if (userIds.length && this.personMeetings && this.personMeetings[startDate].length) {
          userIds.forEach(uid => {
            const temMeetings = this.personMeetings[startDate].filter(m => m.userId.toString() === uid)
            temMeetings.forEach(m => {
              if ((m.startTime < startTime && m.endTime > startTime) ||
              (m.startTime >= startTime && m.startTime < endTime)
              ) {
                if (this.busyParticipantsIds.indexOf(uid) === -1) {
                  this.busyParticipantsIds.push(uid)
                }
              }
            })
          })
        }
        if (this.busyParticipantsIds.length) {
          this.participantsBusyStatus = this.busyParticipantsIds.length + '名成员在忙'
        } else {
          this.participantsBusyStatus = '所有人都有空'
        }
      }

      const startDate = timeFormat(this.tmpForm.startTime, 'yyyy/MM/dd')
      if (!needReLoad && this.personMeetings && this.personMeetings[startDate]) {
        calcPersonBusyStatus()
      } else {
        // 获取数据
        this.personMeetings = {}
        const userIds = this.participantsUsers.map(it => it.split(',')[0])
        if (userIds.length) {
          personalMeetings(userIds, startDate).then(res => {
            this.personMeetings = { [startDate]: res.data }
            calcPersonBusyStatus()
          }).catch(err => {
            console.log(err)
          })
        } else {
          this.busyParticipantsIds = []
          this.participantsBusyStatus = '所有人都有空'
        }
      }
    },
    setHosts(res) {
      this.tmpForm.hosts = res.showMiniList
      this.srcMap = res.srcMap
      this.closePopupContent()
    },
    setMeetingRoom(element) {
      this.tmpForm.rooms = element.rooms
      this.closePopupContent()
    },
    closePopupContent() {
      if (this.isIos) {
        if (this.ismoving) {
          this.transitionClass['iso-no-transition'] = true
        } else {
          this.transitionClass['iso-no-transition'] = false
        }
      }
      this.showPopup = false
      setTimeout(() => {
        this.showMeetingRoom = false
        this.showParticipantsBusy = false
        this.showMeetingSettings = false
        this.showFilePreview = false
        this.showMainBooker = false
      }, 10)
      window.addEventListener('popstate', this.back, false)
      setTimeout(() => {
        this.showOrganization = false
      }, 300)
    },
    back(needRefresh = false) {
      this.$emit('closeMeetingCreate', needRefresh)
    },
    uploadFile(file) {
      var form = new FormData()
      form.append('file', file.file)
      var index = this.fileList.length
      this.fileList.push({
        fileName: file.file.name,
        fileId: null,
        state: 'UPLOADING'
      })
      uploadFile(form).then(res => {
        if (res.resultCode === 200) {
          res.data.state = 'UPLOAD_SUCCESS'
          if (this.fileList[index].state !== 'DELETED') {
            this.$set(this.fileList, index, res.data)
          }
        }
      }).catch(() => {
        if (this.fileList[index].state !== 'DELETED') {
          this.$set(this.fileList[index], 'state', 'UPLOAD_FAIL')
        }
      })
    },
    deleteFile(index) {
      this.$set(this.fileList[index], 'state', 'DELETED')
      deleteMeetingFile(this.fileList[index].fileId).then(res => {
        console.log('删除成功!')
      }).catch(err => {
        console.log('删除失败:' + err)
      })
    },
    previewFile(file) {
      getPreviewFileUrl(file.fileId).then(res => {
        this.filePreviewUrl = res.msg
        window.removeEventListener('popstate', this.back, false)
        this.showFilePreview = true
        this.showPopup = true
      }).catch(err => {
        console.log(err)
      })
    },
    onSubmit() {
      if (this.validForm()) {
        var submitForm = JSON.parse(JSON.stringify(this.tmpForm))
        // 如果是线上会议，则删除isOnline，保留meetingOnline
        // 否则全部删除，不用传
        if (submitForm.isOnline === false) {
          submitForm.meetingOnline = undefined
          submitForm.settings = null
        }
        // 转化时间格式
        submitForm.startTime = new Date(new Date(submitForm.startTime).setSeconds(0)).setMilliseconds(0)
        submitForm.endTime = new Date(new Date(submitForm.endTime).setSeconds(0)).setMilliseconds(0)
        // 获取会议室id（目前支持支1个会议室）
        if (submitForm.rooms === null || submitForm.rooms === [] || submitForm.rooms.length === 0 || submitForm.rooms[0].id === null) {
          submitForm.roomIds = []
        } else {
          submitForm.roomIds = []
          for (let i = 0; i < submitForm.rooms.length; i++) {
            const element = Number(submitForm.rooms[i].id)
            submitForm.roomIds.push(element)
          }
        }
        delete submitForm.rooms
        submitForm.participants = []
        for (let i = 0; i < submitForm.tmpParticipants.length; i++) {
          const element = submitForm.tmpParticipants[i]
          submitForm.participants.push({
            userId: element.split(',')[0],
            role: 'INVITEE',
            userJobNumber: this.getUserWorkId(element.split(',')[0]),
            participantType: element.split(',').length === 3 ? 'GROUP' : 'USER'
          })
        }
        for (let i = 0; i < submitForm.hosts.length; i++) {
          const element = submitForm.hosts[i]
          submitForm.participants.push({
            userId: element.split(',')[0],
            role: 'HOST',
            userJobNumber: this.getUserWorkId(element.split(',')[0]),
            participantType: 'USER'
          })
        }
        delete submitForm.hosts
        delete submitForm.tmpParticipants
        submitForm.meetingFiles = []
        for (let i = 0; i < this.fileList.length; i++) {
          const element = this.fileList[i]
          if (element.state === 'UPLOAD_SUCCESS') {
            submitForm.meetingFiles.push({
              fileId: element.fileId,
              fileName: element.fileName
            })
          } else if (element.state === 'UPLOADING') {
            this.$toast({
              message: '请等待文件上传完成！',
              type: 'fail',
              duration: 2 * 1000
            })
            return
          }
        }
        // 将回车转化成<br/>
        if (submitForm.content && submitForm.content !== null) {
          submitForm.content = submitForm.content.split('\n').join('</br>')
        }
        if (!submitForm.isMaster) {
          submitForm.recurringRule = null
        } else {
          if (submitForm.recurringRule.recurring_type !== 'CUSTOMIZED') {
            submitForm.recurringRule.customized_recurring_type = null
            submitForm.recurringRule.customized_recurring_step = null
            submitForm.recurringRule.customized_recurring_days = null
          }
        }

        if (submitForm.isOnline) {
          if (submitForm.meetingOnline.onlineCode === 'TENCENT') {
            submitForm.settings.mute_enable_type_join = parseInt(submitForm.settings.mute_enable_type_join)
          } else {
            submitForm.settings = null
          }
        }
        // beReplacedUserId 通过白名单管理的   不需要角色权限控制
        // if (this.$store.state.user.role !== '会议室管理员' && this.$store.state.user.role !== '会议室接口人' &&
        //     this.$store.state.user.role !== '管理员' && this.$store.state.user.role !== '超级管理员') {
        //   submitForm.beReplacedUserId = 0
        // }
        console.log(submitForm)
        this.showLoading = true
        createMeeting(submitForm).then(res => {
          if (res.resultCode === 200) {
            this.$emit('refresh')
            this.back(true)
            this.$toast({
              message: '创建成功！',
              type: 'success',
              duration: 2 * 1000
            })
          } else {
            this.$toast({
              message: '创建失败！',
              type: 'fail',
              duration: 2 * 1000,
              onClose: () => {
                this.back()
              }
            })
          }
          this.showLoading = false
        }).catch(res => {
          var error = JSON.parse(res)
          console.log(error)
          this.$toast({
            message: error.msg,
            type: 'fail',
            duration: 2 * 1000
          })
          this.showLoading = false
        })
      } else {
        console.log('验证未通过')
      }
    },
    validForm() {
      if (this.tmpForm.subject === null || this.tmpForm.subject === '') {
        this.$toast({
          message: '请填写会议主题！',
          duration: 2 * 1000
        })
        return false
      } else if (this.tmpForm.subject.length > 100) {
        this.$toast({
          message: '会议主题不能超过100个字符！',
          duration: 2 * 1000
        })
        return false
      } else if (this.showStartTime === null || this.showStartTime === '') {
        this.$toast({
          message: '请选择开始时间！',
          duration: 2 * 1000
        })
        return false
      } else if (this.showEndTime === null || this.showEndTime === '') {
        this.$toast({
          message: '请选择结束时间！',
          duration: 2 * 1000
        })
        return false
      } else if (this.tmpForm.startTime.getTime() >= this.tmpForm.endTime.getTime()) {
        this.$toast({
          message: '开始时间不能小于结束时间！',
          duration: 2 * 1000
        })
        return false
      } else if (this.isValidateEmail) {
        this.$toast({
          message: '外部参会人邮箱格式不正确,请检查!',
          duration: 2 * 1000
        })
        return false
      } else if (this.tmpForm.hosts.length > 6) {
        this.$toast({
          message: '主持人不能大于6人！',
          duration: 2 * 1000
        })
        return false
      } else if (this.tmpForm.meetingOnline.onlineCode === 'TENCENT_BIDDING' && this.tmpForm.isMaster) {
        this.$toast({
          message: '腾讯会议（招投标）不能是周期会议！',
          duration: 2 * 1000
        })
        return false
      } else if (this.tmpForm.recurringRule.recurring_type === 'CUSTOMIZED' && this.tmpForm.recurringRule.customized_recurring_type === 1 && this.tmpForm.recurringRule.customized_recurring_days === null) {
        this.$toast({
          message: '按周重复预定会议，请选择一周中哪几天重复！',
          duration: 2 * 1000
        })
        return false
      } else {
        if (this.tmpForm.isOnline || this.tmpForm.isMaster) {
          if (this.tmpForm.endTime.getTime() - this.tmpForm.startTime.getTime() > 24 * 60 * 60 * 1000) {
            this.$toast({
              message: this.tmpForm.isMaster ? '周期子会议时间不能大于24小时！' : '线上会议时间不能大于24小时！',
              duration: 2 * 1000
            })
            return false
          }
        }
        var isAdmin = false
        var isSysAdmin = false
        try {
          if (longMeetingPowerRoles.indexOf(this.$store.getters.role) !== -1) {
            isAdmin = true
          }
          if (longMeetingReserveRoles.indexOf(this.$store.getters.role) !== -1) {
            isSysAdmin = true
          }
        } catch (error) {
          console.log(error)
        }

        if (!isAdmin && this.tmpForm.endTime.getTime() - this.tmpForm.startTime.getTime() > 3 * 24 * 60 * 60 * 1000) {
          this.$toast({
            message: '会议时间不能超过3天！',
            duration: 2 * 1000
          })
          return false
        }
        // 有关联会议室
        if (!isAdmin && this.tmpForm.rooms && this.tmpForm.rooms.length > 0) {
          if (!this.canBookMeetingWithRoom) {
            this.$toast({
              message: '由于您多次未签到,已暂停您的会议室预定权限',
              duration: 4 * 1000
            })
            return false
          }
        }
        if (!isSysAdmin && this.tmpForm.rooms && this.tmpForm.rooms.length > 0) {
          var endTime = new Date(this.tmpForm.endTime.getTime()).getTime()
          // 只能提前30天预定
          if (this.tmpForm.isMaster) {
            var time = this.generateInfoByNum(this.tmpForm.recurringRule.until_count)
            endTime = new Date(time).setHours(0, 0, 0, 0)
          }
          let limitDay = 0
          let limtRoomName = ''
          this.tmpForm.rooms.forEach(room => {
            if (limitDay === 0 || limitDay > room.advanceBookableDays) {
              limitDay = room.advanceBookableDays
              limtRoomName = room.title
            }
          })
          var deadTime = new Date(new Date().getTime() + limitDay * 24 * 60 * 60 * 1000).setHours(23, 59, 59, 59)
          if (deadTime < endTime) {
            this.$toast({
              message: limtRoomName + '最多只能提前' + limitDay + '天预定会议室',
              duration: 2 * 1000
            })
            return false
          }
        }
        return true
      }
    },
    radioChange(radio) {
      if (radio === 'TENCENT_BIDDING') {
        this.tmpForm.isMaster = false
      }
    },
    getUserWorkId(workId) {
      try {
        return this.srcMap['user' + workId]
      } catch (error) {
        return workId
      }
    },
    deleteParticipants(index) {
      this.tmpForm.tmpParticipants.splice(index, 1)
    },
    deleteHosts(index) {
      this.tmpForm.hosts.splice(index, 1)
    },
    deleteMainBooker() {
      this.tmpMaikBooker = {}
      this.tmpForm.beReplacedUserId = 0
    },
    resetDateUser({ startDateTime, endDateTime, userList, srcMap }) {
      this.tmpForm.startTime = startDateTime
      this.tmpForm.endTime = endDateTime
      this.showStartTime = this.formatDate(this.tmpForm.startTime)
      this.showEndTime = this.formatDate(this.tmpForm.endTime)
      this.tmpForm.tmpParticipants.splice(0, this.tmpForm.tmpParticipants.length, ...userList)
      this.srcMap = srcMap
      this.closePopupContent()
    },
    // 创建自定义周期性会议时，计算customized_recurring_days参数的值
    calculateCustomizedRecurringDays() {
      this.tmpForm.recurringRule.customized_recurring_days = 0
      // 按周重复 customizedType = Week selectedWeek = 值
      if (this.customizedType === 'Week' && this.selectedWeek.length > 0) {
        this.selectedWeek.forEach(element => {
          switch (element) {
            case 'Sunday':
              this.tmpForm.recurringRule.customized_recurring_days += 1
              break
            case 'Monday':
              this.tmpForm.recurringRule.customized_recurring_days += 2
              break
            case 'Tuesday':
              this.tmpForm.recurringRule.customized_recurring_days += 4
              break
            case 'Wednesday':
              this.tmpForm.recurringRule.customized_recurring_days += 8
              break
            case 'Thursday':
              this.tmpForm.recurringRule.customized_recurring_days += 16
              break
            case 'Friday':
              this.tmpForm.recurringRule.customized_recurring_days += 32
              break
            case 'Saturday':
              this.tmpForm.recurringRule.customized_recurring_days += 64
              break
          }
        })
      } else if (this.customizedType === 'Month' && this.customizedMonthTab === 'Weeks') {
        // 按月，以周为粒度重复 customizedType = Month customizedMonthType = Weeks 查询今天是 第 customizedWhichWeek 个 周几 customizedDayOfWeek
        switch (this.customizedWhichWeek) {
          case 1: // 第1个周
            this.tmpForm.recurringRule.customized_recurring_days += 128
            break
          case 2: // 第2个周
            this.tmpForm.recurringRule.customized_recurring_days += 256
            break
          case 3: // 第3个周
            this.tmpForm.recurringRule.customized_recurring_days += 512
            break
          case 4: // 第4个周
            this.tmpForm.recurringRule.customized_recurring_days += 1024
            break
          case 5: // 第5个周
            this.tmpForm.recurringRule.customized_recurring_days += 2048
            break
        }
        switch (this.customizedDayOfWeek) {
          case 0: // 周日
            this.tmpForm.recurringRule.customized_recurring_days += 1
            break
          case 1: // 周一
            this.tmpForm.recurringRule.customized_recurring_days += 2
            break
          case 2: // 周二
            this.tmpForm.recurringRule.customized_recurring_days += 4
            break
          case 3: // 周三
            this.tmpForm.recurringRule.customized_recurring_days += 8
            break
          case 4: // 周四
            this.tmpForm.recurringRule.customized_recurring_days += 16
            break
          case 5: // 周五
            this.tmpForm.recurringRule.customized_recurring_days += 32
            break
          case 6: // 周六
            this.tmpForm.recurringRule.customized_recurring_days += 64
            break
        }
      } else if (this.customizedType === 'Month' && this.customizedMonthTab === 'Days') {
        // 按月，以日期为粒度重复    customizedType = Month customizedMonthTab = Days customizedSelectedDay 的值
        this.tmpForm.recurringRule.customized_recurring_days = Math.pow(2, this.customizedSelectedDay - 1)
      } else {
        this.tmpForm.recurringRule.customized_recurring_days = null
      }
    }
  }
}
</script>

<style lang="scss" scoped>
$form-headImg-width:32px;
.van-calendar__day {
    font-size: 14px;
}
.van-calendar__selected-day {
    width: 40px;
    height: 40px;
    color: #fff;
    background-color: #1989fa;
    border-radius: 30px;
}
.meeting-create-box{
  position: relative;
  overflow: hidden;
  // overflow-y:scroll;
  background: #F2F3F5;
  height: 100%;
  // padding-bottom:40px;
  // box-sizing: border-box;
  // padding:13px 12px 12px 12px;
  // box-sizing: border-box;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
}
.van-form{
  // border: 1px solid #F2F3F5;
  height: 100%;
  padding-bottom: 60px;
  box-sizing: border-box;
  overflow: hidden;
  overflow-y:scroll;
}
.meeting-create-main{
  // background-color: #F2F3F5;
  // position: absolute;
  // top: 0;
  // right: 0;
  // left: 0;
  // bottom: 0;
}
.top{
  .van-cell{
    padding-top: 12.8px;
    padding-bottom: 12.8px;
  }
  .van-cell__title span{
    color: #666666;
    font-size: 13px;
  }
  .van-cell__label .van-cell{
    padding: 0 ;
    font-weight: 600;
    font-size: 17px;
  }
}

.card{
  // width:351px;
  margin:12px;
  margin-bottom:0;
  background-color:#fff;
  border-radius: 8px;
  &:first-child{
    margin-top:13px;
    margin-bottom:12px;
  }
  .van-cell{
    background-color:unset;
    &::after{
      display:none;
    }
    &.has-border::after{
      display:block;
    }
    ::v-deep.van-icon.van-icon-arrow-down.van-cell__right-icon{
      font-size:12px;
      line-height:30px;
    }
    ::v-deep.van-field__value,::v-deep.van-field__value .van-field__control{
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666;
    }
  }
  ::v-deep.van-cell__title{
    // width:80px;
    font-size: 14px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
  }
  .van-cell-subject{
    padding-top:5px;
    padding-bottom:5px;
    .van-cell__label{
      margin-top:0;
    }
    ::v-deep input{
      font-size: 17px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #999999;
      line-height: 24px;
    }
    .van-cell{
      padding-left:0;
      padding-right:0;
    }
  }
}
.normal {
  border-top: 8px solid #f6f6f6;
  .van-cell{
    font-size: 14px;
  }
}
.foot-bottom-fix{
  z-index:1;
}
.dialog-container{
  position: fixed;
  width: 100vw;
  height: 100%;
  z-index: 99;
  background-color: white;
}
.dialog-main{
  position: fixed;
  width: 100vw;
  height: 100%;
  background-color: white;
}
.vue-cell-recu-over{
  .van-cell__title{
    flex:2;
    font-weight: 500;
  }
  .van-cell__value{
    flex:auto;
  }
}
.vue-cell-meeting{
  // border-top: 1px solid #f6f6f6;
  // height: 56px;
  overflow: hidden;
  display:flex;
  align-items: center;
  .van-cell__title{
    flex-grow:0;
    white-space: nowrap;
    font-weight: 500;
    img{
      vertical-align: top;
      margin-top: 5px;
      margin-right: 6px;
    }
  }
  .van-cell__value{
    flex-grow:1;
  }
  .van-icon{
    line-height: 24px;
    font-size:16px;
    color:#979797
  }
  .label{
    float: left;
    width: 80px;
    line-height:29px
  }
  .vue-cell-meeting-box{
    // margin-right:8px;
    // width: calc(100vw - 150px);
    // height: 48px;
    overflow: hidden;
    overflow-x:scroll;
    white-space: nowrap;
    span{
      display: inline-block;
      width: auto;
      font-weight: 500;
      color: #666;
      line-height:27px
    }
    span:not(:last-child)::after {
      content: '、';
    }
  }
}
.van-right-choose{
    // margin-left:8px;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #999999;
    line-height: 20px;
    display: flex;
    align-items: center;
    span,i{
      line-height: unset;
    }
}
.van-cell-participants{
  display: flex;
  align-items: center;
  height: 56px;//calc(#{$form-headImg-width} * 2);
  box-sizing: border-box;
  span{
    font-weight: 500;
    img{
      vertical-align: top;
      margin-top: 4px;
      margin-right: 6px;
    }
  }
  .van-icon{
    font-size:16px;
    line-height: 27px;
    // color: rgb(133, 133, 255);
  }
  .van-cell__title{
    width: 10px;
  }
  .add-m-title-icon{
    width: 15px;
    margin-top:4px;
    margin-right: 7px;
    vertical-align: -0.2em;
  }
  .add-m-right-icon{
    margin-top:2px;
    width: 18px;
    height: 18px;
  }
  &.van-cell{
    padding-top:12px;
    padding-bottom:12px;
    .van-cell__value{
      display:flex;
      align-items: center;
      justify-content:flex-end;
      overflow:hidden;
    }
  }
  .user-count{
    margin-left:12px;
    white-space:nowrap;
  }
}
.van-cell-content{
  &.van-cell{
    padding-top:11px;
    padding-bottom:11px;
  }
  .van-cell__title{
    font-size: 14px;
    width:100%;
  }
  img{
    vertical-align: top;
    margin-top: 4px;
    margin-right: 6px;
  }
  .van-cell__label {
    margin-top: 0px;
  }
  .van-field-blod{
    padding-left:0;
  }
}
.form-headImg-box{
  // margin: 0 8px 0 16px;
  overflow: hidden;
  overflow-x:auto;
  white-space: nowrap;
  display:flex;
  align-items: center;
}
.form-headImg{
  position: relative;
  width: $form-headImg-width;
  height: $form-headImg-width;
  text-align: center;
  color: white;
  margin-right: 4.8px;
  margin-left: 4.8px;
  display: inline-block;
  // overflow:hidden;
  flex-shrink: 0;
  &:first-child{
    margin-left:0;
  }
  &:last-child{
    margin-right:0;
  }
  position:relative;
  &.busy:after{
    content:"";
    position:absolute;
    top:24px;
    left:24px;
    width: 8px;
    height: 8px;
    background: #E92216;
    border-radius: 50%;
  }
}
.form-headImg span{
  position:absolute;
  left:0;
  right:0;
  top:0;
  bottom:0;
  background-color: var(--header-BG-0);
  font-size: 16px;
  transform-origin:0 0;
  transform: scale(0.5);
  width: calc(#{$form-headImg-width}*2);
  -ms-transform: scale(0.5);         /* IE 9 */
  -ms-transform-origin:0 0;       /* IE 9 */
  -webkit-transform: scale(0.5); /* Safari 和 Chrome */
  -webkit-transform-origin:0 0;   /* Safari 和 Chrome */
  -moz-transform: scale(0.5);        /* Firefox */
  -moz-transform-origin:0 0;      /* Firefox */
  -o-transform: scale(0.5);      /* Opera */
  -o-transform-origin:0 0;        /* Opera */
  border-radius: 50%;
  height: calc(#{$form-headImg-width}*2);
  display:flex;
  align-items:center;
  justify-content: center;
}
.form-headImg img{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 50%;
  width: #{$form-headImg-width} ;
  height: #{$form-headImg-width};
}
.van-radio-group{
  width: 100%;
}
.van-radio{
  float: right;
  margin-right: 8px;
  margin-left: 8px;
}

.vue-cell-upload {
  .van-cell__title{
    font-weight: 500;
  }
  img{
    vertical-align: top;
    margin-top: 4px;
    margin-right: 6px;
  }
  .van-uploader{
    height: 10px;
  }
  .vue-cell-upload_button{
    color:#999;
    // margin-right:4px;
    font-weight:400
  }
  ::v-deep.van-uploader__input-wrapper{
    display:flex;
    align-items: center;
  }
  .van-icon-arrow{
    font-size: 16px;
    vertical-align:text-bottom;
    color: #979797;
  }
}
.file-list-item{
  width: 100%;
  .file-item{
    background-color: white;
    padding: 3.2px 0 3.2px 5px;
    height:24px;
    .file-name{
      width: calc(100% - 85px);
      float: left;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      font-size: 12.8px;
    }
    .file-state{
      float: right;
      font-size: 12px;
      line-height: 16px;
      margin-right: 10px;
    }
    .file-icon{
      text-align: right;
      float: right;
      font-size: 15.2px;
    }
    .file-icon:active{
      background-color: rgb(235, 235, 235);
    }
  }
  .file-item:active{
    // background-color: rgb(235, 235, 235);
  }
}
.form-headImg-detail-box{
  padding-left: 15px;
  margin: 5px 15px 0 15px;
  max-height: calc(((#{$form-headImg-width } + 10px) * 3 ) );
  overflow: hidden;
  overflow-y: auto;
  border-bottom: 1px solid #f6f6f6;
  .form-headImg-detail{
    position: relative;
    float: left;
    width: 100%;
    padding-bottom: 9px;
    line-height: calc(#{$form-headImg-width} + 2px);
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
      font-size: 16px;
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
    }
    img{
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border-radius: calc(#{$form-headImg-width} / 2);
      width: #{$form-headImg-width} ;
      vertical-align:middle
    }
  }
  .form-headImg-detail-name{
    float: left;
    font-size: 14.4px;
    height: calc(#{$form-headImg-width} + 1px);;
    padding-left: 5px;
    margin-left: 10px;
    width: calc(100% - #{$form-headImg-width} - 15px);
  }
  .form-headImg-del{
    color:#999;
  }
}
.add-m-title-icon{
  font-size: 16px;
  margin-right: 6px;
  vertical-align: -0.2em;
}
.vue-cell-busy{
  .van-cell__value{
    color:#027AFF;
  }
  &.active{
    .van-cell__value{
      color:red;
    }
  }
}
.van-icon-arrow{
  margin-left:4px;
}
.no-transform {
  transform: none;
  width: 100%;
  height: 100%;
  top: 0;
}
</style>

<style lang="scss">
.van-field-blod {
  .van-field__label{
    font-weight: 500;
    color: #333;
  }
}
.van-field-cycle{
  height: 48px;
  padding:10px 16px ;
    color: #333;
  .van-field__left-icon{
    img{
      vertical-align: top;
      margin-top: 4px;
      margin-right: 2px;
    }
  }
  .van-field__label{
    font-weight: 500;
    color: #333;
  }
}
.form-radio {
  padding:10px 16px ;
  .van-field__label{
    font-weight: 500;
    color: #333;
    img{
      vertical-align: top;
      margin-top: 3px;
      margin-right: 6px;
    }
  }
  .van-radio__label{
    color: #666;
  }
}

.van-field-time{
  padding-top: 7px;
  padding-bottom: 7px;
  .van-field__left-icon {
    margin-right: 4px;
    line-height: 30px;
    img{
      vertical-align: top;
      margin-top: 6px;
    }
  }
  .van-field__value{
    .van-field__body{
      line-height: 30px;
    }
  }
  .van-field__label{
    line-height: 30px;
  }
}
.van-field__word-limit{
  color: #666;
}
</style>
