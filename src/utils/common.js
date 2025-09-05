export const roomCapacity = [
  { max: 8, label: '小会议室' },
  { max: 20, label: '中会议室' },
  { max: 100, label: '大会议室' },
  { max: 200, label: '超大会议室' }
]

export function mapEqpmtImgs(item) {
  switch (item.name) {
    case '新华三云屏':
      if (item.status === 'normal') {
        return equipmentImgs['智慧屏开']
      } else {
        return equipmentImgs['智慧屏关']
      }
    case '扩音系统':return equipmentImgs['扩音系统']
    case '会议白板':return equipmentImgs['会议白板']
    case '会议系统':return equipmentImgs['会议系统']
    case '计算机':return equipmentImgs['计算机']
    case '可视电话':return equipmentImgs['可视电话']
    case '投影仪':
    case '投影系统':return equipmentImgs['投影系统']
    case '路由器':return equipmentImgs['路由器']
    case '瘦终端':return equipmentImgs['瘦终端']
    case '电视机':return equipmentImgs['电视机']
    case '设备':
    default:
      return equipmentImgs['默认']
  }
}

export const equipmentImgs = genEquipmentImgs()

function genEquipmentImgs() {
  const equipmentImgs = {}
  equipmentImgs['智慧屏开'] = 'icon-magichub_50'
  equipmentImgs['智慧屏关'] = 'icon-magichub_off_50'
  equipmentImgs['扩音系统'] = 'icon-audio_50'
  equipmentImgs['会议白板'] = 'icon-board_50'
  equipmentImgs['默认'] = 'icon-default_50'
  equipmentImgs['会议系统'] = 'icon-meeting_50'
  equipmentImgs['计算机'] = 'icon-pc_50'
  equipmentImgs['可视电话'] = 'icon-phone_50'
  equipmentImgs['投影系统'] = 'icon-projector_50'
  equipmentImgs['路由器'] = 'icon-router_50'
  equipmentImgs['瘦终端'] = 'icon-terminal_50'
  equipmentImgs['电视机'] = 'icon-tv_50'
  return equipmentImgs
}

export const equipmentIcons = genEquipmentIcons()

function genEquipmentIcons() {
  const equipmentIcons = {}
  equipmentIcons['智慧屏开'] = 'icon-magichub_15'
  equipmentIcons['智慧屏关'] = 'icon-magichub_off_15'
  equipmentIcons['扩音系统'] = 'icon-audio_15'
  equipmentIcons['会议白板'] = 'icon-board_15'
  equipmentIcons['默认'] = 'icon-default_15'
  equipmentIcons['会议系统'] = 'icon-meeting_15'
  equipmentIcons['计算机'] = 'icon-pc_15'
  equipmentIcons['可视电话'] = 'icon-phone_15'
  equipmentIcons['投影系统'] = 'icon-projector_15'
  equipmentIcons['路由器'] = 'icon-router_15'
  equipmentIcons['瘦终端'] = 'icon-terminal_15'
  equipmentIcons['电视机'] = 'icon-tv_15'
  return equipmentIcons
}

export function mapEqpmtIcons(item) {
  switch (item.name) {
    case '新华三云屏':
      if (item.status === 'normal') {
        return equipmentIcons['智慧屏开']
      } else {
        return equipmentIcons['智慧屏关']
      }
    case '扩音系统':return equipmentIcons['扩音系统']
    case '会议白板':return equipmentIcons['会议白板']
    case '会议系统':return equipmentIcons['会议系统']
    case '计算机':return equipmentIcons['计算机']
    case '可视电话':return equipmentIcons['可视电话']
    case '投影仪':
    case '投影系统':return equipmentIcons['投影系统']
    case '路由器':return equipmentIcons['路由器']
    case '瘦终端':return equipmentIcons['瘦终端']
    case '电视机':return equipmentIcons['电视机']
    case '设备':
    default:
      return equipmentIcons['默认']
  }
}

export const allowedSuffixs = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'vsd', 'vsdx', 'rtf', 'jpg', 'jpeg', 'png', 'bmp', 'svg', 'tif', 'tiff', 'gif', 'txt', 'md', 'json', 'html', 'js', 'css', 'jsp', 'ftl', 'asp', 'aspx', 'xml', 'csv', 'ini', 'conf', 'config', 'resx', 'properties', 'yml', 'yaml', 'sh', 'bat', 'sql', 'c', 'cpp', 'h', 'hpp', 'cs', 'py', 'java', 'groovy', 'scala', 'go', 'kt', 'php', 'm', 'mm', 'swift']
/**
 *
 * @param {文件名} fileSuffix
 */
export function isAllowedFileType(fileName) {
  const regStr = '\\.(' + allowedSuffixs.join('|') + ')$'
  // const reg = /\.(doc|docx|xls|xlsx|ppt|pptx|vsd|vsdx|rtf|jpg|jpeg|png|bmp|svg|tif|tiff|gif|txt|md|json|html|js|css|jsp|ftl|asp|aspx|xml|csv|ini|conf|config|resx|properties|yml|yaml|sh|bat|sql|c|cpp|h|hpp|cs|py|java|groovy|scala|go|kt|php|m|mm|swift)$/g
  const reg = new RegExp(regStr, 'g')
  return reg.test(fileName)
}
/**
 * 文件状态
 */
export const fileStates = {
  UPLOADING: '上传中',
  UPLOAD_FAILED: '上传失败',
  UPLOADED_SUCCESS: '上传成功',
  WAIT_CONVERT: '等待转换',
  UN_SUPPORT_CONVERT: '不支持转换',
  CONVERTING: '转换中',
  CONVERT_FAILED: '转换失败',
  CONVERT_SUCCESS: '转换完成'
}
export const longMeetingPowerRoles = ['管理员', '会议室管理员', '会议室接口人', '系统管理员', '企业管理员']
export const longMeetingReserveRoles = ['管理员', '系统管理员', '企业管理员'] //可提前30预定会议
