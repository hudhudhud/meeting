<template>
  <van-overlay :show="show" @click="handleClick">
    <div class="overlay-wrapper">
      <van-loading vertical />
    </div>
  </van-overlay>
</template>
<script>
export default {
  name: 'MyLoading',
  model: {
    prop: 'show',
    event: 'change'
  },
  props: {
    show: {
      type: Boolean,
      default() {
        return false
      }
    }
  },
  watch: {
    show(value) {
      this.$emit('change', value)
    }
  },
  install(Vue) {
    Vue.component('MyLoading', this)
  },
  methods: {
    handleClick(event) {
      this.$emit('click', event)
    }
  }
}
</script>
<style scoped lang="scss">
.overlay-wrapper{
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
}
</style>
