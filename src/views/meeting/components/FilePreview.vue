<template>
  <div class="FilePreview-box">
    <iframe style="width:100%;height:100%" :src="url"></iframe>
  </div>
</template>
<script>
export default {
  props: {
    previewUrl: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      url: ''
    }
  },
  created() {
    this.url = this.previewUrl
  },
  mounted() {
    history.pushState(null, null, document.URL)
    window.addEventListener('popstate', this.back, false)
  },
  methods: {
    back() {
      this.$emit('back')
    }
  }
}
</script>
<style lang="scss" scoped>
.FilePreview-box{
  overflow-x: hidden;
  background: #F2F3F5;
  height: 100%;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
