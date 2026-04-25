'use client'

import { useState, useEffect, Suspense } from 'react'
import { supabase, BUSINESS_HOURS, type Customer } from '@/lib/supabase'
import { toast } from 'sonner'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar } from 'lucide-react'
import { getTodayString } from '@/lib/utils'

function NewReservationForm() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [customers, setCustomers] = useState<Customer[]>([])
  const [bookedTimes, setBookedTimes] = useState<string[]>([])
  const [customerId, setCustomerId] = useState(searchParams.get('customer_id') || '')
  const [date, setDate] = useState(searchParams.get('date') || getTodayString())
  const [time, setTime] = useState(searchParams.get('time') || '')
  const [loading, setLoading] = useState(false)
  const [fetchingSlots, setFetchingSlots] = useState(false)

  useEffect(() => {
    supabase
      .from('customers')
      .select('*')
      .order('name')
      .then(({ data }) => {
        setCustomers(data || [])
      })
  }, [])

  useEffect(() => {
    if (!date) return
    setFetchingSlots(true)
    setTime('')
    supabase
      .from('reservations')
      .select('time')
      .eq('date', date)
      .neq('status', 'canceled')
      .then(({ data }) => {
        setBookedTimes((data || []).map((r: { time: string }) => r.time.substring(0, 5)))
        setFetchingSlots(false)
      })
  }, [date])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!customerId) { toast.error('顧客を選択してください'); return }
    if (!date) { toast.error('日付を選択してください'); return }
    if (!time) { toast.error('時間を選択してください'); return }

    setLoading(true)
    const { error } = await supabase.from('reservations').insert({
      customer_id: customerId,
      date,
      time: time + ':00',
      status: 'booked',
    })
    setLoading(false)

    if (error) {
      if (error.code === '23505') {
        toast.error('その時間はすでに予約が入っています')
      } else {
        toast.error('予約の作成に失敗しました')
      }
      return
    }

    toast.success('予約を作成しました🎉')
    router.push('/')
    router.refresh()
  }

  return (
    <div className="">
      <div className="page-container">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/" className="btn-ghost flex items-center gap-1 text-sm -ml-2">
            <ArrowLeft size={16} />
            戻る
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-warm-800 mb-6">予約を作成</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 顧客選択 */}
          <div>
            <label className="label">顧客 *</label>
            <select
              value={customerId}
              onChange={e => setCustomerId(e.target.value)}
              className="input"
            >
              <option value="">顧客を選択してください</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <p className="text-xs text-warm-400 mt-1.5">
              未登録の場合は先に{' '}
              <Link href="/customers" className="text-brand-500 underline">
                顧客を追加
              </Link>
              してください
            </p>
          </div>

          {/* 日付 */}
          <div>
            <label className="label">日付 *</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              min={getTodayString()}
              className="input"
            />
          </div>

          {/* 時間選択グリッド */}
          <div>
            <label className="label">
              時間 *
              {date && (
                <span className="ml-2 font-normal text-warm-400">
                  ({BUSINESS_HOURS.length - bookedTimes.length}枠空き)
                </span>
              )}
            </label>

            {fetchingSlots ? (
              <div className="card p-6 text-center">
                <div className="flex items-center justify-center gap-2 text-warm-400 text-sm">
                  <div className="w-4 h-4 border-2 border-warm-300 border-t-brand-400 rounded-full animate-spin" />
                  空き時間を確認中...
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {BUSINESS_HOURS.map(slot => {
                  const isBooked = bookedTimes.includes(slot)
                  const isSelected = time === slot
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isBooked}
                      onClick={() => setTime(slot)}
                      className={`
                        py-3 rounded-xl text-sm font-medium transition-all border
                        ${isBooked
                          ? 'bg-warm-100 text-warm-300 border-warm-100 cursor-not-allowed line-through'
                          : isSelected
                            ? 'bg-brand-500 text-white border-brand-500 shadow-sm scale-[1.02]'
                            : 'bg-white text-warm-700 border-warm-200 hover:border-brand-300 hover:text-brand-500 active:scale-95'
                        }
                      `}
                    >
                      {slot}
                    </button>
                  )
                })}
              </div>
            )}

            <div className="flex items-center gap-4 mt-2 text-xs text-warm-400">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 bg-brand-500 rounded-sm inline-block" />
                選択中
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 bg-warm-100 rounded-sm inline-block" />
                予約済
              </span>
            </div>
          </div>

          {/* 確定ボタン */}
          <div className="pt-2">
            {time && customerId && (
              <div className="card p-3 mb-4 bg-brand-50 border-brand-200 animate-slide-up">
                <p className="text-sm text-brand-700 font-medium text-center">
                  {customers.find(c => c.id === customerId)?.name} さん ／ {date} {time}
                </p>
              </div>
            )}
            <button
              type="submit"
              disabled={loading || !customerId || !date || !time}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <Calendar size={18} />
              {loading ? '作成中...' : '予約を確定する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function NewReservationPage() {
  return (
    <Suspense
      fallback={
        <div className="md:ml-60 page-container flex items-center justify-center py-24">
          <div className="w-6 h-6 border-2 border-warm-300 border-t-brand-400 rounded-full animate-spin" />
        </div>
      }
    >
      <NewReservationForm />
    </Suspense>
  )
}
