<template>
  <div class="time-box">
    <div ref="timecells" class="time-cells">
      <div v-for="(item,index) in showArr" :key="index" class="cells-item">
        <div class="time">{{ item.time }}</div>
        <div class="cell" :class="{'cell-active':item.used,'cell-disable':item.disabled}">
          <img v-if="item.used&&!item.disabled" src="../../../assets/images/cross.png">
        </div>
      </div>
    </div>
  </div>
</template>
<script>

export default {
  name: 'TimeCell',
  props: {
    // 被占用的时间 数组
    times: {
      type: Array,
      default: function(params) {
        return []
      }
    },
    // 日期
    date: {
      type: String,
      required: true
    }
  },
  watch: {
    times: {
      handler() {
        this.genTimeCell()
      },
      immediate: true
    },
    date: {
      handler() {
        this.genTimeCell()
      },
      immediate: true
    }
  },
  data() {
    return {
      showArr: [],
      stepLength: 0.5, // 小时为单位,必须能整除 1
      // times2: [['2021-03-08 10:00:00', '2021-03-08 10:30:00']],
      startTimeStamp: 8
    }
  },
  created() {
    // for (let i = 0; i < 24; i = i + this.stepLength) {
    //     showArr.push
    // }
    // this.genTimeCell()
  },
  mounted() {
    this.initLeftLocation()
  },
  methods: {
    genTimeCell() {
      this.showArr = []
      const baseDate = new Date(this.date.replace(/-/g, '/'))
      baseDate.setHours(0)
      baseDate.setMinutes(0)
      baseDate.setSeconds(0)
      baseDate.setMilliseconds(0)
      const differHour = (Date.now() - baseDate.getTime()) / 1000 / 60 / 60
      for (let i = 0; i < 24; i = i + this.stepLength) {
        const showItem = {
          time: '',
          used: false,
          disabled: false
        }
        if (i % 1 === 0) {
          showItem.time = i
        }
        if (differHour > 0) { // 过去
          if (differHour >= 24 ||
          i < (new Date()).getHours()) {
            showItem.disabled = true
          }
        }
        this.showArr.push(showItem)
      }
      this.usedTimeArray()
    },
    usedTimeArray() {
      const baseDate = new Date(this.date.replace(/-/g, '/'))
      baseDate.setHours(0)
      baseDate.setMinutes(0)
      baseDate.setSeconds(0)
      baseDate.setMilliseconds(0)
      const oneDayMilliseconds = 24 * 60 * 60 * 1000

      for (let j = 0; j < this.times.length; j++) {
        const startTime = new Date(this.times[j][0].replace(/-/g, '/'))
        const endTime = new Date(this.times[j][1].replace(/-/g, '/'))
        if (startTime.getTime() === endTime.getTime()) {
          continue
        }

        let startIndex = 0
        let endIndex = 0
        if (startTime.getTime() > baseDate.getTime()) {
          startIndex = Math.floor((startTime.getHours() + startTime.getMinutes() / 60) / this.stepLength)
        }

        if (endTime.getTime() - baseDate.getTime() >= oneDayMilliseconds) {
          endIndex = 24 / this.stepLength
        } else {
          endIndex = Math.ceil((endTime.getHours() + endTime.getMinutes() / 60) / this.stepLength)
        }

        // console.log('(startTime.getHours() + startTime.getMinutes() / 60):' + (startTime.getHours() + startTime.getMinutes() / 60))
        // console.log('(endTime.getHours() + endTime.getMinutes() / 60):' + (endTime.getHours() + endTime.getMinutes() / 60))

        // console.log('(startTime.getHours() + startTime.getMinutes() / 60) / this.stepLength:' + (startTime.getHours() + startTime.getMinutes() / 60) / this.stepLength)
        // console.log('(endTime.getHours() + endTime.getMinutes() / 60) / this.stepLength:' + (endTime.getHours() + endTime.getMinutes() / 60) / this.stepLength)

        // console.log('startIndex:' + startIndex)
        // console.log('endIndex:' + endIndex)
        for (let t = startIndex; t < endIndex; t++) {
          if (t < this.showArr.length) {
            this.showArr[t].used = true
          }
        }
      }
    },
    initLeftLocation() {
      // 每个格子的宽度
      const itemWidth = 15
      // 每个格子marginleft
      const itemMarginLeft = 2
      this.$refs.timecells.parentElement.scrollLeft = Math.floor(this.startTimeStamp / this.stepLength) * itemWidth + Math.floor(this.startTimeStamp / this.stepLength) * itemMarginLeft
    //   console.log(this.$refs.timecells)
    //   console.log(this.$el)
    }
  }
}
</script>
<style scoped lang="scss">
.time-box{
    width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
}
.time-cells{
    height: 30px;
    display: -webkit-box;
    display: -webkit-flex;
    display: flex;
    --cell-width:14px;
    --cell-height:14px;
}
.cells-item{
    background: #fff;
    margin-left:2px;
    flex: 1;
    -webkit-box-flex: 1;
    -webkit-flex: 1;
}
.cells-item:last-child{
    padding-right:2px;
}
.time{
    height:var(--cell-height);
    width:var(--cell-width);
    font-size: 11px;
    color: #666666;
}
.cell{
    border-radius:2px;
    background: rgba(255,255,255,0.1);
    border: 1px solid #DDDDDD;
    height: var(--cell-height);
    width: var(--cell-width);
}
.cell-active{
    background: #7AB2FF;
    border:none;
    display:flex;
    align-items: center;
    justify-content: center;
    img{
      width:var(--cell-width)
    }
}
.cell-disable{
  background: #DDDDDD;
}

</style>
