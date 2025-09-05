<template>
  <div class="mtrp-container">
    <a href="javascript:" class="mtrp-media-box mtrp-media-box_appmsg">
      <!-- <div class="mtrp-media-box__hd" @click="handleClick">
        <img class="mtrp-media-box__thumb" :src="headImgSrc" alt="">
      </div> -->
      <div class="mtrp-media-box__bd" @click="handleClick">
        <div class="mtrp-media-box_info">
          <div class="mtrp-media-box__title"><span class="title">{{ title }}</span><span v-show="isProblem" class="commn-state2">故障</span><span v-show="isCommon&&!isProblem" class="commn-state">常用</span></div>
          <van-button v-if="!isInline" plain type="info" size="normal" @click.stop="handleReserve">预定</van-button>
        </div>
        <div v-if="tagsFormat.length" class="mtrp-media-box__desc">
          <template v-for="(item,index) in tagsFormat"><span :key="index">{{ item.name }}</span></template>
        </div>
      </div>
      <div class="mtrp-media-box__ft" style="position:relative;" v-if="isInline">
        <van-checkbox v-model="checked" @change="handleCheckboxChange" />
      </div>
    </a>
    <div class="status-content">
      <TimeCell
        :times="times"
        :date="date"
      />
    </div>
  </div>
</template>
<script>
import TimeCell from './TimeCell'
import { mapEqpmtIcons } from '@/utils/common'

export default {
  name: 'MeetingRoomPreview',
  components: { TimeCell },
  props: {
    roomId: { // 会议室roomId
      type: Number,
      required: true
    },
    title: {
      type: String,
      default: ''
    },
    advanceBookableDays: {
      type: Number,
      default: 30
    },
    isCommon: {
      type: Boolean,
      default: false
    },
    isProblem: {
      type: Boolean,
      default: false
    },
    headImg: {
      type: String,
      default: ''
    },
    equipments: {
      type: Array,
      default: function() { return [] }
    },
    wisdomScreens: {
      type: Array,
      default: function() { return [] }
    },
    equipmentsObj: {
      type: Object,
      default: function() { return {} }
    },
    // 已预定的时间组，二维数组
    times: {
      type: Array,
      default: function() { return [] }
    },
    isInline: {
      type: Boolean,
      default: false // false：主页显示，true,窗口页面，只有主页显示时支持click 和reserve事件，窗口显示只支持checkchange 事件
    },
    selected: {
      type: Boolean,
      default: false
    },
    date: {
      type: String,
      required: true
    },
    capacity: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
    //   title: '',
    //   isCommon: false,
    //   headImg: '',
    //   equipments: [],
    //   times: [],
      checked: false
    }
  },
  computed: {
    headImgSrc() {
      if (this.headImg) {
        return this.headImg
      } else {
        return require('@/assets/images/meetingroomhead.png')
      }
    },
    tagsFormat() {
      const tagNames = []
      if (this.capacity) {
        tagNames.push({ id: -10, name: `${this.capacity}人`, status: 'normal' })
      }
      // if (this.wisdomScreens && this.wisdomScreens.length > 0) {
      //   // for (let j = 0; j < this.wisdomScreens.length; j++) {
      //   //   tagNames.push({ id: this.wisdomScreens[j].serialNumber, name: `云屏`, status: this.wisdomScreens[j].sleeping ? 'sleeping' : 'normal' })
      //   // }
      //   tagNames.push({ id: this.wisdomScreens[0].serialNumber, name: `云屏`, status: 'sleeping' })
      // }
      if (this.equipments) {
        for (let k = 0; k < this.equipments.length; k++) {
          tagNames.push({ id: this.equipments[k].id, name: this.equipmentsObj[this.equipments[k].equipmentType], status: 'normal' })
        }
      }
      return tagNames
    }
  },
  created() {
    this.checked = this.selected
    if (this.selected) {
      console.log('this.selected')
    }
  },
  mounted() {

  },
  methods: {
    handleReserve(event) {
      console.log(event)
      this.$emit('reserve', this.roomId)
    },
    handleClick() {
      if (!this.isInline) {
        this.$emit('click', this.roomId)
      } else {
        this.checked = !this.checked
      }
    },
    handleCheckboxChange(value) {
      this.$emit('checkChange', { id: this.roomId, checked: value, title: this.title, advanceBookableDays: this.advanceBookableDays })
    },
    mapEqpmtIcons(item) {
      return mapEqpmtIcons(item)
    }

  }
}
</script>
<style scoped lang="scss">
@import '@/styles/variables.scss';
* {
    margin: 0;
    padding: 0;
}
.mtrp-container{
    background-color: white;
    margin:12px;
    box-shadow: inset 0px 0px 0px 0px #EEEEEE;
    border-radius: 6px;
    /* padding: 11px 0 12px 15px; */
}
.mtrp-media-box {
    padding: 11px 2px 2px;
    position: relative;
}
.mtrp-media-box_appmsg {
    display: -webkit-box;
    display: -webkit-flex;
    display: flex;
    -webkit-box-align: center;
    -webkit-align-items: center;
    align-items: center;
    padding: 11px 16px 0 16px;
}
a.mtrp-media-box {
    color: #000;
    -webkit-tap-highlight-color: rgba(0,0,0,0);
}
.mtrp-media-box_appmsg .mtrp-media-box__hd {
    margin-right: 16px;
    width: 40px;
    height: 40px;
    line-height: 40px;
    text-align: center;
}
.mtrp-media-box__thumb{
    border-radius: 5px;
}

