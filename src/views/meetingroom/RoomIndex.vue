<template>
  <div class="view-container room-list-wrapper">
    <div class="room-selection">
      <div class="room-selection-head">
        <div class="room-selection-search">
          <Input
            v-model="queryCondition.condition.name"
            placeholder="请输入关键字..."
            prefix-icon="el-icon-search"
            clearable
          />
        </div>
        <div v-if="!isInline" class="room-selection-reserve-btn" @click="handlerShowMy">
          <!-- <img src="../../assets/images/history.png" > -->
          <span style="color: #027AFF;font-size:12px">我的预定</span>
        </div>
      </div>
      <div class="room-selection-foot">
        <van-dropdown-menu active-color="#027AFF" class="area-filter-dropdown">
          <van-dropdown-item ref="areafilter">
            <template #title>
              <div class="filter-title">
                <span class="area-span">{{ currentArea ? currentArea : '选择区域' }}</span>
                <van-icon name="arrow-down" />
              </div>
            </template>
            <van-cascader
              v-model="areaCascaderValue"
              :options="areaCascaderOptions"
              :show-header="isShowCascaderHeader"
              @change="onCascaderChange"
              style="height:376px;"
              active-color="#1989fa"
            />
            <br><br>
            <van-row class="filterbtn">
              <van-col span="12">
                <van-button type="default" class="filterbtn-left" plain block @click="resetAreaSelect()">
                  重置
                </van-button>
              </van-col>
              <van-col span="12">
                <van-button type="default" class="filterbtn-right" plain block @click="areaChange">
                  确认
                </van-button>
              </van-col>
            </van-row>
          </van-dropdown-item>
        </van-dropdown-menu>
        <van-dropdown-menu active-color="#027AFF" class="date-time-filter-dropdown" :class="{'show-time-filter':hasTimeFilter,'show-calendar':!isShowWeekView}">
          <van-dropdown-item ref="timefilter">
            <template #title>
              <div class="filter-title">
                <!-- <svg-icon icon-class="meetingroom-calendar" style="width:20px;height:20px;vertical-align: -0.25em;" /> -->
                <span class="filter-time">{{ filterDate }}</span>
                <span v-if="filtertime" class="filter-time">{{ filtertime }}</span>
                <van-icon name="arrow-down" />
              </div>
            </template>
            <div class="date-time-filter-content">
              <van-row class="date-time-info">
                <span class="date-time-show">{{ timeFormat(tempCondition.date,'yyyy年MM月') }}</span>
                <div class="date-time-switch">
                  <span>设置时间</span>
                  <van-switch v-model="hasTimeFilter" size="18" />
                </div>
              </van-row>
              <van-row>
                <DatetimePicker
                  :default-datetime="tempCondition.date"
                  :visible="true"
                  :format="'YY/MM/DD'"
                  :is-show-arrow="true"
                  :is-show-action="false"
                  :is-show-week-view="isShowWeekView"
                  :scroll-change-date="false"
                  @change="handleDateChange"
                  @showchange="handleShowChange"
                />
              </van-row>
              <van-row v-show="hasTimeFilter" class="filter-time-title">
                <van-col span="11">开始时间</van-col><van-col span="2" /><van-col span="11"><span>结束时间</span></van-col>
              </van-row>
              <van-row v-show="hasTimeFilter" class="filter-time-content">
                <van-col span="11" class="filter-time-content-picker">
                  <van-datetime-picker
                    ref="startTimePick"
                    v-model="startTime"
                    :show-toolbar="false"
                    :visible-item-count="4"
                    type="time"
                    title="开始时间"
                    :filter="timepickfilter"
                    :min-hour="startPickRange.minHour"
                    :max-hour="startPickRange.maxHour"
                    :min-minute="startPickRange.minMinute"
                    :max-minute="startPickRange.maxMinute"
                    :formatter="formatterTime"
                    @change="startTimeChange"
                  />
                </van-col>
                <van-col span="2" style="width: 1px;height: 100px;background: #ddd;box-shadow: inset 0px 0px 0px 0px #DDDDDD;" />
                <van-col span="11" class="filter-time-content-picker">
                  <van-datetime-picker
                    ref="endTimePick"
                    v-model="endTime"
                    :show-toolbar="false"
                    :visible-item-count="4"
                    type="time"
                    title="结束时间"
                    :filter="timepickfilter"
                    :min-hour="endPickRange.minHour"
                    :max-hour="endPickRange.maxHour"
                    :min-minute="endPickRange.minMinute"
                    :max-minute="endPickRange.maxMinute"
                    :formatter="formatterTime"
                    @change="endTimeChange"
                  />
                </van-col>
              </van-row>
            </div>
            <!-- 占位 -->
            <div style="height:44px" />
            <van-row class="filterbtn">
              <van-col span="12">
                <van-button type="default" block class="filterbtn-left" @click="handleTimePickCancel('timefilter')">重置</van-button>
              </van-col>
              <van-col span="12">
                <van-button type="default" block class="filterbtn-right" @click="handleTimePick('timefilter')">确认</van-button>
              </van-col>
            </van-row>
          </van-dropdown-item>
        </van-dropdown-menu>
        <van-dropdown-menu active-color="#027AFF" class="other-filter-dropdown">
          <van-dropdown-item ref="filter">
            <template #title>
              <div class="filter-title">
                <span>筛选  {{ filterSearchCount > 0 ? filterSearchCount : '' }}</span>
                <van-icon name="arrow-down" />
              </div>
            </template>
            <van-cell center title="只看常用" style="padding:14px 16px;font-weight:600">
              <template #right-icon>
                <van-switch v-model="tempCondition.commonUse" size="24" active-color="#0179FF" />
              </template>
            </van-cell>
            <van-collapse v-model="activeNames">
              <van-collapse-item title="选择规模" name="1">
                <template v-slot>
                  <CheckboxGroup v-model="tempCondition.capacityRange" size="medium" class="mycheckbox">
                    <CheckboxButton v-for="(capacity,index) in capacityOptions" :key="index" :label="capacity.value">{{ capacity.label }}</CheckboxButton>
                  </CheckboxGroup>
                </template>
              </van-collapse-item>
              <van-collapse-item title="选择设备" name="2">
                <template v-slot>
                  <CheckboxGroup v-model="tempCondition.queryEquipments" size="medium" class="mycheckbox">
                    <CheckboxButton v-for="(equipment,index) in equipmentOptions" :key="index" :label="equipment.id">{{ equipment.showValue }}</CheckboxButton>
                  </CheckboxGroup>
                </template>
              </van-collapse-item>
            </van-collapse>
            <van-row class="filterbtn">
              <van-col span="12">
                <van-button type="default" class="filterbtn-left" plain block @click="resetFilter">
                  重置
                </van-button>
              </van-col>
              <van-col span="12">
                <van-button type="default" class="filterbtn-right" plain block @click="onConfirm('filter')">
                  确认
                </van-button>
              </van-col>
            </van-row>
          </van-dropdown-item>
        </van-dropdown-menu>
      </div>
      <!-- 会议图例 -->
      <div class="room-example">
        <div class="room-example-item">
          <div class="cell cell-disable" />
          <span>不可用</span>
        </div>
        <div class="room-example-item">
          <div class="cell cell-active">
            <img src="../../assets/images/cross.png">
          </div>
          <span>占用</span>
        </div>
        <div class="room-example-item">
          <div class="cell" />
          <span>空闲</span>
        </div>
      </div>
      <!-- <div style="background:#333;height:100px">ddddddd</div> -->
    </div>
    <div class="room-list" :class="{'room-list-inline':isInline}">
      <!-- <div class="room-list-content"> -->
        <van-pull-refresh v-model="vanListParams.refreshing" class="list-content" @refresh="refresh">
          <van-list
            v-model="vanListParams.loading"
            :finished="vanListParams.finished"
            finished-text=""
            :error.sync="vanListParams.error"
            error-text="请求失败，点击重新加载"
            :offset="0"
            @load="queryMeetingRooms"
          >
            <MeetingRoomPreview
              v-for="(item,index) in roomlist"
              :key="index"
              :room-id="item.id"
              :title="item.name"
              :advance-bookable-days="item.advanceBookableDays"
              :is-common="item.commonUse"
              :is-problem="item.hasProblem"
              :head-img="item.imgUrl"
              :equipments="item.roomEquipments"
              :wisdom-screens="item.wisdomScreenList"
              :equipments-obj="equipmentObj"
              :times="item.unavailableTime"
              :is-inline="isInline"
              :selected="isChecked(item.id)"
              :date="queryCondition.condition.date"
              :capacity="item.capacity"
              @checkChange="handleCheckboxChange"
              @click="handleClick"
              @reserve="handleReserve"
            />
          </van-list>
        </van-pull-refresh>
        <div v-if="!vanListParams.loading && roomlist.length===0" class="no-room-data">
          <span>没有符合筛选条件的会议室</span>
          <div class="clear-btn" @click="clearFilter">清除筛选条件</div>
        </div>
        <div class="safe-area-inset" />
      <!-- </div> -->
    </div>
    <div v-if="isInline" class="foot-bottom-fix">
      <div class="foot">
        <van-button type="default" class="dialog-ft-left" plain block @click="cancelSelect">
          取消
        </van-button>
        <van-button type="default" class="dialog-ft-right" plain block @click="confirmSelect">
          确认
        </van-button>
      </div>
      <div class="safe-area-inset" />
    </div>
    <van-popup
      v-model="popupShow"
      :closeable="false"
      :overlay="false"
      position="right"
      :style="{ height: '100%', width: '100%' }"
      :class="transitionClass"
      @close="handleRoomDetailClose"
    >
      <MeetingRoomDetail
        v-if="popupShowDetail"
        :room-id="currentId"
        :show-type-prop="showType"
        :equipment-obj="equipmentObj"
        :selected-date="queryCondition.condition.date"
        @close="handleRoomDetailClose"
      />
      <MyReserved
        v-if="popupShowMyReserved"
        @close="handleRoomDetailClose"
      />
    </van-popup>
  </div>
