import axios from 'axios'
import { Toast } from 'vant'
const wx = window.wx // index.html中引入外部js，获取js暴露的wx

export function WxJsConfig(agentid, source, jsApiList, callback) {
  var config = {}
  if (jsApiList == null) {
    jsApiList = ['checkJsApi', 'openUserProfile', 'offUserCaptureScreen', 'onUserCaptureScreen', 'chooseImage', 'uploadImage', 'closeWindow', 'getLocation', 'scanQRCode', 'hideMenuItems', 'hideOptionMenu', 'getLocalImgData', 'getBrandWCPayRequest']
  }
  window.wxConfiged = 'starting'
  const initurl = process.env.VUE_APP_WX_BASEURL
  axios({
    url: initurl,
    method: 'POST',
    responseType: 'json',
    data: {
      url: location.href.split('#')[0],
      source: source,
      agentid: agentid
    }
  }).then(function(response) {
    // Message('wxapi访问成功,data:' + JSON.stringify(response.data))
    const result = response.data
    if (result.errcode === 0) {
      config.beta = true
      config.debug = false
      config.appId = result.data.appid
      config.timestamp = result.data.timestamp
      config.nonceStr = result.data.noncestr
      config.signature = result.data.signature
      config.jsApiList = jsApiList
      wx.config(config)
      wxHideHeadMenus() // 必须写在这里，因为axios 是异步调用的，wx.ready必须在wx.config完成后调用。
      callback(true, '')
    } else {
      console.log('jssdk权签失败，原因:' + result.message)
      Toast({
        message: 'jssdk权签失败，请重新进入',
        type: 'fail',
        duration: 5 * 1000,
        onClose: (e) => {
          const subWindow = window.open('about:blank', '_self')
          subWindow.opener = null
          subWindow.close()
        }
      })
      callback(false, '')
      // return Promise.reject()
    }
  }).catch(function(err) {
    callback(false, JSON.stringify(err))
  })
}

var images = {
  localId: [],
  serverId: []
}

export function upload_wx_images(i, length, fun) {
  wx.uploadImage({
    localId: images.localId[i],
    success: function(res) {
      i++
      images.serverId.push(res.serverId)
      fun(res.serverId)
      if (i < length) {
        upload_wx_images(i, length, fun)
      }
    },
    fail: function(res) {
      alert(JSON.stringify(res))
    }
  })
}

export function UploadImages(fun) {
  var i = 0
  var length = images.localId.length
  wx.ready(function() {
    upload_wx_images(i, length, fun)
  })
}

export function takeStockUpload_wx_images(i, length, fun) {
  wx.uploadImage({
    localId: images.localId[i],
    success: function(res) {
      i++
      images.serverId.push(res.serverId)
      if (i === length) {
        fun(images.serverId)
        images.serverId = []
      }
      if (i < length) {
        takeStockUpload_wx_images(i, length, fun)
      }
    },
    fail: function(res) {
      alert(JSON.stringify(res))
    }
  })
}

export function takeStockUploadImages(fun) {
  var i = 0
  var length = images.localId.length
  wx.ready(function() {
    if (length > 0) {
      takeStockUpload_wx_images(i, length, fun)
    } else {
      fun([])
    }
  })
}

// 拍照上传图片
export function chooseImage(jq, fun, count) {
  if (jq == null) return
  count = typeof count !== 'undefined' ? count : 9
  jq.onclick = null
  jq.onclick = function() {
    wx.source = wx.GetParamValueFromLocation('source')
    if (wx.source !== 'unifyApprove') {
      wx.ready(function() {
        wx.chooseImage({
          count: count,
          success: function(res) {
            images.localId = res.localIds
            fun(res)
          }
        })
      })
    }
  }
}
export function previewImage(currenturl, urls) {
  if (currenturl) {
    wx.previewImage({
      current: currenturl, // 当前显示图片的http链接
      urls: urls || [] // 需要预览的图片http链接列表
    })
  }
}