.mtrp-media-box_appmsg .mtrp-media-box__thumb {
    width: 100%;
    max-height: 100%;
    vertical-align: top;
}
a img {
    border: 0;
}
.mtrp-media-box_appmsg .mtrp-media-box__bd {
    -webkit-box-flex: 1;
    -webkit-flex: 1;
    flex: 1;
    min-width: 0;
}
.mtrp-media-box_info{
  display:flex;
  justify-content: space-between;
  align-items: center;
  width:100%;
}
.mtrp-media-box__title {
    font-weight: 500;
    font-size: 16px;
    line-height: 22px;
    color: #333;
    word-wrap: break-word;
    -webkit-hyphens: auto;
    hyphens: auto;
    display:flex;
    align-items: center;
    .title{
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      word-wrap: normal;
    }
    max-width: 85%
}
.mtrp-media-box__title.mtrp-media-box__title_common{
    display: inline-block;
    width: calc(100% - 50px);
    max-width:fit-content;
    vertical-align: bottom;
}
.mtrp-media-box__ft{
  margin-left:10px;
}
.mtrp-media-box_info .van-button{
  width: 48px;
  height: 27px;
  background: #FFFFFF;
  border-radius: 14px;
  border: none;
  font-size: 14px;
  font-family: PingFangSC-Medium, PingFang SC;
  font-weight:500;
  color: $list-button-color;
  line-height: 17px;
  white-space: nowrap;
}
.mtrp-media-box__desc {
    // display:flex;
    // align-items: center;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-top:4px;
    white-space: nowrap;
    // display:inline;
}

.mtrp-media-box__desc span{
  color: #999999;
  font-size: 12px;
  line-height: 17px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  // display:flex;
  // align-items: center;
  &:not(:last-child):after{
    content:"";
    display:inline-block;
    width:1px;
    height:12px;
    background:#D2D1D1;
    margin:-2px 8px;
  }
}
.mtrp-media-box__desc .van-tag--plain:before{
  border-color:#EBEBEC;
}
.mtrp-media-box__desc span.active{
  color: #0179FF;
}
.mtrp-media-box__desc span.capacity-tag{
  color:#0179FF;
}
.commn-state2{
    border: solid 1px #c24e00;
    border-radius: 2px;
    color: #c24e00;
    margin-left: 5px;
    display: inline-block;
    width: 33px;
    height:16px;
    text-align: center;
    /* line-height: 1.2; */
    flex-shrink: 0;
    font-size: 11px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    line-height: 15px;
}
.commn-state{
    border: solid 1px #FA6400;
    border-radius: 2px;
    color: #FA6400;
    margin-left: 5px;
    display: inline-block;
    width: 33px;
    height:16px;
    text-align: center;
    /* line-height: 1.2; */
    flex-shrink: 0;
    font-size: 11px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    line-height: 15px;
}
.status-content{
    margin-top: 14px;
    padding-left:15px;
    padding-right:5px;
    padding-bottom:12px;
}
</style>