</template>
<script>
import MeetingRoomPreview from './components/MeetingRoomPreview'
import MeetingRoomDetail from './components/MeetingRoomDetail'
import MyReserved from './components/MyReserved'
import DatetimePicker from '@/components/vueHashCalendar'
import { Input, CheckboxGroup, CheckboxButton } from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import { timeFormat } from '@/utils/format'
import { queryMeetingRooms, listEquipments, listRoomStorage, listRoomArea, getUserArea, getAreaCascader } from '@/api/meetingroom'
import FixIosSlide from '@/views/slidemixin/FixIosSlide'
import { debounce } from '@/utils'
export default {
  components: { MeetingRoomPreview, MeetingRoomDetail, DatetimePicker, Input, CheckboxGroup, CheckboxButton, MyReserved },
  mixins: [FixIosSlide],
  props: {
    isInline: {
      type: Boolean,
      default: false
    },
    startDate: {
      type: Date,
      default() {
        return new Date()
      }
    },
    endDate: {
      type: Date,
      default() {
        const dt = new Date()
        return new Date(dt.setMinutes(dt.getMinutes() + 30))
      }
    },
    tmpCheckedList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      queryCondition: {
        pageNo: 1,
        pageSize: 10,
        sortField: '',
        asc: 0,
        condition: {
          area: '',
          buildingId: null,
          storeyId: null,
          name: '',
          date: '',
          startTime: '08:00',
          endTime: '09:00',
          commonUse: false,
          capacityRange: [],
          queryEquipments: []
        }
      },
      queryResult: {
        totalElements: 0,
        totalPages: 0
        // pageNumber: 1,
        // pageSize: 10
      },
      roomlist: [],
      areas: [],
      areaCascaderValue: '',
      areaCascaderOptions: [],
      isShowCascaderHeader: false,
      areaCascaderSelectedOptions: [],
      startTime: '',
      endTime: '',
      startPickRange: { minHour: 0, maxHour: 23, minMinute: 0, maxMinute: 59 },
      endPickRange: { minHour: 0, maxHour: 23, minMinute: 0, maxMinute: 59 },
      capacityOptions: [
        {
          value: '0-12',
          label: '0-12'
        }, {
          value: '12-25',
          label: '12-25'
        }, {
          value: '25-100',
          label: '25-100'
        }, {
          value: '100-100000',
          label: '100+'
        }],
      equipmentOptions: [],
      vanListParams: {
        loading: false,
        finished: true,
        error: false,
        refreshing: false
      },
      isShowWeekView: true,
      checkedList: [],
      defaultDate: null,
      commonUsedThreshold: 5,
      popupShow: false,
      popupShowDetail: false,
      currentId: 0,
      showType: 'info',
      activeNames: ['1', '2'],
      timeFormat,
      hasTimeFilter: false,
      popupShowMyReserved: false,
      currentArea: '选择区域',
      tempCondition: {
        date: new Date(),
        area: '',
        commonUse: false,
        capacityRange: [],
        queryEquipments: []
      }

    }
  },
  computed: {
    equipmentObj() {
      const equipmentNameMap = {}
      for (let j = 0; j < this.equipmentOptions.length; j++) {
        equipmentNameMap[this.equipmentOptions[j].id] = this.equipmentOptions[j].showValue
      }

      return equipmentNameMap
    },
    filterDate() {
      if (this.queryCondition.condition.date === timeFormat(new Date(), 'yyyy/MM/dd')) {
        return `今天(${timeFormat(new Date(), 'MM月dd日')})`
      } else {
        return timeFormat(new Date(this.queryCondition.condition.date), 'MM月dd日')
      }
    },
    filtertime() {
      if (!this.queryCondition.condition.startTime && !this.queryCondition.condition.endTime) {
        return ''
      } else {
        return this.queryCondition.condition.startTime.replace('点', '').replace('分', '') + '-' + this.queryCondition.condition.endTime.replace('点', '').replace('分', '')
      }
    },
    // currentArea() {
    //   console.log(this.areaCascaderSelectedOptions.map((option) => option.text).join('/'))
    //   return this.queryCondition.condition.area ? this.areaCascaderSelectedOptions.map((option) => option.text).join('/') : null
    // },
    filterSearchCount() {
      return this.queryCondition.condition.capacityRange.length + this.queryCondition.condition.queryEquipments.length + (this.queryCondition.condition.commonUse ? 1 : 0)
    }
  },
  watch: {
    popupShow(val) {
      if (val) {
        if (this.popupShowDetail) {
          if (this.showType === 'info') {
            document.title = '会议室详情'
          } else if (this.showType === 'reserve') {
            document.title = '会议室预定'
          }
        } else if (this.popupShowMyReserved) {
          document.title = '我的预定'
        }
      } else {
        document.title = '会议室'
      }
    },
    'queryCondition.condition.name'() {
      this.debounceSearch('new')
    }
  },
  created() {
    console.log('created meeting')
    console.log(this.tmpCheckedList)
    this.checkedList = JSON.parse(JSON.stringify(this.tmpCheckedList))
    this.listEquipments()
    // this.listRoomCapacitys()
    this.listRoomArea()
    this.getAreaCascader()
    this.debounceSearch = debounce(this.queryMeetingRooms, 300)
  },
  async mounted() {
    try {
      // 获取用户地址
      const res = await getUserArea()
      if (res.data && res.data.id) {
        this.queryCondition.condition.area = parseInt(res.data.id)
        this.tempCondition.area = parseInt(res.data.id)
      } else {
        const areaoption = localStorage.getItem('areaoption')
        if (areaoption) {
          this.queryCondition.condition.area = parseInt(areaoption)
          this.tempCondition.area = parseInt(areaoption)
        }
      }
      const buildingId = localStorage.getItem('buildingId')
      if (buildingId) {
        this.queryCondition.condition.buildingId = parseInt(buildingId)
      }
      const storeyId = localStorage.getItem('storeyId')
      if (storeyId) {
        this.queryCondition.condition.storeyId = parseInt(storeyId)
      }
      const currentArea = localStorage.getItem('currentArea')
      if (currentArea) {
        this.currentArea = currentArea
      }
      const areaCascaderValue = localStorage.getItem('areaCascaderValue')
      if (areaCascaderValue) {
        this.areaCascaderValue = areaCascaderValue
      }
    } catch (e) {
      const areaoption = localStorage.getItem('areaoption')
      if (areaoption) {
        this.queryCondition.condition.area = parseInt(areaoption)
        this.tempCondition.area = parseInt(areaoption)
      }
    }

    if (this.startDate) {
      this.queryCondition.condition.startTime = timeFormat(this.startDate, 'hh:mm')
      this.queryCondition.condition.date = timeFormat(this.startDate, 'yyyy/MM/dd')
      this.tempCondition.date = this.startDate
    }
    if (this.endDate) {
      var curDate = new Date(this.startDate).setHours(23, 55, 0, 0)
      console.log(curDate)
      var endDate = new Date(this.endDate).getTime()
      console.log(endDate)
      if (endDate > curDate) {
        this.endDate = new Date(curDate)
      }
      this.queryCondition.condition.endTime = timeFormat(this.endDate, 'hh:mm')
      if (!this.queryCondition.condition.date) {
        this.queryCondition.condition.date = timeFormat(this.endDate, 'yyyy/MM/dd')
      }
    }
    this.startTime = this.queryCondition.condition.startTime
    this.endTime = this.queryCondition.condition.endTime
    if (!this.isInline) {
      this.queryCondition.condition.startTime = ''
      this.queryCondition.condition.endTime = ''
    }
    if (this.isInline) {
      history.pushState(null, null, document.URL)
      window.addEventListener('popstate', this.cancelSelect, false)
    }
    this.queryMeetingRooms('new')
  },
  destroyed() {
    if (this.isInline) {
      window.removeEventListener('popstate', this.cancelSelect, false)
    }
  },
  methods: {
    onConfirm(refname) {
      this.queryCondition.condition.commonUse = this.tempCondition.commonUse
      this.queryCondition.condition.queryEquipments = this.tempCondition.queryEquipments
      this.queryCondition.condition.capacityRange = this.tempCondition.capacityRange
      console.log('onConfirm')
      this.$refs[refname].toggle()
      this.queryMeetingRooms('new')
    },
    handleTimePickCancel(refname) {
      console.log('handleTimePickCancel')
      this.hasTimeFilter = false
      this.tempCondition.date = new Date()
      this.handleTimePick('timefilter')
      // this.$refs[refname].toggle()
      // this.queryMeetingRooms('new')
    },
    handleTimePick(refname) {
      console.log('handleTimePick')
      const startTimeTemp = !this.hasTimeFilter ? '' : this.$refs['startTimePick'].getPicker().getValues().join(':').replace('点', '').replace('分', '')
      const endTimeTemp = !this.hasTimeFilter ? '' : this.$refs['endTimePick'].getPicker().getValues().join(':').replace('点', '').replace('分', '')
      if (startTimeTemp > endTimeTemp) {
        this.$toast('时间区间错误')
        return
      }
      this.queryCondition.condition.startTime = startTimeTemp
      this.queryCondition.condition.endTime = endTimeTemp
      this.queryCondition.condition.date = timeFormat(this.tempCondition.date, 'yyyy/MM/dd')

      this.$refs[refname].toggle()

      this.queryMeetingRooms('new')
    },
    handleDateChange(date) {
      console.log('handleDateChange')
      console.log(date)
      // this.queryCondition.condition.date = date
      // this.queryMeetingRooms('new')
      this.tempCondition.date = new Date(date)
    },
    handleShowChange(val) {
    //   console.log(val)
      this.isShowWeekView = val
      // this.$refs['filter'].toggle(false)
      // this.$refs['timefilter'].toggle(false)
    },
    startTimeChange(obj) {
    //   this.endPickRange.minHour = obj.getValues()[0]
    },
    endTimeChange(obj) {
    //   this.endPickRange.minHour = obj.getValues()[0]
    },
    resetAreaSelect() {
      this.tempCondition.area = ''
      this.queryCondition.condition.area = ''
      this.queryCondition.condition.buildingId = null
      this.queryCondition.condition.storeyId = null
      this.areaCascaderValue = '0'
      this.currentArea = '选择区域'
      localStorage.setItem('areaoption', this.queryCondition.condition.area)
      localStorage.setItem('buildingId', this.queryCondition.condition.buildingId)
      localStorage.setItem('storeyId', this.queryCondition.condition.storeyId)
      localStorage.setItem('currentArea', this.currentArea)
      localStorage.setItem('areaCascaderValue', this.areaCascaderValue)
      this.queryMeetingRooms('new')
      this.$refs['areafilter'].toggle()
    },
    resetFilter() {
      this.tempCondition.capacityRange = []
      this.tempCondition.queryEquipments = []
      this.tempCondition.commonUse = false
      this.onConfirm('filter')
    },
    formatQueryCondition(val) {
      const querying = JSON.parse(JSON.stringify(val))
      querying.condition.date = new Date(querying.condition.date)
      if (querying.condition.startTime) {
        querying.condition.startTime = new Date(timeFormat(querying.condition.date, 'yyyy/MM/dd') + ' ' + querying.condition.startTime)
      }
      if (querying.condition.endTime) {
        querying.condition.endTime = new Date(timeFormat(querying.condition.date, 'yyyy/MM/dd') + ' ' + querying.condition.endTime)
      }
      // if (querying.condition.commonUse) {
      //   querying.condition.commonUse = this.commonUsedThreshold
      // } else {
      //   querying.condition.commonUse = null
      // }
      return querying
    },
    queryMeetingRooms(type) {
      console.log('=============queryMeetingRooms')
      console.log(type)
      // debugger
      if (type === 'new') {
        // 重新查询
        this.queryCondition.pageNo = 1
        this.queryResult.totalElements = 0
        this.queryResult.totalPages = 0
        this.vanListParams.finished = false
      } else {
        // 分页查询
        if (this.roomlist.length >= this.queryResult.totalElements) {
          return
        }
        this.vanListParams.loading = true
        if (this.queryResult.totalPages > this.queryCondition.pageNo) {
          this.queryCondition.pageNo += 1
        }
      }
      return this.pageQueryMeetingRooms()
    },
    pageQueryMeetingRooms() {
      this.vanListParams.loading = true
      const querying = this.formatQueryCondition(this.queryCondition)
      return queryMeetingRooms(querying).then(res => {
        if (this.queryCondition.pageNo === 1) {
          this.roomlist = res.data.content
        } else {
          this.roomlist = this.roomlist.concat(res.data.content)
        }
        this.queryResult.totalElements = res.data.totalElements
        this.queryResult.totalPages = res.data.totalPages
        this.changeVantListStatus()
        this.vanListParams.loading = false
      }).catch(error => {
        console.log(error)
        this.vanListParams.loading = false
      })
    },
    refresh() {
      setTimeout(() => {
        this.queryCondition.pageNo = 1
        this.queryMeetingRooms('new').then(() => {
          this.vanListParams.refreshing = false
          // this.$toast({
          //   message: '刷新成功',
          //   type: 'success',
          //   duration: 700
          // })
        })
      }, 100)
    },
    changeVantListStatus() {
      this.vanListParams.loading = false
      if (this.roomlist.length >= this.queryResult.totalElements) {
        this.vanListParams.finished = true
      } else {
        this.vanListParams.finished = false
      }
    },
    handleCheckboxChange(obj) {
      // 选择
      if (obj.checked) {
        this.checkedList.push(obj)
      } else {
        for (const item in this.checkedList) {
          if (this.checkedList[item].id === obj.id) {
            this.checkedList.splice(item, 1)
          }
        }
      }
    },
    handleClick(roomid) {
      console.log('push')
      if (!this.isInline) {
        // history.pushState(null, null, document.URL)
        // window.addEventListener('popstate', this.cancelSelect, false)
      }
      // 点击跳转
      this.currentId = roomid
      this.showType = 'info'
      this.popupShow = true
      this.popupShowDetail = true
    },
    handleRoomDetailClose(needRefreh = false) {
      // if (!this.isInline) {
      //   window.removeEventListener('popstate', this.cancelSelect, false)
      // }
      console.log('handleRoomDetailClose')
      this.currentId = null

      if (this.isIos) {
        if (this.ismoving) {
          console.log('this.ismoved')
          this.transitionClass['iso-no-transition'] = true
        } else {
          console.log('this.not-ismoved')
          this.transitionClass['iso-no-transition'] = false
        }
      }
      this.popupShow = false
      setTimeout(() => {
        this.popupShowDetail = false
        this.popupShowMyReserved = false
        if (needRefreh) {
          this.queryMeetingRooms('new')
        }
      }, 350)
    },
    handleReserve(roomid) {
      if (!this.isInline) {
        // history.pushState(null, null, document.URL)
        // window.addEventListener('popstate', this.cancelSelect, false)
      }
      // 预定
      console.log('handleReserve')
      this.currentId = roomid
      this.showType = 'reserve'
      this.popupShow = true
      this.popupShowDetail = true
    },
    cancelSelect() {
      console.log('cancelSelect')
      this.$emit('cancel')
    },
    confirmSelect() {
      console.log('confirmSelect')
      const sdate = Date.parse(this.queryCondition.condition.date + ' ' + this.queryCondition.condition.startTime)
      const edate = Date.parse(this.queryCondition.condition.date + ' ' + this.queryCondition.condition.endTime)

      this.$emit('confirm', { startDate: sdate ? new Date(sdate) : null, endDate: edate ? new Date(edate) : null, rooms: this.checkedList })
    },
    isChecked(id) {
      const ttt = function(cv) {
        return cv.id === this
      }
      const re = this.checkedList.find(ttt, id)
      return !!re
    },
    listEquipments() {
      listEquipments().then(res => {
        if (res.data && res.data.length > 0) {
          this.equipmentOptions = res.data
          // 手动添加智慧屏
          // this.equipmentOptions.unshift({ id: -1, showValue: '云屏' })
        }
      })
    },
    listRoomCapacitys() {
      listRoomStorage().then(res => {
        if (res.data && res.data.length > 0) {
          // this.capacityOptions = res.data
          res.data.sort((a, b) => {
            return a.value - b.value
          })
          this.capacityOptions = res.data
        }
      })
    },
    listRoomArea() {
      listRoomArea().then(res => {
        if (res.data && res.data.length > 0) {
          this.areas = res.data
          // this.areas.unshift({ id: '', showValue: '不限区域' })
        }
      })
    },
    onCascaderChange({ selectedOptions }) {
      this.areaCascaderSelectedOptions = selectedOptions
      // console.log(selectedOptions.map((option) => option.value).join('/'))
    },
    getAreaCascader() {
      getAreaCascader().then(res => {
        this.areaCascaderOptions = res.data
        this.addAreaCascaderHeader(this.areaCascaderOptions)
        this.AreaCascader(this.areaCascaderOptions)
      })
    },
    AreaCascader(items) {
      items.forEach(element => {
        if (element.children) {
          this.AreaCascader(element.children)
        }

        element.text = element.label
        delete element.label
      })
    },
    addAreaCascaderHeader(items) {
      let selBuilding = false
      let selStorey = false
      items.forEach(element => {
        if (element.children) {
          this.addAreaCascaderHeader(element.children)
        }
        if (element.value.indexOf('building_') > -1) {
          selBuilding = true
        }
        if (element.value.indexOf('storey_') > -1) {
          selStorey = true
        }
      })
      if (selBuilding) {
        items.unshift({ value: 'building_0', label: '全部楼宇' })
      }
      if (selStorey) {
        items.unshift({ value: 'storey_0', label: '全部楼层' })
      }
    },
    timepickfilter(type, options) {
      if (type === 'minute') {
        return options.filter((option) => option % 5 === 0)
      }
      return options
    },
    areaChange() {
      this.currentArea = ''
      this.areaCascaderSelectedOptions.forEach(e => {
        if (e.text.indexOf('全部') === -1) {
          this.currentArea += this.currentArea === '' ? e.text : ('/' + e.text)
        }
      })
      switch (this.areaCascaderSelectedOptions.length) {
        case 0:
          this.tempCondition.area = ''
          this.queryCondition.condition.buildingId = null
          this.queryCondition.condition.storeyId = null
          break
        case 1:
          if (this.areaCascaderSelectedOptions[0].value === 0) {
            this.tempCondition.area = ''
          } else {
            this.tempCondition.area = parseInt(this.areaCascaderSelectedOptions[0].value.substring(5))
          }
          this.queryCondition.condition.buildingId = null
          this.queryCondition.condition.storeyId = null
          break
        case 2:
          this.tempCondition.area = parseInt(this.areaCascaderSelectedOptions[0].value.substring(5))
          this.queryCondition.condition.buildingId = this.areaCascaderSelectedOptions[1].value === 'building_0' ? null : parseInt(this.areaCascaderSelectedOptions[1].value.substring(9))
          this.queryCondition.condition.storeyId = null
          break
        case 3:
          this.tempCondition.area = parseInt(this.areaCascaderSelectedOptions[0].value.substring(5))
          this.queryCondition.condition.buildingId = parseInt(this.areaCascaderSelectedOptions[1].value.substring(9))
          this.queryCondition.condition.storeyId = this.areaCascaderSelectedOptions[2].value === 'storey_0' ? null : parseInt(this.areaCascaderSelectedOptions[2].value.substring(7))
          break
      }

      this.queryCondition.condition.area = this.tempCondition.area
      localStorage.setItem('areaoption', this.queryCondition.condition.area)
      localStorage.setItem('buildingId', this.queryCondition.condition.buildingId)
      localStorage.setItem('storeyId', this.queryCondition.condition.storeyId)
      localStorage.setItem('currentArea', this.currentArea)
      localStorage.setItem('areaCascaderValue', this.areaCascaderValue)
      this.queryMeetingRooms('new')
      this.$refs['areafilter'].toggle()
    },
    formatterTime(type, val) {
      console.log('formatterTime...', type, val)
      if (type === 'hour') {
        return `${val}点`
      } else if (type === 'minute') {
        return `${val}分`
      }
      return val
    },
    handlerShowMy() {
      this.popupShow = true
      this.popupShowMyReserved = true
    },
    clearFilter() {
      this.queryCondition.condition = {
        area: this.queryCondition.condition.area,
        name: '',
        date: timeFormat(new Date(), 'yyyy/MM/dd'),
        startTime: '',
        endTime: '',
        commonUse: false,
        capacityRange: [],
        queryEquipments: []
      }
      this.tempCondition = {
        date: new Date(),
        area: this.queryCondition.condition.area,
        commonUse: false,
        capacityRange: [],
        queryEquipments: []
      }
      this.pageQueryMeetingRooms()
    }
  }

}
</script>
<style scoped>
.room-list-wrapper {
  background-color: #F2F3F5;
  height: unset;
  min-height: 100%;
}
.area-icon{
  width: 15px;
}
.room-selection{
  position: fixed;
  width: 100%;
  z-index: 999;
  top:0;
  /* position: absolute;
  width: 100%; */
  padding: 12px 15px 0 15px;
  background-color: #fff;
}
.room-selection-head{
    display:flex;
    align-items: center;
}
.room-selection-reserve-btn{
  margin-left:21px;
  display:flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  font-size:10px;
}
.room-selection-reserve-btn img{
  width:16px;
  height:16px;
}
.room-selection-search{
    display: inline-block;
    height:30px;
    /* margin-left: 15px; */
    background: #F5F5F5;
    border-radius: 15px;
    flex-grow:1;
}
.room-selection-search .el-input{
    background: #F5F5F5;
    border-radius: 15px;
    padding:0px;
    height: 30px;
    line-height: 30px;
}
.room-selection-search .el-input >>> .el-input__inner{
    background: inherit;
    border-width: 0px;
    height: inherit;
    line-height: inherit;
    padding:0 10px 0px 35px;
    border-radius:15px;
}
.room-selection-search .el-input >>> .el-input__icon{
    line-height: inherit;
}

