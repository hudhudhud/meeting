<template>
  <section class="calendar-wrapper full-height">
    <div class="header" :class="{'list-mode': mode===0}">
      <div v-if="noticeVisible" class="flex-between-align-center warning-info">
        <van-notice-bar scrollable text=" 注意：为确保日程同步，建议您对本平台上创建的会议进行修改或取消时，仍在本平台上操作。 " :speed="30" :delay="1" />
        <!-- <van-icon name="cross" @click="noticeVisible=false" /> -->
      </div>
      <div class="flex-between-align-center full-width" style="padding: 0 10px">
        <div class="flex-align-center">
          <div v-if="mode===0" class="time-show">
            <span>{{ moment(currentDate).format('YYYY年MM月DD日') }}</span>
          </div>
          <van-dropdown-menu v-else class="time-select">
            <van-dropdown-item ref="item" title="">
              <template #title>
                <div class="time-show">
                  <span>{{ moment(currentDate).format(mode === 3 ? 'YYYY年MM月': 'YYYY年MM月DD日') }}</span>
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
                :is-show-week-view="false"
                :scroll-change-date="false"
                @change="handleDateChange"
              />
            </van-dropdown-item>
          </van-dropdown-menu>
          <span v-if="!isToday" class="back-to-today" @click="goToday">
            <van-icon name="revoke" class="title-icon-style" />
            回到今天
          </span>
        </div>
        <div class="switch-btn" @click="popVisible=true"><img src="../../../assets/images/calendar.png"></div>
      </div>
    </div>
    <div class="calendar-body full-height">
      <List v-if="mode === 0" :date="currentDate" @goDetail="goDetail" />
      <Day v-if="mode === 1" :date="currentDate" @goDetail="goDetail" @createMeeting="v => $emit('createMeeting', v)" />
      <ThreeDays v-if="mode === 2" :date="currentDate" @goDetail="goDetail" @createMeeting="v => $emit('createMeeting', v)" />
      <Month v-if="mode === 3" :date="currentDate" @goDetail="goDetail" @createMeeting="v => $emit('createMeeting', v)" />
      <!-- <div class="safe-area-inset" /> -->
    </div>
    <van-popup v-model="popVisible" position="right" :style="{ width: '80%', height: '100%' }" class="switch-pop">
      <div class="views flex-align-center">
        <div v-for="(item, i) of modeList" :key="i" class="flex-columns-center view-item" :class="{active: mode===item.value}" @click="handleModeClick(item.value)">
          <img v-if="mode===item.value" :src="item.activeIcon">
          <img v-else :src="item.icon">
          <span>{{ item.label }}</span>
        </div>
      </div>
      <div v-if="mode!==0" class="subscribe">
        <van-button icon="plus" @click="popVisibleScribe=true">订阅日历</van-button>
        <div class="subscribe-list">
          <div>
            <p class="title">我的日历</p>
            <div class="subscribe-list-item">
              <van-checkbox v-model="selfChecked" checked-color="#027AFF" shape="square">{{ $store.getters.name }}</van-checkbox>
            </div>
          </div>
          <div v-if="subscribedList.length">
            <p class="title">订阅日历</p>
            <div v-for="(user, i) of subscribedList" :key="i" class="flex-between-align-center subscribe-list-item">
              <van-checkbox
                v-model="user.checked"
                :name="user.id"
                shape="square"
                :checked-color="colors[user.colorIndex].borderColor"
              >
                <div v-if="!user.isRoom">{{ user.name }}</div>
                <div v-else class="room-info">
                  <span>{{ user.name }}</span>
                  <span class="room-info_area">{{ user.areaName }}</span>
                </div>
              </van-checkbox>
              <van-icon name="ellipsis" @click="currentScribe = user; actionSheetVisible=true" />
            </div>
          </div>
        </div>
      </div>
      <van-loading v-if="scribeLoading" style="margin: auto; text-align:center" />
    </van-popup>
    <van-action-sheet v-model="actionSheetVisible" :actions="actions" close-on-click-action cancel-text="取消" @select="handleActionSelect" />
    <van-popup
      v-model="popVisibleScribe"
      :overlay="false"
      position="right"
      :style="{ height: '100%',width:'100%' }"
      @close="closeScribePop()"
    >
      <Organization
        ref="participants"
        :is-host="true"
        placeholder="搜索联系人、会议室"
        :plain-choose="true"
        :is-scribe="true"
        @change="scribeSelectChange"
        @back="closeScribePop"
      />
    </van-popup>
  </section>
