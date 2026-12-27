// Daily goals follow the learner's local calendar, including near midnight.
export function studyDate(now = new Date()) {
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
