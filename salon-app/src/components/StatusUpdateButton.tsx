'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Check, X, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { type ReservationStatus } from '@/lib/supabase'

type Props = {
  reservationId: string
  currentStatus: ReservationStatus
  onStatusChange?: (newStatus: ReservationStatus) => void
}

const STATUS_OPTIONS: {
  value: ReservationStatus
  label: string
  icon: React.ElementType
  color: string
}[] = [
  { value: 'booked',   label: '予約済',     icon: RotateCcw, color: 'text-brand-600 bg-brand-50 border-brand-200 hover:bg-brand-100' },
  { value: 'done',     label: '完了',       icon: Check,     color: 'text-green-600 bg-green-50 border-green-200 hover:bg-green-100' },
  { value: 'canceled', label: 'キャンセル', icon: X,         color: 'text-warm-500 bg-warm-50 border-warm-200 hover:bg-warm-100' },
]

export default function StatusUpdateButton({
  reservationId,
  currentStatus,
  onStatusChange,
}: Props) {
  const [status, setStatus] = useState<ReservationStatus>(currentStatus)
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  const handleUpdate = async (newStatus: ReservationStatus) => {
    if (newStatus === status) { setIsOpen(false); return }

    setLoading(true)
    const { error } = await supabase
      .from('reservations')
      .update({ status: newStatus })
      .eq('id', reservationId)
    setLoading(false)
    setIsOpen(false)

    if (error) { toast.error('更新に失敗しました'); return }

    const label = STATUS_OPTIONS.find(s => s.value === newStatus)?.label
    toast.success(`「${label}」に変更しました`)
    setStatus(newStatus)

    // 呼び出し元に通知（client page用）
    if (onStatusChange) {
      onStatusChange(newStatus)
    } else {
      // Server Component の場合は router.refresh() でSSRデータを更新
      router.refresh()
    }
  }

  const current = STATUS_OPTIONS.find(s => s.value === status)!

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        disabled={loading}
        className={cn(
          'text-xs px-2.5 py-1 rounded-full font-medium border transition-all flex-shrink-0',
          current.color
        )}
      >
        {loading ? '...' : current.label}
      </button>
    )
  }

  return (
    <div className="flex items-center gap-1 flex-wrap justify-end">
      {STATUS_OPTIONS.filter(s => s.value !== status).map(opt => {
        const Icon = opt.icon
        return (
          <button
            key={opt.value}
            onClick={() => handleUpdate(opt.value)}
            disabled={loading}
            className={cn(
              'text-xs px-2.5 py-1 rounded-full font-medium border flex items-center gap-1 transition-all',
              opt.color
            )}
          >
            <Icon size={11} />
            {opt.label}
          </button>
        )
      })}
      <button
        onClick={() => setIsOpen(false)}
        className="text-xs px-2 py-1 rounded-full text-warm-400 hover:bg-warm-100"
      >
        <X size={12} />
      </button>
    </div>
  )
}
