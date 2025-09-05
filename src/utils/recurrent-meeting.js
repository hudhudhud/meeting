/**
 * @param {Date} startTime 开始时间
 * @param {Number} days 间隔多少天
 * @param {Number} count 生产多少次会议
 * @returns {String} 周期性会议结束日期-按天
 */
export function getEndDateByDays(startTime, days, count) {
  var endDate = new Date(startTime)
  endDate = endDate.setDate(endDate.getDate() + Number((count - 1) * days))
  return endDate
}
/**
 * @param {Date} startTime 开始时间
 * @param {Number} weeks 间隔多少个星期
 * @param {Number} selectWeeks 重复星期
 * @param {Number} count 生产多少次会议
 * @returns {String} 周期性会议结束日期-按星期
 */
export function getEndDateByWeeks(startTime, weeks, selectWeeks, count) {
  var endDate = new Date(startTime)
  count = count - 1
  while (count > 0) {
    endDate = new Date(endDate).setDate(new Date(endDate).getDate() + Number(1))
    const weekDay = getWeekDayByDate(endDate)
    const selects = selectWeeks.filter(item => item === weekDay)
    if (selects.length > 0) {
      count = count - 1
    }
    if (weekDay === 'Sunday') {
      endDate = new Date(endDate).setDate(new Date(endDate).getDate() + Number((weeks - 1) * 7))
    }
  }
  return endDate
}

function getWeekDayByDate(date) {
  const dayOfWeek = new Date(date).getDay()
  let weekDay
  switch (dayOfWeek) {
    case 0:
      weekDay = 'Sunday'
      break
    case 1:
      weekDay = 'Monday'
      break
    case 2:
      weekDay = 'Tuesday'
      break
    case 3:
      weekDay = 'Wednesday'
      break
    case 4:
      weekDay = 'Thursday'
      break
    case 5:
      weekDay = 'Friday'
      break
    case 6:
      weekDay = 'Saturday'
      break
  }
  return weekDay
}

/**
 * @param {Date} startTime 开始时间
 * @param {Number} months 间隔多少月
 * @param {Number} date 一个月中的哪一天重复
 * @param {Number} count 生产多少次会议
 * @returns {String} 周期性会议结束日期-按月天
 */
export function getEndDateByMonthDays(startTime, months, date, count) {
  var endDate = new Date(startTime)
  endDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1)
  count = count - 1
  while (count > 0) {
    endDate = new Date(endDate).setMonth(new Date(endDate).getMonth() + Number(months))
    endDate = new Date(endDate)
    const daysInMonth = new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0).getDate()
    if (Number(daysInMonth) >= Number(date)) {
      count = count - 1
    }
  }
  return new Date(endDate.getFullYear() + '/' + (endDate.getMonth() + 1) + '/' + date)
}

/**
 * @param {Date} startTime 开始时间
 * @param {Number} months 间隔多少月
 * @param {Number} weekNum 第几个星期
 * @param {Number} weekDay 星期几
 * @param {Number} count 生产多少次会议
 * @returns {String} 周期性会议结束日期-按月星期
 */
export function getEndDateByMonthWeeks(startTime, months, weekNum, weekDay, count) {
  console.log('startTime:' + startTime + ' months:' + months + ' weekNum:' + weekNum + ' weekDay:' + weekDay + ' count:' + count)
  var endDate = new Date(startTime)
  endDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1)
  count = count - 1
  var weekDate
  while (count > 0) {
    endDate = new Date(endDate).setMonth(new Date(endDate).getMonth() + Number(months))
    endDate = new Date(endDate)
    weekDate = getWeekdaysInMonth(endDate.getFullYear(), endDate.getMonth() + 1, weekDay, weekNum)
    if (weekDate !== '') {
      count--
    }
  }
  return new Date(weekDate)
}

function getWeekdaysInMonth(year, month, weekDay, weekNum) {
  var count = 0
  var date = new Date(year, month - 1, 1)
  var weekDate = ''
  while (date.getMonth() === month - 1) {
    if (date.getDay() === weekDay) {
      count++
      if (count === weekNum) {
        weekDate = date
        break
      }
    }
    date.setDate(date.getDate() + 1)
  }
  return weekDate
}

/**
 * @param {Date} startTime 开始时间
 * @param {Date} endTime 结束时间
 * @param {Number} days 间隔多少天
 * @returns {count} 返回会议场次-按天
 */
export function getMeetingCountByDays(startTime, endTime, days) {
  var count = 0
  for (let i = startTime.getTime(); i <= endTime.getTime(); i += 24 * 3600 * 1000 * days) {
    count++
  }
  return count
}

/**
 * @param {Date} startTime 开始时间
 * @param {Date} endTime 结束时间
 * @param {Number} weeks 间隔多少星期
 * @param {Number} selectWeeks 重复星期
 * @returns {count} 返回会议场次-按星期
 */
export function getMeetingCountByWeeks(startTime, endTime, weeks, selectWeeks) {
  let count = 0
  let i = startTime.getTime()
  const end = endTime.getTime()
  while (i <= end) {
    const weekDay = getWeekDayByDate(i)
    const selects = selectWeeks.filter(item => item === weekDay)
    if (selects.length > 0) {
      count++
    }
    if (weekDay === 'Sunday') {
      i += 24 * 3600 * 1000 * (weeks - 1) * 7
    }
    i += 24 * 3600 * 1000
  }
  return count
}

/**
 * @param {Date} startTime 开始时间
 * @param {Date} endTime 结束时间
 * @param {Number} months 间隔多少月
 * @param {Number} date 一个月中的哪一天重复
 * @returns {String} 返回会议场次-按月天
 */
export function getMeetingCountByMonthDays(startTime, endTime, months, date) {
  let count = 0
  let i = new Date(startTime)
  i = new Date(i.getFullYear(), i.getMonth(), 1)
  const end = new Date(endTime)
  while (i <= end) {
    const daysInMonth = new Date(i.getFullYear(), i.getMonth() + 1, 0).getDate()
    if (Number(daysInMonth) >= Number(date)) {
      count++
    }
    i = i.setMonth(i.getMonth() + Number(months))
    i = new Date(i)
  }
  return count
}

/**
 * @param {Date} startTime 开始时间
 * @param {Date} endTime 结束时间
 * @param {Number} months 间隔多少月
 * @param {Number} weekNum 第几个星期
 * @param {Number} weekDay 星期几
 * @returns {String} 返回会议场次-按月星期
 */
export function getMeetingCountByMonthWeeks(startTime, endTime, months, weekNum, weekDay) {
  let count = 0
  let i = new Date(startTime)
  i = new Date(i.getFullYear(), i.getMonth(), 1)
  const end = new Date(endTime)
  while (i <= end) {
    const weekDate = getWeekdaysInMonth(i.getFullYear(), i.getMonth() + 1, weekDay, weekNum)
    if (weekDate !== '' && weekDate < end) {
      count++
    }
    i = i.setMonth(i.getMonth() + Number(months))
    i = new Date(i)
  }
  return count
}
