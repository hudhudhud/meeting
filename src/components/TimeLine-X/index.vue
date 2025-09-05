<template>
  <div class="time-line-box">
    <button type="primary" @click="highlightBox(8.2,4)">提交</button>
    <div class="time-line-time-box">
      <div v-for="(item,index) in modelList" :key="'modelList'+index" class="time-line-time-div">
        <div class="time-line-time">{{ item.time }}</div>
      </div>
    </div>
    <div class="time-line-status-box">
      <div v-for="(item,index) in modelList" :id="flag+'box'+index" :ref="flag+'box'" :key="flag+'box'+index" class="time-line-status-div" />
    </div>
  </div>
</template>

<script>
export default {
  props: {
    mettingRoomList: {
      type: Array,
      default: () => []
    },
    modelList: {
      type: Array,
      default: () => [
        { key: '8', time: '8', text: '' },
        { key: '8.5', time: '', text: '' },
        { key: '9', time: '9', text: '' },
        { key: '9.5', time: '', text: '' },
        { key: '10', time: '10', text: '' },
        { key: '10.5', time: '', text: '' },
        { key: '11', time: '11', text: '' },
        { key: '11.5', time: '', text: '' },
        { key: '12', time: '12', text: '' },
        { key: '12.5', time: '', text: '' },
        { key: '13', time: '13', text: '' },
        { key: '13.5', time: '', text: '' },
        { key: '14', time: '14', text: '' },
        { key: '14.5', time: '', text: '' },
        { key: '15', time: '15', text: '' },
        { key: '15.5', time: '', text: '' },
        { key: '16', time: '16', text: '' },
        { key: '16.5', time: '', text: '' },
        { key: '17', time: '17', text: '' },
        { key: '17.5', time: '', text: '' },
        { key: '18', time: '18', text: '' },
        { key: '18.5', time: '', text: '' },
        { key: '19', time: '19', text: '' },
        { key: '19.5', time: '', text: '' },
        { key: '20', time: '20', text: '' },
        { key: '20.5', time: '', text: '' }
      ]
    },
    flag: {
      type: String,
      default: undefined
    }
  },
  data() {
    return {

    }
  },
  mounted() {
  },
  methods: {
    // time: 起始时间转化后的数值（Number）
    // num: 时间段个数（Number）
    highlightBox(time, num) {
      if (time >= 8 && time <= 20.5 && this.$refs[this.flag + 'box'].length === 26) {
        for (let index = (time - 8) / 0.5; index < (time - 8) / 0.5 + num; index++) {
          this.$refs[this.flag + 'box'][index].setAttribute('style', 'background-color:#0179FF')
        }
      }
    }
  }
}
</script>

<style scoped lang="scss">
$width:14px;
$space:3.5px;
.time-line-box{
  margin: 30px 0;
  padding: 30px 10px;
  width:100%;
  overflow-x: auto;
}
.time-line-time-box{
  font-size: .5rem;
  text-align: left;
  padding-left: 5px;
  float: left;
  width:calc( #{$width} * 26 + #{$space} * 26 + 10px);
}
.time-line-time-div{
  float: left;
  width: $width;
  height: $width;
  color: #999999;
  margin-right: $space;
}
.time-line-status-box{
  padding-left: 5px;
  float: left;
   width:calc( #{$width} * 26 + #{$space} * 26 + 10px);
}
.time-line-status-div{
  float: left;
  width: $width;
  height: $width;
  margin-top: 1.5px;
  margin-right: $space;
  background-color: gainsboro;
  border-radius: 2px;
}

</style>
