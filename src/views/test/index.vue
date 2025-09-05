<template>
  <div>
    <!-- <TimeLineX
      v-for="i in 7"
      :key="i"
      :flag="'00'+i"
      :metting-room-list="mettingRoomList"
      title="时间轴"
      height="500px"
      width="400px"
    />
    <TimeLine
      :flag="'00'+i"
      :metting-room-list="mettingRoomList"
      title="时间轴"
      height="500px"
      width="400px"
    />
    <vueHashCalendar
      :visible="true"
      :is-show-arrow="true"
      :is-show-action="false"
      :scroll-change-date="false"
    /> -->
  </div>

</template>

<script>
import vueHashCalendar from '@/components/vueHashCalendar/src/DatetimePicker'
import TimeLine from '@/components/TimeLine'
import TimeLineX from '@/components/TimeLine-X'
export default {
  components: { vueHashCalendar, TimeLine, TimeLineX },
  data() {
    return {
      value: new Date(),
      mettingRoomList: [
        {
          title: '撒旦发射点发',
          name: '撒地方',
          phone: '111111111111',
          style: 'border-left:4px solid yellow;height:79px;top:1px',
          class: '',
          status: '正在进行中',
          innerClass: ''
        }, {
          title: '撒旦发射点发',
          name: '撒地方',
          phone: '111111111111',
          style: 'border-left:4px solid red;height:79px;top:81px',
          class: '',
          status: '已结束',
          innerClass: ''
        }, {
          title: '撒旦发射点发',
          name: '撒地方',
          phone: '111111111111',
          style: 'border-left:4px solid red;height:239px;top:401px',
          class: '',
          status: '15分钟后',
          innerClass: ''
        }
      ]
    }
  },
  mounted() {
  },
  methods: {
  }
}
</script>

<style>

</style>