</template>
<script>
import moment from 'moment'
import Day from './components/Day.vue'
import ThreeDays from './components/ThreeDays.vue'
import Month from './components/Month.vue'
import List from '../index.vue'
import { getSubscription, addSubscription, removeSubscription } from '@/api/meeting'
import colors from '@/utils/colors'
import DatetimePicker from '@/components/vueHashCalendar'
import Organization from '@/components/Organization'
export default {
  components: {
    Day,
    ThreeDays,
    Month,
    List,
    DatetimePicker,
    Organization
  },
  provide() {
    return {
      provideData: this.provideData
    }
  },
  data() {
    return {
      moment,
      colors,
      mode: 1, // 默认日模式
      scribeLoading: false,
      currentDate: new Date(),
      popVisible: false,
      actionSheetVisible: false,
      actions: [{ name: '取消订阅', key: 'cancelSubscribe' }],
      selfChecked: true,
      modeList: [
        {
          label: '日程',
          value: 0,
          icon: require('../../../assets/images/list.png'),
          activeIcon: require('../../../assets/images/list-active.png')
        }, {
          label: '日',
          value: 1,
          icon: require('../../../assets/images/day.png'),
          activeIcon: require('../../../assets/images/day-active.png')
        }, {
          label: '三日',
          value: 2,
          icon: require('../../../assets/images/3days.png'),
          activeIcon: require('../../../assets/images/3days-active.png')
        }, {
          label: '月',
          value: 3,
          icon: require('../../../assets/images/month.png'),
          activeIcon: require('../../../assets/images/month-active.png')
        }],
      subscribedList: [],
      provideData: { subscribed: [], setCurrentDate: this.setCurrentDate, userIds: [], roomIds: [] },
      popVisibleScribe: false,
      currentScribe: null,
      noticeVisible: true
    }
  },
  computed: {
    isToday() {
      return moment(this.currentDate).format('YYYY/MM/DD') === moment(new Date()).format('YYYY/MM/DD')
    },
    subscribeCheckedList() {
      return this.subscribedList.filter(it => it.checked)
    },
    userIds() {
      // eslint-disable-next-line prefer-const
      let res = []
      if (this.selfChecked) {
        res.push(this.$store.getters.id)
      }
      const subIds = this.subscribeCheckedList.filter(it => !it.isRoom).map(it => it.id)
      res.push(...subIds)
      return Array.from(new Set(res))
    },
    roomIds() {
      const subIds = this.subscribeCheckedList.filter(it => it.isRoom).map(it => it.id)
      return Array.from(new Set(subIds))
    }
  },
  watch: {
    // 提供给子组件用来重新查会议
    userIds: {
      handler(val) {
        this.provideData.userIds = val
      },
      deep: true
    },
    // 提供给子组件用来重新查会议
    roomIds: {
      handler(val) {
        this.provideData.roomIds = val
      },
      deep: true
    },
    // 提供给子组件用来颜色区分
    subscribedList: {
      handler(val) {
        this.provideData.subscribed = val
      },
      deep: true
    }
  },
  created() {
    // 获取最后一次切换的模式
    const storeMode = localStorage.getItem('meeting-mode')
    if (storeMode) {
      if (this.modeList.find(it => it.value === parseInt(storeMode))) {
        this.mode = parseInt(storeMode)
      }
    }
  },
  mounted() {
    this.getSubscriptionList()
  },
  methods: {
    // 切换模式
    handleModeClick(mode) {
      this.mode = mode
      this.popVisible = false
      this.currentDate = new Date()
      localStorage.setItem('meeting-mode', mode)
    },
    // 返回今天
    goToday() {
      this.currentDate = new Date()
    },
    // 日期切换
    handleDateChange(val) {
      this.currentDate = new Date(val)
    },
    // 提供给子组件重置当前时间的方法，用来重查会议数据
    setCurrentDate(date) {
      this.currentDate = date
    },
    // 打开详情页
    goDetail(id) {
      this.$emit('openMeetingDetail', id)
    },
    // 创建或修改会议之后刷新页面
    refresh() {
      console.log('calendar refresh...')
      this.currentDate = new Date(this.currentDate)
    },
    /* 订阅操作  start*/
    // 获取订阅列表
    getSubscriptionList() {
      getSubscription().then(res => {
        if (!res.data) {
          return
        }
        this.subscribedList = res.data.map((item, i) => {
          const colorIndex = (i % (this.colors.length - 2)) + 1
          return { id: item.beConcernedId, subscripterId: item.subscriptionId, name: item.name,
            isRoom: item.type === 1, colorIndex: colorIndex, checked: true, advanceBookableDays: item.advanceBookableDays,
            domainAccount: item.domainAccount, areaName: item.areaName }
        })
      })
    },
    // 新增订阅
    addSubscription(val) {
      if (this.subscribedList.findIndex(s => s.id === val.id && s.isRoom === val.isRoom) > -1 || val.id === this.$store.getters.id) {
        return
      }
      this.scribeLoading = true
      addSubscription({
        type: val.isRoom ? 1 : 0,
        beConcernedId: val.id
      }).then(res => {
        this.subscribedList.unshift({ id: val.id, subscripterId: res.data.subscription.id, name: val.name, advanceBookableDays: val.advanceBookableDays, isRoom: val.isRoom, colorIndex: 0, checked: true, areaName: val.areaName })
        this.subscribedList.forEach((x, i) => {
          const colorIndex = (i % (this.colors.length - 2)) + 1
          x.colorIndex = colorIndex
        })
      }).finally(() => {
        this.scribeLoading = false
      })
    },
    // 移除订阅
    removeSubscription() {
      const val = this.currentScribe
      const findIndex = this.subscribedList.findIndex(s => s.id === val.id && s.isRoom === val.isRoom)
      if (findIndex !== -1) {
        this.scribeLoading = true
        removeSubscription(val.subscripterId).then(res => {
          this.subscribedList.splice(findIndex, 1)
        }).finally(() => {
          this.scribeLoading = false
        })
      }
    },
    // 操作订阅
    handleActionSelect(item) {
      if (item.key === 'cancelSubscribe') {
        this.removeSubscription()
      }
    },
    // 关闭订阅人选择框
    closeScribePop() {
      this.popVisibleScribe = false
    },
    // 订阅数据选择
    scribeSelectChange(res) {
      console.log('scribeSelectChange...', res)
      this.addSubscription(res)
      this.closeScribePop()
    }
    /* 订阅操作  end*/
  }
}
</script>
<style lang="scss" scoped>
@import '@/styles/variables.scss';
.time-show {
  font-size: 17px;
  font-family: PingFangSC-Medium, PingFang SC;
  font-weight: 500;
  color: #333;
  line-height: 24px;
}
.time-select{
  margin:0;
  .time-show{
    display:flex;
    align-items: center;;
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
}
.van-dropdown-menu {
 ::v-deep.van-dropdown-menu__title {
    padding: 0;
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
  height: 100%;
 }
}
.header {
  border-bottom: 1px solid #EDEDED;
  height: $calendar-header-height;
  position:fixed;
  top: 0;
  left: 0;
  width: 100%;
  box-sizing: border-box;
  background-color: #fff;
  z-index: 10;
  // padding: 0 10px;
  &.list-mode {
    background-color: #f2f3f5;
    ::v-deep.van-dropdown-menu__bar {
      background-color: #f2f3f5;
    }
  }
}
.switch-btn {
  padding-left: 8px;
  img {
    width: 20px;
  }
}
.calendar-body {
  box-sizing: border-box;
}
.back-to-today {
  width: 77px;
  background: #ebf5ff;
  border-radius: 3px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #1677ff;
  display: inline-block;
  vertical-align: top;
  text-align: center;
  padding-right: 5px;
  margin-left: 8px;
  height: 26px;
  line-height: 26px;
  font-size: 12px;
}
.switch-pop {
  box-sizing: border-box;
  .views {
    padding: 10px;
    font-size: 12px;
    justify-content: space-around;
    .view-item {
      width: 25%;
      padding: 5px 0;
      border-radius: 5px;
      &.active {
        background-color: #EFF4FF;
        color: #7A9FFA;
      }
      img {
        width: 25px;
        margin-bottom: 8px;
      }
    }
  }
  .subscribe {
    border-top: 1px solid #EDEDED;
    padding-left: 10px;
    font-size: 12px;
    .van-button {
      border: none;
      background: #FFF;
      padding: 0;
      width: 100%;
      ::v-deep {
        .van-button__content {
          justify-content: flex-start;
        }
      }
    }
    .subscribe-list {
      border-top: 1px solid #EDEDED;
      .title {
        font-size: 15px;
        color: #303030;
        margin: 20px 0 0 0;
      }
    }
    .subscribe-list-item {
      padding: 0px 5px;
      margin-top: 20px;
      .van-icon-ellipsis {
        color: #C9C9C9;
        font-size: 25px;
        padding-left: 20px;
      }
    }
  }
  .van-checkbox {
    ::v-deep.van-checkbox__icon {
      height: unset;
      line-height: unset;
    }
    ::v-deep.van-checkbox__icon .van-icon{
      // width: 15px;
      // height: 15px;
      // line-height: 13px;
      font-size: 13px;
      border-radius: 1px;
    }
    ::v-deep.van-checkbox__label {
      font-size: 14px;
      color:#4C4C4C;
    }
    .room-info {
      display: flex;
      flex-direction: column;
      .room-info_area {
        color: #999;
        font-size: 12px;
      }
    }
  }
}
.warning-info {
  width: 100%;
  white-space: nowrap;
  height: 30px;
  padding: 0 5px;
  ::v-deep.van-notice-bar {
    width: 100%;
    height: 100%;
    padding: 0;
    background-color:unset;
    font-size: 14px;
    color: red;
  }
  .van-icon-cross {
    color: #999;
  }
}
</style>
