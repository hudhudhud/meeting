<!--
 * @Description:参会人员列表详情
 * @Autor: z22968
 * @Date: 2021-03-15 09:12:44
 * @LastEditors: z22968
 * @LastEditTime: 2021-06-23 10:03:16
-->

<template>
  <div class="participants-detail-box">
    <van-nav-bar
      :title="'参会人('+showList.length+')'"
      right-text="返回"
      @click-right="bottonBack"
    />
    <div class="list-box">
      <div v-for="(item,index) in showList" :key="index">
        <!-- 显示人员 -->
        <div class="van-cell-checkbox van-ellipsis">
          <!-- 若有头像链接则显示头像 -->
          <div v-if="item.participantType!=='GROUP' && srcMap[item.userId]">
            <img :src="srcMap[item.userId]" alt="" class="headImg">
          </div>
          <div v-else-if="item.participantType === 'GROUP' ">
            <img src="@/assets/images/icon-group.png" class="headImg" style="background-color:white">
          </div>
          <div v-else class="headImg">
            {{ item.username| filterName }}
          </div>
          <div class="name van-ellipsis">
            <span>{{ item.username }} - {{ item.userJobNumber }}</span>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
export default {
  filters: {
    filterName(val) {
      var tmp = val.split('(')
      var x = tmp[0]
      x = x.trim()
      console.log(x)
      return x.slice(x.length - 2, x.length)
    }
  },
  props: {
    participantsList: {
      type: Array,
      default: () => []
    },
    srcMap: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      input: '',
      departments: [],
      showList: [],
      result: []
    }
  },
  mounted() {
    history.pushState(null, null, document.URL)
    window.addEventListener('popstate', this.back, false)
    this.showList = JSON.parse(JSON.stringify(this.participantsList))
  },
  destroyed() {
    window.removeEventListener('popstate', this.back, false)
  },
  methods: {
    back() {
      this.$emit('closeParticipantsDetail')
    },
    bottonBack() {
      history.back()
      this.$emit('closeParticipantsDetail')
    },
    setInnerNavAndSearch(departId, departName) {
      if (departId !== 0) {
        var tmp = {
          id: departId,
          name: departName
        }
        this.$emit('setInnerNav', tmp)
      }
      this.getDepartmentDetail(departId)
    }
  }
}
</script>

<style lang="scss" scoped>
$headImg-width:3.2rem;
.participants-detail-box{
  height:100%;
  overflow: hidden;
}
.list-box{
  height: calc(100% - 46px);
  overflow-y: auto;
  .van-cell{
    padding: 1.5rem .9rem;
    border-top:1px solid #F6F6F6;
  }
  .van-cell__title span{
    font-size: 1.05rem;
    color: #333333;
  }
  .van-cell-checkbox{
    width: 100%;
    cursor: pointer;
    padding: 1.5rem .9rem;
    line-height: calc(#{$headImg-width} + .1rem);
    padding-top: 1rem;
    padding-bottom: 1rem;
    border-top:1px solid #F6F6F6;
  }
  .van-cell-checkbox .van-checkbox{
    height: calc(#{$headImg-width});
    color: var(--header-BG-0);
    width:calc(#{$headImg-width} / 1.5);
    float:left;
  }
  .van-cell-checkbox span{
    font-size: 1rem;
  }
  .headImg{
    font-size: 1rem;
    float: left;
    background-color: var(--header-BG-0);
    width: $headImg-width;
    height: $headImg-width;
    border-radius: calc(#{$headImg-width} / 2);
    line-height: $headImg-width;
    text-align: center;
    color: white;
    margin-right: .6rem;
  }
  .name{
    float: left;
    height: 100%;
    width: calc(100% - (#{$headImg-width} / 1.5) - (#{$headImg-width} + .6rem));
  }
}
</style>