// 拍照上传图片 产品盘点
export function chooseTakeStockImage(jq, fun, count) {
  if (jq == null) return
  count = typeof count !== 'undefined' ? count : 9
  jq.onclick = null
  jq.onclick = function() {
    wx.ready(function() {
      wx.chooseImage({
        count: count,
        success: function(res) {
          for (var i = 0; i < res.localIds.length; i++) {
            images.localId.push(res.localIds[i])
          }
          // images.localId = res.localIds;
          fun(res)
        }
      })
    })
  }
}

wx.error(function(res) {
  alert(res.errMsg)
})
// import store from '@/store'
// import { AddCaptureScreenLog } from '@/api/operateLog'
// import { GetSystemConfig } from '@/api/config'

// 隐藏头部的菜单
function wxHideHeadMenus() {
  wx.ready(function() {
    wx.hideOptionMenu()
    wx.hideMenuItems({
      menuList: ['menuItem:refresh', 'menuItem:setFont']
    })
    window.wxConfiged = 'complete'

    // wx.onUserCaptureScreen(function(res) {
    //   // 获取是否发送截屏邮件给非研发用户的配置
    //   GetSystemConfig().then(Response => {
    //     if (store.getters.roles.indexOf('ROLE_RD') !== -1 || (store.getters.roles.indexOf('ROLE_RD') === -1 && Response.Data.value === 1)) {
    //       Message({
    //         message: '安全邮箱禁止截屏,本次截屏行为及截屏内容已录入安全审计平台,请严格保护公司机密',
    //         type: 'warning',
    //         duration: 5 * 1000,
    //         showClose: false
    //       })
    //     }
    //   })
    //   // 无论是否配置都记录操作日志
    //   if (store.getters.userCaptureScreenInfo && store.getters.userCaptureScreenInfo.mainId) {
    //     AddCaptureScreenLog(store.getters.userCaptureScreenInfo).then(res => { console.log(res) }).catch(error => {
    //       console.log(error)
    //     })
    //   }
    // })
  })
}

// 扫码
export function wxScanQRCode(callback) {
  wx.ready(function() {
    wx.scanQRCode({
      desc: 'scanQRCode desc',
      needResult: 1, // 默认为0，扫描结果由企业微信处理，1则直接返回扫描结果，
      scanType: ['qrCode', 'barCode'], // 可以指定扫二维码还是条形码（一维码），默认二者都有
      success: function(res) {
        callback(res)
      },
      error: function(res) {
        if (res.errMsg.indexOf('function_not_exist') > 0) {
          alert('版本过低请升级')
        }
      }
    })
  })
}

export function closeWindow() {
  wx.closeWindow()
}

export function openEnterpriseChat(userLst, groupName) {
  let userIds = ''
  const length = userLst.length
  if (length > 1) {
    for (let index = 0; index < length - 1; index++) {
      userIds += userLst[index] + ';'
    }
    userIds += userLst[length - 1]
  } else {
    Toast({
      message: '参与人单人时,不可发群聊!',
      type: 'fail',
      duration: 1 * 1000
    })
    return
  }
  wx.openEnterpriseChat({
    userIds: userIds, // 'zhangshan;lisi;wangwu' 必填，参与会话的成员列表。格式为userid1;userid2;...，用分号隔开，最大限制为2000个。userid单个时为单聊，多个时为群聊。
    groupName: groupName, // 必填，会话名称。单聊时该参数传入空字符串""即可。
    success: function(res) {
      // 回调
      Toast({
        message: '创建群聊成功!',
        type: 'success',
        duration: 2 * 1000
      })
    },
    fail: function(res) {
      if (res.errMsg.indexOf('function not exist') > -1) {
        Toast({
          message: '版本过低请升级',
          type: 'fail',
          duration: 4 * 1000
        })
      } else {
        Toast({
          message: '发起群聊失败',
          type: 'fail',
          duration: 4 * 1000
        })
      }
    }
  })
}

export function openUserProfile(userId) {
  wx.invoke('openUserProfile', {
    'type': 1, // 1表示该userid是企业成员，2表示该userid是外部联系人
    'userid': userId // 可以是企业成员，也可以是外部联系人
  }, function(res) {
    if (res.err_msg !== 'openUserProfile:ok') {
      Toast({
        message: '查看失败',
        type: 'fail',
        duration: 4 * 1000
      })
    }
  })
}
