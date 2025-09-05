const getters = {
  sidebar: state => state.app.sidebar,
  device: state => state.app.device,
  token: state => state.user.token,
  avatar: state => state.user.avatar,
  name: state => state.user.name,
  roles: state => state.user.roles,
  role: state => state.user.role,
  emailAccount: state => state.user.email, // 邮箱
  jobNum: state => state.user.jobNum,
  id: state => state.user.id,
  permission_routes: state => state.permission.routes,
  wxjsconfiged: state => state.wework.wxjsconfiged,
  agentid: state => state.wework.agentid
}
export default getters
