<template>
  <div id="app">
    <router-view />
    <div class="vc-tigger-hide" @click="hideVc" />
    <div class="vc-tigger" @click="toggleVc('1')" />
    <div class="vc-tigger2" @click="toggleVc('2')" />
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      lastClickTime1: 0,
      count1: 0,
      lastClickTime2: 0,
      count2: 0
    }
  },
  created() {
  },
  mounted() {
  },
  methods: {
    hideVc() {
      const vconDom = document.getElementById('__vconsole')
      vconDom.style.display = 'none'
      this.count1 = 0
      this.count2 = 0
    },
    toggleVc(flag) {
      if (flag === '1') {
        const nowTime1 = new Date().getTime()
        if (nowTime1 - this.lastClickTime1 < 1500) {
          this.count1++
        } else {
          this.count1 = 0
          this.count2 = 0
        }
        this.lastClickTime1 = nowTime1
      } else {
        const nowTime2 = new Date().getTime()
        if (nowTime2 - this.lastClickTime2 < 1500) {
          this.count2++
        } else {
          this.count1 = 0
          this.count2 = 0
        }

        this.lastClickTime2 = nowTime2
      }

      const vconDom = document.getElementById('__vconsole')
      if (this.count1 > 6 && this.count2 > 6) {
        console.log('显示')
        vconDom.style.display = 'block'
      } else {
        console.log('///////////////////////')
        console.log('count1：' + this.count1)
        console.log('count2：' + this.count2)
      }
    }
  }
}
</script>
<style lang="scss">
#app {
  width: 100%;
  height: 100%;
}
#__vconsole{
  display: none;
}
.vc-tigger{
  position: fixed;
  top: 0px;
  z-index: 9999;
  // background-color: red;
  height: 15px;
  width: 45px;
  left: 40px;
}
.vc-tigger2{
  position: fixed;
  top: 0px;
  z-index: 9999;
  // background-color: red;
  height: 15px;
  width: 45px;
  right: 40px;
}
.vc-tigger-hide{
  position: fixed;
  top: 0px;
  z-index: 9999;
  // background-color: yellow;
  height: 15px;
  width: 42px;
  left: calc(50% - 20.5px);
}
// 底部安全区适配
.safe-area-inset {
  display: block;
  padding-bottom: constant(safe-area-inset-bottom); //安全区域距离底部边界距离，大约高度为34px
  padding-bottom: env(safe-area-inset-bottom);
  background-color:inherit;
}
.overflow-hidden{
  overflow:hidden !important;
}
</style>

