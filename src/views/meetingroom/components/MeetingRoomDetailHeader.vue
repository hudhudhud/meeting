<template>
  <div>
    <van-cell :title="title" size="normal">
      <template v-slot:title>
        <div><span>{{ title }}</span></div>
      </template>
      <template v-slot:label>
        <!-- <div><span><svg-icon icon-class="location" /></span><span>{{ location }}</span></div> -->
        <div class="metting-desc"><span v-if="capacityValue">{{ capacityValue}}人</span><span v-for="(item,index) in equipments" :key="index">{{item.name}}</span></div>
      </template>
    </van-cell>
    <!-- <van-cell v-show="tags.length !== 0" size="normal" class="meeting-tags">
      <template #title>
        <van-tag v-for="(item,index) in tags" :key="index" round plain type="primary" size="medium">{{ item }}</van-tag>
      </template>
    </van-cell> -->
  </div>
</template>
<script>
export default {
  name: 'MeetingRoomDetailHeader',
  props: {
    title: {
      type: String,
      required: true
    },
    location: {
      type: String,
      default: ''
    },
    tags: {
      type: Array,
      default() {
        return []
      }
    },
    capacityValue: {
      type: String,
      default: ''
    },
    equipments: {
      type: Array,
      default() {
        return []
      }
    }

  },
  data() {
    return {

    }
  },
  mounted() {

  }
}
</script>
<style scoped lang="scss">
.meeting-tags .van-cell__title span{
    margin-left:5px;
}
.van-cell{
  .van-cell__title{
    font-size: 17px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 24px;
    width:100%;
  }
}
.metting-desc {
    // display:flex;
    // align-items: center;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-top:5px;
    white-space: nowrap;
    // display:inline;
}

.metting-desc span{
  color: #999999;
  font-size: 14px;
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
</style>
