/*
 * @Description:
 * @Autor: z22968
 * @Date: 2021-03-08 19:56:29
 * @LastEditors: z22968
 * @LastEditTime: 2021-03-25 16:10:27
 */
import Cookies from 'js-cookie'

const WIDTH = 768 // refer to Bootstrap's responsive design

const state = {
  sidebar: {
    opened: Cookies.get('sidebarStatus') ? !!+Cookies.get('sidebarStatus') : true,
    withoutAnimation: false
  },
  device: 'PC'
}

const mutations = {
  TOGGLE_SIDEBAR: state => {
    state.sidebar.opened = !state.sidebar.opened
    state.sidebar.withoutAnimation = false
    if (state.sidebar.opened) {
      Cookies.set('sidebarStatus', 1)
    } else {
      Cookies.set('sidebarStatus', 0)
    }
  },
  CLOSE_SIDEBAR: (state, withoutAnimation) => {
    Cookies.set('sidebarStatus', 0)
    state.sidebar.opened = false
    state.sidebar.withoutAnimation = withoutAnimation
  },
  TOGGLE_DEVICE: (state, device) => {
    state.device = device
  }
}

const actions = {
  toggleSideBar({ commit }) {
    commit('TOGGLE_SIDEBAR')
  },
  closeSideBar({ commit }, { withoutAnimation }) {
    commit('CLOSE_SIDEBAR', withoutAnimation)
  },
  toggleDevice({ commit }, device) {
    commit('TOGGLE_DEVICE', device)
  },
  isMobile({ commit }) {
    return new Promise((resolve, reject) => {
      const rect = document.body.clientWidth
      // console.log(rect)
      commit('TOGGLE_DEVICE', 'mobile')
        resolve('mobile')
      if (rect <= WIDTH) {
        commit('TOGGLE_DEVICE', 'mobile')
        resolve('mobile')
      } else {
        commit('TOGGLE_DEVICE', 'PC')
        resolve('PC')
      }
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