.van-dropdown-menu >>> .van-dropdown-menu__bar{
    box-shadow:none;
    height: 44px;
}
.room-selection-foot{
  display:flex;
  align-items: center;
  height:48px;
  width:100%;
  background-color: #fff;
}
.room-selection-foot .van-dropdown-menu.date-time-filter-dropdown{
  flex-grow:1;
}

.room-selection-foot .van-dropdown-menu >>> .van-dropdown-menu__bar .van-dropdown-menu__item:first-child{
    -webkit-box-flex: 3;
    -webkit-flex: 3;
    flex: 3;
}

.room-selection-foot .van-dropdown-menu >>> .van-dropdown-menu__title{
    display: block;
    width: 100%;
    line-height: 30px;
    /* padding-left:15px; */
    padding:0;
    /* display: flex;
    align-items: center; */
}
.room-selection-foot .van-dropdown-menu >>> .van-dropdown-menu__title::after{
  display: none;
}
.room-selection-foot .van-dropdown-menu >>> .van-dropdown-menu__title.van-dropdown-menu__title--active::after{
  display: none;
}
.room-selection-foot .van-dropdown-menu >>> .van-dropdown-menu__title .filter-title.active,
.room-selection-foot .van-dropdown-menu >>> .van-dropdown-menu__title .filter-title.active .van-icon-arrow-down{
  color:#027AFF;
}
.room-selection-foot .van-dropdown-menu >>> .van-dropdown-menu__title .filter-title{
  font-size: 14px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #333333;
  line-height: 20px;
  text-align:center;
  display: flex;
  align-items: center;
  justify-content: center;
}
.room-selection-foot .van-dropdown-menu >>> .van-dropdown-menu__title .van-icon-arrow-down{
    color:#979797;
    transition: all .3s;
    width:30px;
}

