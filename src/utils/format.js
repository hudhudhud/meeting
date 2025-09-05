export function timeFormat(timeStamp, fmt) {
  // "yyyy-MM-dd hh:mm:ss.S" ==> 2019-07-02 08:09:04.423
  // "yyyy-M-d h:m:s.S"  ==> 2019-7-2 8:9:4.18
  const o = {
    'M+': timeStamp.getMonth() + 1,
    'd+': timeStamp.getDate(),
    'h+': timeStamp.getHours(),
    'm+': timeStamp.getMinutes(),
    's+': timeStamp.getSeconds(),
    'q+': Math.floor((timeStamp.getMonth() + 3) / 3), // 季度
    'S': timeStamp.getMilliseconds()
  }
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, (timeStamp.getFullYear() + '').substr(4 - RegExp.$1.length))
  }

  for (var k in o) {
    if (new RegExp('(' + k + ')').test(fmt)) {
      fmt = fmt.replace(RegExp.$1, (RegExp.$1.length === 1) ? (o[k]) : (('00' + o[k]).substr(('' + o[k]).length)))
    }
  }
  return fmt
}

/**
 * @param {Number} secondValue
 * @returns {String} time 秒转时间
 */
export function secondToTimer(secondValue) {
  let time = ''
  let hour = 0
  let minute = 0
  let second = 0
  const h = Math.floor(secondValue / 60 / 60)
  hour = h >= 60 || h >= 10 ? h : '0' + h
  const m = Math.floor(secondValue / 60 % 60)
  minute = m >= 60 || m >= 10 ? m : '0' + m
  const s = Math.floor(secondValue % 60)
  second = s >= 10 ? s : '0' + s
  time = hour + ':' + minute + ':' + second
  return time
}
