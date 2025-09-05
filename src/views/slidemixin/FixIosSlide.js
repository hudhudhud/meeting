export default {
  data() {
    return {
      ismoving: false,
      transitionClass: {
        // 已在全局样式中表示这个class
        'iso-no-transition': false
      },
      isIos: false
    }
  },
  created() {
    // console.log(this.getBrowserVersion())
    if (this.getBrowserVersion().ios || this.getBrowserVersion().iPhone || this.getBrowserVersion().iPad) {
      // 如果是ios系统
      this.isIos = true
    }
    // window.addEventListener('popstate', this.handlePopState(), false)
    if (this.isIos) {
      window.addEventListener('touchmove', this.iosTouchMove, false)
      window.addEventListener('touchend', this.iosTouchEnd, false)
    }
  },
  mounted() {

  },
  destroyed() {
    // window.removeEventListener('popstate', this.handlePopState(), false)
    if (this.isIos) {
      // 只有ios 系统需要控制
      window.removeEventListener('touchmove', this.iosTouchMove, false)
      window.removeEventListener('touchend', this.iosTouchEnd, false)
    }
  },
  methods: {
    getBrowserVersion() {
      const versions = (function() {
        var u = navigator.userAgent
        // var app = navigator.appVersion
        return {
          trident: u.indexOf('Trident') > -1, // IE内核
          presto: u.indexOf('Presto') > -1, // opera内核
          webKit: u.indexOf('AppleWebKit') > -1, // 苹果、谷歌内核
          gecko: u.indexOf('Gecko') > -1 && u.indexOf('KHTML') === -1, // 火狐内核
          mobile: !!u.match(/AppleWebKit.*Mobile.*/) || !!u.match(/AppleWebKit/), // 是否为移动终端
          ios: !!u.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/), // ios终端
          android: u.indexOf('Android') > -1 || u.indexOf('Linux') > -1, // android终端或者uc浏览器
          iPhone: u.indexOf('iPhone') > -1 || u.indexOf('Mac') > -1, // 是否为iPhone或者QQHD浏览器
          iPad: u.indexOf('iPad') > -1, // 是否iPad
          webApp: u.indexOf('Safari') === -1 // 是否web应该程序，没有头部与底部
        }
      }())
      return versions
    },
    handleOpenPopup() {
      const myOpenPopupHandle = function() {
        this.transitionClass['iso-no-transition'] = false
        if (!this.showPopup) {
          const state = { title: '', url: '#' }
          history.pushState(state, state.title, state.url)
        }
        this.showPopup = true
      }
      if (typeof this.showPopupHandle === 'function') {
        return this.showPopupHandle
      } else {
        return myOpenPopupHandle
      }
    },
    iosTouchMove() {
      this.ismoving = true
    },
    iosTouchEnd() {
      setTimeout(() => {
        this.ismoving = false
      }, 500)
    },
    handlePopState() {
      const myPopSateHandle = function(e) {
        if (this.isIos) {
          if (this.ismoving) {
            console.log('this.ismoved')
            this.transitionClass['iso-no-transition'] = true
          } else {
            console.log('this.not-ismoved')
            this.transitionClass['iso-no-transition'] = false
          }
        }

        this.showPopup = false
      }
      if (typeof this.popStateHandle === 'function') {
        return this.popStateHandle
      } else {
        return myPopSateHandle
      }
    }
  }
}