.room-selection-foot .van-dropdown-menu >>> .van-dropdown-menu__title--active .van-icon-arrow-down{
  transform: rotate(-180deg);
}

.mycheckbox .el-checkbox-button,
.mycheckbox .el-radio-button{
    margin-top: 5px;
    margin-bottom: 5px;
    width:32%;
}
.mycheckbox .el-checkbox-button:not(:last-child),
.mycheckbox .el-radio-button:not(:last-child){
    margin-right: 1%;
}
.mycheckbox .el-checkbox-button >>> .el-checkbox-button__inner,
.mycheckbox .el-radio-button >>> .el-radio-button__inner{
    /* border-left:1px solid #DCDFE6;
    border-radius: 4px; */
    /* width: 76px; */
    /* height: 28px; */
    background: #F5F5F5;
    border-radius: 4px;
    font-size: 12px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    padding:10px 0;
    box-shadow: none;
    border:none;
    text-overflow: ellipsis;
    overflow: hidden;
    width:100%;
}
.el-checkbox-button.is-checked >>> .el-checkbox-button__inner,
.el-radio-button.is-active >>> .el-radio-button__inner{
    /* box-shadow: none;
    -webkit-box-shadow:none;
    border-left-color: #409EFF; */
    background: #E6F0FE;
    color: #027AFF;
    border:none;
    box-shadow: none;
}
.el-checkbox-button.is-focus >>> .el-checkbox-button__inner,
.el-radio-button.is-focus >>> .el-radio-button__inner{
    /* border-left-color: #409EFF; */
     /* border:none;
    box-shadow: none; */
}
.el-checkbox-button >>> .el-checkbox-button__inner,
.el-radio-button >>> .el-radio-button__inner{
    padding:5px 10px;
}
.el-radio-button:focus:not(.is-focus):not(:active):not(.is-disabled) {
    -webkit-box-shadow: none !important;
    box-shadow: none !important;
}
.room-list{
    /* padding-top:10px; */
    /* height: calc(100% - 90px - 30px); */
    background-color: #F2F3F5;
    /* overflow: hidden; */
    /* overflow-y:scroll; */
    /* height: calc(100% - 90px - 30px); */
    /* overflow: hidden;
    overflow-y:scroll; */
    padding-top: 120px;
}
.room-list.room-list-inline{
  /* height: calc(100% - 90px - 30px - 50px); */
  height: 100%;
  padding-bottom: 50px;
}
.room-list .room-list-content{
  height: 100%;
  /* padding:0px 10px; */
  /* background-color:white; */
  overflow: auto;
}
.list-content{
  /* min-height:100%; */
}
.room-list .mtrp-container::after{
    content:"";
    display:block;
    width: 100%;
    height:1px;
    background:#EEEEEE;
    transform:scaleY(1);
    float:left;
    margin-top:12px;
    opacity: 0.7;
}
.dialog-ft{
  bottom: 10px;
  position: absolute;
  width: 100%;
}
.filter-time{
  /* padding-left: 11px; */
}
.filterbtn-left,.dialog-ft-left{
   background-color: #E7F1FF;
    color: #0179FF;
    margin: 0 auto;
    width: 80%;
    height: 40px;
    border-radius: 20px;
}
.filterbtn-right,.dialog-ft-right{
   background-color: #1677FF;
    color:white;
    margin: 0 auto;
    width: 80%;
    height: 40px;
    border-radius: 20px;
}
.dialog-ft-row{
  padding:5px 0;
}
.foot-bottom-fix{
  position:fixed;
  left:0;
  right:0;
  bottom:0;
  border-top: 1px solid #eff0ef;
  background-color:#fff;
  z-index: 999;
  /* position:absolute; */
}
</style>
<style scoped lang="scss">
.van-dropdown-menu{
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
}
.filter-time-title{
  margin:0 16px;
  margin-top:14px;
  .van-col--11{
    text-align: center;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 20px;
    padding:12px 0;
  }
  border-bottom:1px solid #E7E7E7;
}
.filter-time-content{
  width:100%;
  display:flex;
  justify-content: space-between;
  align-items: center;
  .filter-time-content-picker{
    flex-grow: 1;
  }
}
.van-dropdown-menu{
  ::v-deep.van-dropdown-item{
    border:1px solid #F0F0F0;
  }
  ::v-deep.van-dropdown-item__content{
    border-bottom-left-radius: 8px;
    border-bottom-right-radius: 8px;
  }
}

