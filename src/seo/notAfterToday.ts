export const notAfterToday = (date: string, today: Date = new Date()): string => {
  const limit = today.toISOString().slice(0, 10)
  return date > limit ? limit : date
}
