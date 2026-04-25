'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase, type ReservationWithCustomer, type ReservationStatus } from '@/lib/supabase'
import { formatTime, getTodayString } from '@/lib/utils'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import StatusUpdateButton from '@/components/StatusUpdateButton'
import { format, addDays, parseISO } from 'date-fns'
import { ja } from 'date-fns/locale'

export default function ReservationsPage() {
  const [date, setDate] = useState(getTodayString())
  const [reservations, setReservations] = useState<ReservationWithCustomer[]>([])
  const [loading, setLoading] = useState(true)

  const fetchReservations = useCallback(async (d: string) => {
    setLoading(true)
    const { data } = await supabase
      .from('reservations')
      .select('*, customers(*)')
      .eq('date', d)
      .order('time')
    setReservations((data || []) as ReservationWithCustomer[])
    setLoading(false)
  }, [])

  useEffect(() => { fetchReservations(date) }, [date, fetchReservations])

  const handleStatusChange = useCallback((id: string, newStatus: ReservationStatus) => {
    setReservations(prev =>
      prev.map(r => r.id === id ? { ...r, status: newStatus } : r)
    )
  }, [])

  const changeDate = (delta: number) => {
    const next = format(addDays(parseISO(date), delta), 'yyyy-MM-dd')
    setDate(next)
  }

  const isToday = date === getTodayString()
  const dateLabel = format(parseISO(date), 'M月d日(E)', { locale: ja })
  const active = reservations.filter(r => r.status !== 'canceled')
  const canceled = reservations.filter(r => r.status === 'canceled')

  return (
    <div className="">
      <div className="page-container">

        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-warm-800">予約一覧</h1>
          <Link href={`/reservations/new?date=${date}`} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} />
            予約追加
          </Link>
        </div>

        {/* ③ 日付ナビ：w-0 min-w-0 で中央テキストがはみ出さないよう制御 */}
        <div className="card p-4 mb-5">
          <div className="flex items-center gap-1">
            <button onClick={() => changeDate(-1)} className="btn-ghost p-2 rounded-xl flex-shrink-0">
              <ChevronLeft size={20} />
            </button>
            <div className="flex-1 min-w-0 text-center">
              <p className="font-bold text-warm-800 truncate">{dateLabel}</p>
              {isToday && (
                <span className="text-xs bg-brand-100 text-brand-600 px-2 py-0.5 rounded-full font-medium">
                  今日
                </span>
              )}
            </div>
            <button onClick={() => changeDate(1)} className="btn-ghost p-2 rounded-xl flex-shrink-0">
              <ChevronRight size={20} />
            </button>
          </div>

          {/* ③ date inputをblock幅で収める */}
          <div className="mt-3 border-t border-warm-100 pt-3">
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="input text-sm py-2 w-full"
            />
          </div>

          {!isToday && (
            <button
              onClick={() => setDate(getTodayString())}
              className="mt-2 w-full text-sm text-brand-500 hover:text-brand-600 py-1 transition-colors"
            >
              今日に戻る
            </button>
          )}
        </div>

        {/* 予約リスト */}
        {loading ? (
          <div className="card p-10 text-center">
            <div className="w-6 h-6 border-2 border-warm-200 border-t-brand-400 rounded-full animate-spin mx-auto" />
            <p className="text-sm text-warm-400 mt-3">読み込み中...</p>
          </div>
        ) : reservations.length === 0 ? (
          <div className="card p-10 text-center text-warm-400">
            <p className="text-3xl mb-3">📅</p>
            <p className="text-sm font-medium">この日の予約はありません</p>
            <Link href={`/reservations/new?date=${date}`} className="mt-3 inline-block text-sm text-brand-500 underline">
              予約を追加する
            </Link>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <section className="mb-5">
                <h2 className="section-title">
                  予約 <span className="text-sm font-normal text-warm-400">({active.length}件)</span>
                </h2>
                <div className="space-y-2">
                  {active.map((r, i) => (
                    <div
                      key={r.id}
                      className="card p-4 flex items-center gap-3 animate-slide-up"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div className="w-14 text-center flex-shrink-0">
                        <span className="text-lg font-bold text-brand-500">{formatTime(r.time)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/customers/${r.customer_id}`} className="font-medium text-warm-800 hover:text-brand-500 transition-colors block truncate">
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
              </section>
            )}

            {canceled.length > 0 && (
              <section>
                <h2 className="section-title text-warm-400">
                  キャンセル済み <span className="text-sm font-normal">({canceled.length}件)</span>
                </h2>
                <div className="space-y-2">
                  {canceled.map((r, i) => (
                    <div
                      key={r.id}
                      className="card p-4 flex items-center gap-3 opacity-50 animate-slide-up"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div className="w-14 text-center flex-shrink-0">
                        <span className="text-base font-bold text-warm-400 line-through">{formatTime(r.time)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-warm-400 truncate line-through">{r.customers?.name}</p>
                      </div>
                      <StatusUpdateButton
                        reservationId={r.id}
                        currentStatus={r.status}
                        onStatusChange={(s) => handleStatusChange(r.id, s)}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}
