export default {
  data() {
    return {
      direction: null,
      //   activeIndex: 1,
      isAnimation: false,
      start: {
        x: null,
        y: null
      },
      end: {
        x: null,
        y: null
      },
      distan: {
        x: 0,
        y: 0
      }
    }
  },
  methods: {
    /**
     * touchstart handle
     */
    touchstartHandle(event, handler) {
      const vm = this
      const touch = event.touches[0]
      vm.start.x = touch.pageX
      vm.start.y = touch.pageY
      if (handler) {
        // if (startHandler instanceof Function) {
        //   startHandler(vm.start.x, vm.start.y)
        // } else if (startHandler instanceof String) {
        //   // 如果是字符串，默认是refsName

        // }
        handler(vm.start.x, vm.start.y)
      }
    },
    /**
     * touchmove handle
     */
    touchmoveHandle(event, handler) {
      const vm = this
      const touch = event.touches[0]
      vm.isAnimation = true
      vm.end.x = touch.pageX
      vm.end.y = touch.pageY
      vm.distan.x = vm.end.x - vm.start.x
      vm.distan.y = vm.end.y - vm.start.y

      const currentdirection = vm.getTouchDirection(vm.distan.x, vm.distan.y)
      if (handler) {
        if ((typeof handler) === 'function') {
          handler(currentdirection, vm.distan.x, vm.distan.y, vm.end.x, vm.end.y)
        } else if ((typeof handler) === 'string') {
          // 如果是字符串，默认是refsName
          const dom = this.$refs[handler]
          if (currentdirection === 'left') {
            dom.style['transform'] = 'translateX(' + (vm.distan.x) + 'px)'
          } else if (currentdirection === 'right') {
            dom.style['transform'] = 'translateX(' + (vm.distan.x) + 'px)'
          } else if (currentdirection === 'up') {
            dom.style['transform'] = 'translateY(' + (vm.distan.y) + 'px)'
          } else if (currentdirection === 'down') {
            dom.style['transform'] = 'translateY(' + (vm.distan.y) + 'px)'
          }
        }
      }
    },

    /**
       * touchend handle
       */
    touchendHandle(event, handler) {
      const vm = this
      const touch = event.changedTouches[0]
      vm.isAnimation = true
      vm.end.x = touch.pageX
      vm.end.y = touch.pageY
      vm.distan.x = vm.end.x - vm.start.x
      vm.distan.y = vm.end.y - vm.start.y
      //   console.log('touchendHandle -- vm.distan.x:' + vm.distan.x)
      //   console.log('touchendHandle -- vm.distan.y:' + vm.distan.y)

      const currentdirection = vm.getTouchDirection(vm.distan.x, vm.distan.y)
      //   if (vm.direction === 'left') {
      //     vm.activeIndex = 2
      //   } else if (vm.direction === 'right') {
      //     vm.activeIndex = 0
      //   } else {
      //     for (var i = 0; i < this.$refs.sliders.children.length; i++) {
      //       this.$refs.sliders.children[i].style['transform'] = 'translateX(' + (i * 100 - 100) + '%)'
      //     }
      //   }
      if (handler) {
        if ((typeof handler) === 'function') {
          handler(currentdirection, vm.distan.x, vm.distan.y, vm.end.x, vm.end.y)
        } else if ((typeof handler) === 'string') {
          // 如果是字符串，默认是refsName
          const dom = this.$refs[handler]
          if (currentdirection === 'left') {
            dom.style['transform'] = 'translateX(' + (vm.distan.x) + 'px)'
          } else if (currentdirection === 'right') {
            dom.style['transform'] = 'translateX(' + (vm.distan.x) + 'px)'
          } else if (currentdirection === 'up') {
            dom.style['transform'] = 'translateY(' + (vm.distan.y) + 'px)'
          } else if (currentdirection === 'down') {
            dom.style['transform'] = 'translateY(' + (vm.distan.y) + 'px)'
          } else {
            dom.style['transform'] = 'translateX(' + (0) + 'px)'
            dom.style['transform'] = 'translateY(' + (0) + 'px)'
          }
        }
      }
      vm.distan.x = 0
      vm.distan.y = 0
      vm.direction = null
    },
    onTransitionEnd(handler) {
      const vm = this
      vm.isAnimation = false
      if (handler) {
        if ((typeof handler) === 'function') {
          handler()
        }
      }
    //   if (index === 1 && this.activeIndex === 2) {
    //     vm.dates.push({
    //       date: moment(vm.dates[vm.activeIndex].date).add(7, 'd').format('YYYY-MM-DD')
    //     })
    //     vm.dates.shift()
    //     vm.activeIndex = 1
    //   } else if (index === 1 && this.activeIndex === 0) {
    //     vm.dates.unshift({
    //       date: moment(vm.dates[vm.activeIndex].date).subtract(7, 'd').format('YYYY-MM-DD')
    //     })
    //     vm.dates.pop()
    //     vm.activeIndex = 1
    //   }
    },
    /**
           * getAngle 计算角度
           */
    getAngle(x, y) {
      return Math.atan2(y, x) * 180 / Math.PI
    },
    /**
     * getTouchDirection 获取滑动方向
     */
    getTouchDirection(x, y) {
      const vm = this
      if (Math.abs(x) > 20 || Math.abs(y) > 20) {
        const angle = vm.getAngle(x, y)
        // console.log('getTouchDirection')
        // console.log(angle)
        if (angle > -45 && angle <= 45) { // 向右
          vm.direction = 'right'
          return 'right'
        } else if ((angle > 135 && angle <= 180) || (angle >= -180 && angle <= -135)) { // 向左
          vm.direction = 'left'
          return 'left'
        } else if (angle > 45 && angle <= 135) { // 向上
          vm.direction = 'up'
          return 'up'
        } else if (angle <= -45 && angle > -135) { // 向下
          vm.direction = 'down'
          return 'down'
        }
      }
      return ''
    },
    /**
        *根据索引计算出样式
        */
    getTransform(value) {
      const vm = this
      const style = {}
      //   if (index === vm.activeIndex) {
      //     style['transform'] = 'translateX(' + vm.distan.x + 'px)'
      //   }
      //   if (index < vm.activeIndex) {
      //     style['transform'] = 'translateX(-100%)'
      //   }
      //   if (index > vm.activeIndex) {
      //     style['transform'] = 'translateX(100%)'
      //   }
      style['transition'] = vm.isAnimation ? 'transform .5s ease-out' : 'none'
      return style
    }
  }
}
