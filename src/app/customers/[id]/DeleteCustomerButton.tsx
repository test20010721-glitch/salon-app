'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Trash2, AlertTriangle, X } from 'lucide-react'

export default function DeleteCustomerButton({
  customerId,
  customerName,
}: {
  customerId: string
  customerName: string
}) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    setLoading(true)
    const { error } = await supabase.from('customers').delete().eq('id', customerId)
    setLoading(false)

    if (error) {
      toast.error('削除に失敗しました')
      return
    }

    toast.success(`${customerName}さんを削除しました`)
    router.push('/customers')
    router.refresh()
  }

  if (!showConfirm) {
    return (
      <button
        onClick={() => setShowConfirm(true)}
        className="flex items-center gap-1.5 text-sm text-warm-400 hover:text-red-500 transition-colors px-3 py-2 rounded-xl hover:bg-red-50"
      >
        <Trash2 size={15} />
        削除
      </button>
    )
  }

  return (
    <>
      {/* オーバーレイ */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={() => setShowConfirm(false)}
      />

      {/* 確認ダイアログ */}
      <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-sm z-50">
        <div className="card p-6">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <AlertTriangle size={18} className="text-red-500" />
            </div>
            <div>
              <h2 className="font-bold text-warm-800 text-base">顧客を削除しますか？</h2>
              <p className="text-sm text-warm-500 mt-1">
                <span className="font-medium text-warm-700">{customerName}</span>
                さんと関連する予約データもすべて削除されます。この操作は取り消せません。
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowConfirm(false)}
              className="btn-secondary flex-1 flex items-center justify-center gap-1.5"
            >
              <X size={15} />
              キャンセル
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white font-medium rounded-xl px-5 py-3 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Trash2 size={15} />
              {loading ? '削除中...' : '削除する'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
