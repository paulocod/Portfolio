import { notAfterToday } from './notAfterToday'

export const modifiedDate = (
  post: { date: string; updatedAt?: string },
  today: Date = new Date(),
): string => notAfterToday(post.updatedAt ?? post.date, today)
