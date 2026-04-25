'use client'

import { useState } from 'react'
import { supabase, type Customer } from '@/lib/supabase'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Pencil, Save, X } from 'lucide-react'

export default function EditCustomerForm({ customer }: { customer: Customer }) {
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(customer.name)
  const [note, setNote] = useState(customer.note || '')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('名前を入力してください')
      return
    }

    setLoading(true)
    const { error } = await supabase
      .from('customers')
      .update({ name: name.trim(), note: note.trim() })
      .eq('id', customer.id)

    setLoading(false)
    if (error) {
      toast.error('更新に失敗しました')
      return
    }

    toast.success('顧客情報を更新しました')
    setIsEditing(false)
    router.refresh()
  }

  if (!isEditing) {
    return (
      <div>
        <div className="flex items-center justify-between border-t border-warm-100 pt-3">
          <div className="flex items-center gap-2 text-warm-500 text-sm">
            <span className="text-warm-400">メモ:</span>
            <span>{customer.note || 'なし'}</span>
          </div>
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1.5 text-sm text-brand-500 hover:text-brand-600 touch-manipulation"
          >
            <Pencil size={14} />
            編集
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="border-t border-warm-100 pt-3 space-y-3">
      <div>
        <label className="label">名前</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          className="input"
        />
      </div>
      <div>
        <label className="label">メモ</label>
        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          className="input resize-none"
          rows={2}
        />
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => setIsEditing(false)}
          className="btn-secondary flex-1 flex items-center justify-center gap-1.5 text-sm"
        >
          <X size={14} />
          キャンセル
        </button>
        <button
          onClick={handleSave}
          disabled={loading}
          className="btn-primary flex-1 flex items-center justify-center gap-1.5 text-sm"
        >
          <Save size={14} />
          {loading ? '保存中...' : '保存する'}
        </button>
      </div>
    </div>
  )
}
