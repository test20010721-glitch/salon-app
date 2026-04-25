'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { Plus, X } from 'lucide-react'

type Props = {
  onAdded: () => void
}

export default function AddCustomerModal({ onAdded }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { toast.error('名前を入力してください'); return }

    setLoading(true)
    const { error } = await supabase.from('customers').insert({
      name: name.trim(),
      note: note.trim(),
    })
    setLoading(false)

    if (error) { toast.error('登録に失敗しました'); return }

    toast.success(`${name}さんを登録しました`)
    setIsOpen(false)
    setName('')
    setNote('')
    onAdded()
  }

  const close = () => setIsOpen(false)

  if (!isOpen) {
    return (
      <button onClick={() => setIsOpen(true)} className="btn-primary flex items-center gap-2 text-sm">
        <Plus size={16} />
        顧客追加
      </button>
    )
  }

  return (
    <>
      {/* ② オーバーレイ：flex で中央揃え */}
      <div
        className="fixed inset-0 bg-black/40 z-40 flex items-center justify-center p-4"
        onClick={close}
      >
        {/* モーダル本体：クリックが親に伝わらないようにする */}
        <div
          className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-slide-up"
          onClick={e => e.stopPropagation()}
        >
          {/* スマホでは画面下部から出る */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-warm-800">顧客を追加</h2>
              <button
                onClick={close}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-warm-100 text-warm-400"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">名前 *</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="田中 花子"
                  className="input"
                  autoFocus
                />
              </div>
              <div>
                <label className="label">メモ</label>
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="施術内容、注意事項など"
                  className="input resize-none"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={close} className="btn-secondary flex-1">
                  キャンセル
                </button>
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                  {loading ? '登録中...' : '登録する'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
