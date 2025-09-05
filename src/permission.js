import router from './router'
import store from './store'
// import { Message } from 'element-ui'
import { Toast } from 'vant'
import NProgress from 'nprogress' // progress bar
import 'nprogress/nprogress.css' // progress bar style
// eslint-disable-next-line no-unused-vars
import { getToken, removeToken, setLoginType, getLoginType, setWechatCode, getWechatCode } from '@/utils/auth' // get token from cookie
import getPageTitle from '@/utils/get-page-title'
// eslint-disable-next-line no-unused-vars
import { WxJsConfig } from '@/utils/wxjs-sdk'
import { isQW, isPC } from '@/utils'

NProgress.configure({ showSpinner: false }) // NProgress Configuration

const whiteList = ['/login', '/401'] // no redirect whitelist
router.beforeEach(async(to, from, next) => {
  if (isQW() && isPC()) {
    if (to.query.meetingId) {
      location.href = process.env.VUE_APP_PC_URL + '?meetingId=' + to.query.meetingId
    } else {
      location.href = process.env.VUE_APP_PC_URL
    }
    return
  }
  // const ResponseTicket = to.query.ResponseTicket
  // forwechatLogin
  const wechatCodeArr = window.location.href.match(/code=([^&#/:$]+)/g)
  var wechatCode = null
  if (wechatCodeArr && wechatCodeArr.length > 0) {
    wechatCode = wechatCodeArr[0].split('=')[1]
  }
  console.log('**************************')
  // start progress bar
  NProgress.start()

  // set page title
  document.title = getPageTitle(to.meta.title)

  // determine whether the user has logged in
  const hasToken = getToken()
  console.log('wechatCode：' + wechatCode)
  console.log('getWechatCode：' + getWechatCode())
  // 有token且当前从电脑登录或者有token当前的微信code和上一次的wechatcode相同
  // 即每次点app进入时由于wechatcode都不同，均会重新获取
  if ((hasToken && (wechatCode === null || wechatCode.size === 0)) || (hasToken && getWechatCode() && wechatCode === getWechatCode())) {
    console.log('有token/code不相同')
    if (to.path === '/login') {
      // if is logged in, redirect to the home page
      next({ path: '/' })
      NProgress.done() // hack: https://github.com/PanJiaChen/vue-element-admin/pull/2939
    } else {
      store.dispatch('app/isMobile')
      initWxworkConfig('', function(result, message) {})
      // console.log('initWxworkConfig--role')
      // determine whether the user has obtained his permission roles through getInfo
      const hasRoles = store.getters.roles && store.getters.roles.length > 0
      if (hasRoles) {
        next()
      } else {
        try {
          // get user info
          // note: roles must be a object array! such as: ['admin'] or ,['developer','editor']
          const { roles } = await store.dispatch('user/getInfo')

          // generate accessible routes map based on roles
          const accessRoutes = await store.dispatch('permission/generateRoutes', roles)

          // dynamically add accessible routes
          router.addRoutes(accessRoutes)
          // throw new Error('ccccc')
          // debugger
          // hack method to ensure that addRoutes is complete
          // set the replace: true, so the navigation will not leave a history record
          next({ ...to, replace: true })
        } catch (error) {
          console.log(error)
          // remove token and go to login page to re-login
          await store.dispatch('user/resetToken')
          Toast.fail(error.message || 'Has Error')
          // next(`/login?redirect=${to.path}`)
          // setLoginType('manual')
          commonCloseWindow()
          NProgress.done()
        }
      }
    }
  } else {
    if (hasToken) {
      console.log('有token但已过期，清除')
      removeToken()
    } else {
      console.log('无token')
    }
    /* has no token*/
    store.dispatch('app/isMobile')
    if (whiteList.indexOf(to.path) !== -1) {
      console.log('白名单')
      // in the free login whitelist, go directly
      if (to.path === '/login') {
        setLoginType('manual')
      }
      next()
    } else {
      if (wechatCode) {
        console.log('微信登录')
        // wx登录
        setLoginType('wework')
        loginByWeWork(to, next, wechatCode)
      } else {
        // other pages that do not have permission to access are redirected to the login page.
        // next(`/login?redirect=${to.path}`)
        // NProgress.done()
        Toast({
          message: '请在移动端登录',
          type: 'fail',
          duration: 5 * 1000,
          onClose: commonCloseWindow
        })
      }
    }
  }
})

router.afterEach(() => {
  // finish progress bar
  NProgress.done()
})

function commonCloseWindow(arg) {
  // const subWindow = window.open('about:blank', '_self')
  // subWindow.opener = null
  // subWindow.close()
}

function loginByWeWork(to, next, wechatCode) {
  console.log('loginByWeWork')
  let wxReady = false
  let userReady = false
  initWxworkConfig('initial', function(result, message) {
    if (result) {
      wxReady = true
      if (userReady) {
        next({ ...to, replace: true })
        NProgress.done()
      }
    }
  })
  // console.log('tenantCode:' + store.getters.tenantCode())
  store.dispatch('user/loginViaWechat', { authCode: wechatCode, state: 'entry' }).then(() => {
    userReady = true
    if (wxReady) {
      // 将成功的wechartCode保存起来
      setWechatCode(wechatCode)
      // 身份获取成功，设置agentid,device 到 cookies
      if (to.query.meetingId !== '' && to.query.meetingId !== null && to.query.meetingId !== undefined) {
        next({ path: to.path + '?meetingId=' + to.query.meetingId })
      } else {
        next({ ...to, replace: true })
      }
      NProgress.done()
    }
  }).catch(error => {
    console.error('Error in loginViaWechat: ' + error)
    Toast({
      message: 'Error in loginViaWechat: ' + error,
      type: 'fail',
      duration: 5 * 1000,
      onClose: commonCloseWindow
    })
  })
}

function initWxworkConfig(type, callback) {
  // let tenantCode = ''
  // if (type === 'initial') {
  //   console.log('initWxworkConfig--initial')
  //   const stateparams = window.location.href.match(/state=([^&#/:$]+)/g)
  //   let agentId = ''

  //   console.log('stateparams is true:' + stateparams)
  //   if (stateparams) {
  //     agentId = stateparams[0].split('=')[1].split(',')[0]
  //     tenantCode = stateparams[0].split('=')[1].split(',')[1]
  //     if (!agentId) {
  //       Toast({
  //         message: 'agentId参数不能为空',
  //         type: 'fail',
  //         duration: 3 * 1000,
  //         onClose: commonCloseWindow
  //       })
  //       return
  //     }
  //     if (!tenantCode) {
  //       Toast({
  //         message: 'tenantCode参数不能为空',
  //         type: 'fail',
  //         duration: 3 * 1000,
  //         onClose: commonCloseWindow
  //       })
  //       return
  //     }
  //     store.commit('wework/SET_AGENTID', agentId)
  //     // store.commit('wework/SET_TENANTCODE', tenantCode)

  //     console.log('store.getters.agentid():' + store.getters.agentid())
  //     // console.log('store.getters.tenantCode():' + store.getters.tenantCode())

  //     callback(true, '')
  //     if (process.env.VUE_APP_NODE_ENV !== 'staging') {
  //       // 测试环境不要生效，便于获取cod在本地调试
  //       WxJsConfig(store.getters.agentid(), 1, null, callback)
  //     }
  //   }
  // } else if (type !== 'initial' && getLoginType() === 'wework') {
  //   console.log('initWxworkConfig--wework')
  //   if (process.env.VUE_APP_NODE_ENV !== 'staging') {
  //     // 测试环境不要生效，便于获取cod在本地调试
  //     WxJsConfig(store.getters.agentid(), 1, null, callback)
  //   }
  // }
  callback(true, '')
}
