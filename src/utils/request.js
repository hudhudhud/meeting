/*
 * @Description:
 * @Autor: z22968
 * @Date: 2021-03-19 16:30:06
 * @LastEditors: z22968
 * @LastEditTime: 2021-07-08 13:59:39
 */
import axios from 'axios'
// import { MessageBox, Message } from 'element-ui'
import { Dialog, Toast } from 'vant'
import store from '@/store'
import { getToken, setToken } from '@/utils/auth'

// create an axios instance
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // url = base url + request url
  // withCredentials: true, // send cookies when cross-domain requests
  timeout: 25000 // request timeout
})

// request interceptor
service.interceptors.request.use(
  config => {
    // do something before request is sent
    const token = getToken()
    config.headers['Content-Type'] = 'application/json;charset=UTF-8'
    if (token) {
      // let each request carry token
      // ['X-Token'] is a custom headers key
      // please modify it according to the actual situation
      config.headers['Authorization'] = token
    }
    return config
  },
  error => {
    // do something with request error
    console.log(error) // for debug
    return Promise.reject(error)
  }
)

// response interceptor
service.interceptors.response.use(
  /**
   * If you want to get http information such as headers or status
   * Please return  response => response
  */

  /**
   * Determine the request status by custom code
   * Here is just an example
   * You can also judge the status by HTTP Status Code
   */
  response => {
    const res = response.data
    const refreshedToken = res.refreshedToken
    // if the custom code is not 20000, it is judged as an error.

    if (refreshedToken !== null && refreshedToken !== undefined && refreshedToken !== '') {
      console.log('refreshedToken')
      setToken(refreshedToken)
    }

    // if the custom code is not 20000, it is judged as an error.
    if (res.resultCode !== 200) {
      if (res.msg && (res.msg === '存在会议室已占有或不可用' || res.msg === '会议室已被占用' || res.msg === '会议不存在')) {
        console.log('异常信息：' + JSON.stringify(res))
      } else {
        Toast({
          message: `响应异常-${res.resultCode}`,
          type: 'fail',
          duration: 5 * 1000
        })
      }

      // 50008: Illegal token; 50012: Other clients logged in; 50014: Token expired;
      if (res.resultCode === 401 || res.resultCode === '401') {
        // to re-login
        // Dialog.confirm({
        //   title: 'Confirm logout',
        //   message: 'You have been logged out, you can cancel to stay on this page, or log in again',
        //   confirmButtonText: 'Re-Login',
        //   cancelButtonText: 'Cancel'
        // }).then(() => {
        // token过期
        store.dispatch('user/resetToken').then(() => {
          Toast({
            message: '长时间未操作，即将为您自动刷新！',
            type: 'fail',
            duration: 5 * 1000,
            onClose: () => {
              location.reload()
            }
          })
          // window.close()
        })
        // })
      }
      return Promise.reject(JSON.stringify(res))
    } else {
      return res
    }
  },
  error => {
    console.log('err' + error) // for debug
    Toast({
      message: error.message,
      type: 'fail',
      duration: 5 * 1000
    })
    return Promise.reject(error)
  }
)

export default service
