import Cookies from 'js-cookie'

const AgentIdKey = 'smartscreen_agentId'
// const TenantCodeKey = 'smartscreen_tenantCode'

const getDefaultState = () => {
  return {
    agentid: getAgentId,
    // tenantCode: getTenantCode,
    wxjsconfiged: false
  }
}

const state = getDefaultState()

const mutations = {
  SET_AGENTID: (state, value) => {
    // eslint-disable-next-line no-prototype-builtins
    setAgentId(value)
  },
  REMOVE_AGENTID: (state) => {
    // eslint-disable-next-line no-prototype-builtins
    removeAgentId()
  },
  // SET_TENANTCODE: (state, value) => {
  //   // eslint-disable-next-line no-prototype-builtins
  //   setTenantCode(value)
  // },
  // REMOVE_TENANTCODE: (state) => {
  //   // eslint-disable-next-line no-prototype-builtins
  //   removeTenantCode()
  // },
  CHANGE_WXJSCONFIGED: (state, value) => {
    // eslint-disable-next-line no-prototype-builtins
    state.wxjsconfiged = value
  }
}

const actions = {

}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}

function getAgentId() {
  return Cookies.get(AgentIdKey)
}

function setAgentId(agentId) {
  return Cookies.set(AgentIdKey, agentId)
}

function removeAgentId() {
  return Cookies.remove(AgentIdKey)
}

// function getTenantCode() {
//   return Cookies.get(TenantCodeKey)
// }

// function setTenantCode(tenantCode) {
//   return Cookies.set(TenantCodeKey, tenantCode)
// }

// function removeTenantCode() {
//   return Cookies.remove(TenantCodeKey)
// }
