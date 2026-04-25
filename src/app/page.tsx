'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase, getAvailableSlots, type ReservationWithCustomer, type ReservationStatus } from '@/lib/supabase'
import { formatDate, formatTime, getTodayString } from '@/lib/utils'
import Link from 'next/link'
import { Plus, Clock, User, ChevronRight } from 'lucide-react'
import StatusUpdateButton from '@/components/StatusUpdateButton'

export default function HomePage() {
  const today = getTodayString()
  const todayFormatted = formatDate(today)

  const [reservations, setReservations] = useState<ReservationWithCustomer[]>([])
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    const { data, error } = await supabase
      .from('reservations')
      .select('*, customers(*)')
      .eq('date', today)
      .order('time')

    if (error) { setLoading(false); return }

    const all = (data || []) as ReservationWithCustomer[]
    setReservations(all)

    const active = all.filter(r => r.status !== 'canceled')
    const booked = active.map(r => r.time.substring(0, 5))
    setAvailableSlots(getAvailableSlots(booked))
    setLoading(false)
  }, [today])

  useEffect(() => { fetchData() }, [fetchData])

  const handleStatusChange = useCallback((id: string, newStatus: ReservationStatus) => {
    setReservations(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, status: newStatus } : r)
      const active = updated.filter(r => r.status !== 'canceled')
      const booked = active.map(r => r.time.substring(0, 5))
      setAvailableSlots(getAvailableSlots(booked))
      return updated
    })
  }, [])

  const activeReservations = reservations.filter(r => r.status !== 'canceled')

  return (
    <div className="">
      <div className="page-container">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-warm-800">本日の予定</h1>
            <p className="text-sm text-warm-400 mt-0.5">{todayFormatted}</p>
          </div>
          <Link href="/reservations/new" className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} />
            予約追加
          </Link>
        </div>

        {/* 今日の予約 */}
        <section className="mb-6">
          <h2 className="section-title flex items-center gap-2">
            <User size={18} className="text-brand-400" />
            今日の予約
            <span className="text-sm font-normal text-warm-400">
              ({activeReservations.length}件)
            </span>
          </h2>

          {loading ? (
            <div className="card p-8 text-center">
              <div className="w-6 h-6 border-2 border-warm-200 border-t-brand-400 rounded-full animate-spin mx-auto" />
            </div>
          ) : activeReservations.length === 0 ? (
            <div className="card p-8 text-center text-warm-400">
              <p className="text-4xl mb-3">🌸</p>
              <p className="text-sm font-medium">今日の予約はありません</p>
              <Link href="/reservations/new" className="mt-3 inline-block text-sm text-brand-500 underline">
                予約を追加する
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {reservations.map((r, i) => (
                <div
                  key={r.id}
                  className="card p-4 flex items-center gap-3 animate-slide-up"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="flex-shrink-0 w-14 text-center">
                    <span className="text-lg font-bold text-brand-500">
                      {formatTime(r.time)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/customers/${r.customer_id}`}
                      className="font-medium text-warm-800 hover:text-brand-500 transition-colors truncate block"
                    >
                      {r.customers?.name}
                    </Link>
                    {r.customers?.note && (
                      <p className="text-xs text-warm-400 truncate mt-0.5">{r.customers.note}</p>
                    )}
                  </div>
                  <StatusUpdateButton
                    reservationId={r.id}
                    currentStatus={r.status}
                    onStatusChange={(s) => handleStatusChange(r.id, s)}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 今日の空き時間 */}
        <section>
          <h2 className="section-title flex items-center gap-2">
            <Clock size={18} className="text-brand-400" />
            今日の空き時間
            <span className="text-sm font-normal text-warm-400">
              ({availableSlots.length}枠)
            </span>
          </h2>

          <div className="card p-4">
            {availableSlots.length === 0 ? (
              <p className="text-center text-warm-400 text-sm py-4">
                本日は満席です 🎉
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {availableSlots.map(slot => (
                  <Link
                    key={slot}
                    href={`/reservations/new?date=${today}&time=${slot}`}
                    className="bg-brand-50 text-brand-600 hover:bg-brand-100 border border-brand-200
                               rounded-lg px-3 py-2 text-sm font-medium transition-colors active:scale-95"
                  >
                    {slot}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 text-right">
            <Link
              href="/calendar"
              className="text-sm text-brand-500 hover:text-brand-600 flex items-center gap-1 justify-end"
            >
              月間の空き時間を確認
              <ChevronRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
