import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// =========================================
// 型定義
// =========================================

export type Customer = {
  id: string
  name: string
  note: string
  created_at: string
}

export type ReservationStatus = 'booked' | 'done' | 'canceled'

export type Reservation = {
  id: string
  customer_id: string
  date: string        // YYYY-MM-DD
  time: string        // HH:MM:SS
  status: ReservationStatus
  created_at: string
  customers?: Customer
}

export type ReservationWithCustomer = Reservation & {
  customers: Customer
}

// =========================================
// 営業時間設定 (10:00 〜 20:00 = 11枠)
// 変更する場合はここを編集してください
// =========================================
const START_HOUR = 10
const END_HOUR = 20  // この時間も含む (20:00 まで)
const SLOT_COUNT = END_HOUR - START_HOUR + 1

export const BUSINESS_HOURS: string[] = Array.from({ length: SLOT_COUNT }, (_, i) => {
  const hour = START_HOUR + i
  return `${String(hour).padStart(2, '0')}:00`
})

// =========================================
// ヘルパー関数
// =========================================

/**
 * 予約済み時間リストから空き時間を返す
 * @param bookedTimes - 予約済み時間の配列 (例: ["10:00", "13:00"])
 */
export function getAvailableSlots(bookedTimes: string[]): string[] {
  return BUSINESS_HOURS.filter(slot => !bookedTimes.includes(slot))
}

/**
 * 日付の予約済み時間をSupabaseから取得して空き枠を返す
 */
export async function fetchAvailableSlots(date: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('reservations')
    .select('time')
    .eq('date', date)
    .neq('status', 'canceled')

  if (error || !data) return BUSINESS_HOURS

  const booked = data.map((r: { time: string }) => r.time.substring(0, 5))
  return getAvailableSlots(booked)
}
