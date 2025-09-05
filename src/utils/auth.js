/*
 * @Description:
 * @Autor: z22968
 * @Date: 2021-03-10 14:09:13
 * @LastEditors: z22968
 * @LastEditTime: 2021-07-08 13:40:30
 */
import Cookies from 'js-cookie'

const TokenKey = 'smartscreen_token'
const AgentIdKey = 'smartscreen_agentId'
const LoginTypeKey = 'smartscreen_logintype'
const WechatCodeKey = 'smartscreen_wechatCode'

export function getToken() {
  return Cookies.get(TokenKey)
}

export function setToken(token) {
  return Cookies.set(TokenKey, token)
}

export function removeToken() {
  return Cookies.remove(TokenKey)
}

export function getWechatCode() {
  return Cookies.get(WechatCodeKey)
}

export function setWechatCode(wechatCode) {
  return Cookies.set(WechatCodeKey, wechatCode)
}

export function removeWechatCode() {
  return Cookies.remove(WechatCodeKey)
}

export function getAgentId() {
  return Cookies.get(AgentIdKey)
}

export function setAgentId(agentId) {
  return Cookies.set(AgentIdKey, agentId)
}

export function removeAgentId() {
  return Cookies.remove(AgentIdKey)
}

export function getLoginType() {
  return Cookies.get(LoginTypeKey)
}

export function setLoginType(agentId) {
  return Cookies.set(LoginTypeKey, agentId)
}

export function removeLoginType() {
  return Cookies.remove(LoginTypeKey)
}

