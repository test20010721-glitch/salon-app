import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, isToday, isFuture, isPast } from 'date-fns'
import { ja } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** YYYY-MM-DD → M月d日(E) */
export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'M月d日(E)', { locale: ja })
  } catch {
    return dateStr
  }
}

/** YYYY-MM-DD → M/d */
export function formatDateShort(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'M/d', { locale: ja })
  } catch {
    return dateStr
  }
}

/** HH:MM:SS → HH:MM */
export function formatTime(timeStr: string): string {
  return timeStr.substring(0, 5)
}

/** 今日の日付文字列 YYYY-MM-DD */
export function getTodayString(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

/** ステータスの日本語ラベル */
export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    booked: '予約済',
    done: '完了',
    canceled: 'キャンセル',
  }
  return map[status] ?? status
}

/** ステータスの背景・文字色クラス */
export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    booked: 'bg-brand-100 text-brand-700',
    done: 'bg-green-100 text-green-700',
    canceled: 'bg-warm-100 text-warm-500',
  }
  return map[status] ?? 'bg-warm-100 text-warm-600'
}

/** 日付が今日かどうか */
export function isDateToday(dateStr: string): boolean {
  try {
    return isToday(parseISO(dateStr))
  } catch {
    return false
  }
}

/** 日付が未来かどうか */
export function isDateFuture(dateStr: string): boolean {
  try {
    return isFuture(parseISO(dateStr))
  } catch {
    return false
  }
}

/** 日付が過去かどうか */
export function isDatePast(dateStr: string): boolean {
  try {
    return isPast(parseISO(dateStr))
  } catch {
    return false
  }
}