.date-time-filter-dropdown{
  ::v-deep.van-dropdown-item__content{
    overflow: hidden;
    height:200px;
    // border-top: 1px solid #eee;
  }
  &.show-time-filter{
    ::v-deep.van-dropdown-item__content{
      height:420px;
    }
  }
  &.show-calendar{
    ::v-deep.van-dropdown-item__content{
      height:400px;
    }
  }
  &.show-time-filter.show-calendar{
    ::v-deep.van-dropdown-item__content{
      height:80%;
    }
  }
}
.date-time-filter-content{
  overflow-y: auto;
  height:calc(100% - 44px);
  .date-time-info{
    padding:13px 20px 17px 20px;
    display:flex;
    justify-content: space-between;
    &:after{
      display:none;
    }
    .date-time-show{
      font-size: 14px;
      font-family: PingFangSC-Semibold, PingFang SC;
      font-weight: 600;
      color: #333333;
      line-height: 20px;
    }
    .date-time-switch{
      display:flex;
      align-items: center;
      span{
        color:#999;
        font-size: 12px;
        padding:0 10px;
      }
    }
  }
}
.date-time-filter-dropdown{
  .filterbtn{
    position:absolute;
    bottom:0px;
    z-index:500;
  }
}
.area-filter-dropdown{
  // width:90px;
  .area-span{
    // flex-grow:1;
    max-width:60px;
    text-overflow: ellipsis;
    overflow: hidden;
  }
  .el-radio-group{
    padding: 12px 16px;
  }
}
.other-filter-dropdown{
  width:65px;
  .van-collapse:after{
    display:none;
  }
  .van-cell::after{
    border-bottom: 1px solid #E1E1E1;
  }
  ::v-deep.van-collapse-item {
    .van-cell__title{
      font-size: 14px;
      font-family: PingFangSC-Semibold, PingFang SC;
      font-weight: 600;
      color: #333333;
      line-height: 20px;
    }
    .van-collapse-item__title{
      padding:0 16px 0 16px;
    }
    .van-cell::after{
      display:none;
    }
    &.van-collapse-item--border::after{
      display:none;
    }
    &:first-child{
      .van-collapse-item__title{
        padding-top:16px;
      }
    }
    .van-cell__right-icon {
        color: #DDDCDC;
    }
  }
}
.filterbtn{
  margin-top:4px;
  border-top:1px solid #F8F8F8;
  width:100%;
  background-color: #fff;
  height:44px;
  .van-col:first-child{
    border-right:1px solid #F8F8F8;
  }
  .van-button{
    width:100%;
    height:44px;
    border:none;
    border-radius: 0;
    background-color:#fff;
    font-size: 16px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #027AFF;
    line-height: 22px;
    &.filterbtn-left{
      color:#666;
      border-bottom-left-radius: 8px;
    }
    &.filterbtn-right{
      color:#027AFF;
      border-bottom-right-radius: 8px;
    }
  }
}
.room-list-content{
  position:relative;
}
.no-room-data{
  text-align:center;
  color:#666;
  font-size:14px;
  padding-top: 100px;
  // position:absolute;
  // top:50%;
  // left:50%;
  // transform: translateX(-50%) translateY(-50%);
  .clear-btn{
    margin:auto;
    width:120px;
    height:30px;
    line-height: 30px;
    border:1px solid #D4D3D3;
    border-radius: 20px;
    text-align: center;
    margin-top:10px;
  }
}
.room-example{
  width:100%;
  height:30px;
  display:flex;
  background-color:#fff;
  .room-example-item{
    display:flex;
    align-items: center;
    margin-right:20px;
    span{
      font-size:12px;
      margin-left:5px;
    }
  }
  .cell{
    border-radius:2px;
    background: rgba(255,255,255,0.1);
    border: 1px solid #DDDDDD;
    height: 14px;
    width: 14px;
  }
  .cell-active{
    background: #7AB2FF;
    border:none;
    display:flex;
    align-items: center;
    justify-content: center;
    img{
      width:14px
    }
  }
  .cell-disable{
    background: #DDDDDD;
  }
}
</style>
