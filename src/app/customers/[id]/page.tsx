import { supabase, type ReservationWithCustomer } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar } from 'lucide-react'
import { formatDate, formatTime } from '@/lib/utils'
import EditCustomerForm from './EditCustomerForm'
import StatusUpdateButton from '@/components/StatusUpdateButton'
import DeleteCustomerButton from './DeleteCustomerButton'

async function getCustomerWithReservations(id: string) {
  const [customerRes, reservationsRes] = await Promise.all([
    supabase.from('customers').select('*').eq('id', id).single(),
    supabase
      .from('reservations')
      .select('*')
      .eq('customer_id', id)
      .order('date', { ascending: false })
      .order('time', { ascending: false }),
  ])

  if (customerRes.error || !customerRes.data) return null

  return {
    customer: customerRes.data,
    reservations: reservationsRes.data || [],
  }
}

export default async function CustomerDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const result = await getCustomerWithReservations(params.id)
  if (!result) notFound()

  const { customer, reservations } = result
  const visitCount = reservations.filter((r: ReservationWithCustomer) => r.status === 'done').length
  const upcomingCount = reservations.filter((r: ReservationWithCustomer) => r.status === 'booked').length
  const canceledCount = reservations.filter((r: ReservationWithCustomer) => r.status === 'canceled').length

  return (
    <div className="">
      <div className="page-container">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/customers" className="btn-ghost flex items-center gap-1 text-sm -ml-2">
            <ArrowLeft size={16} />
            顧客一覧
          </Link>
          <DeleteCustomerButton customerId={customer.id} customerName={customer.name} />
        </div>

        {/* 顧客プロフィールカード */}
        <div className="card p-5 mb-5">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
              <span className="text-brand-600 font-bold text-xl">
                {customer.name.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-warm-800">{customer.name}</h1>
              <p className="text-xs text-warm-400 mt-0.5">
                登録日: {formatDate(customer.created_at.split('T')[0])}
              </p>
            </div>
          </div>

          {/* 統計 */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-brand-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-brand-500">{visitCount}</p>
              <p className="text-xs text-warm-500 mt-0.5">来店回数</p>
            </div>
            <div className="bg-warm-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-warm-600">{upcomingCount}</p>
              <p className="text-xs text-warm-500 mt-0.5">予約中</p>
            </div>
            <div className="bg-warm-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-warm-400">{canceledCount}</p>
              <p className="text-xs text-warm-500 mt-0.5">キャンセル</p>
            </div>
          </div>

          <EditCustomerForm customer={customer} />
        </div>

        {/* 予約履歴 */}
        <section>
          <h2 className="section-title flex items-center gap-2">
            <Calendar size={18} className="text-brand-400" />
            予約履歴
            <span className="text-sm font-normal text-warm-400">({reservations.length}件)</span>
          </h2>

          {reservations.length === 0 ? (
            <div className="card p-8 text-center text-warm-400">
              <p className="text-sm">まだ予約がありません</p>
            </div>
          ) : (
            <div className="space-y-2">
              {reservations.map((r: ReservationWithCustomer, i: number) => (
                <div
                  key={r.id}
                  className="card p-4 flex items-center gap-3 animate-slide-up"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-warm-700">{formatDate(r.date)}</p>
                    <p className="text-xs text-brand-500 font-medium mt-0.5">{formatTime(r.time)}</p>
                  </div>
                  <StatusUpdateButton
                    reservationId={r.id}
                    currentStatus={r.status}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 予約作成ボタン */}
        <div className="mt-5">
          <Link
            href={`/reservations/new?customer_id=${customer.id}`}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <Calendar size={18} />
            この顧客の予約を作成
          </Link>
        </div>
      </div>
    </div>
  )
}
