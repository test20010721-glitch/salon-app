'use client'

import { useState } from 'react'
import { type Customer } from '@/lib/supabase'
import Link from 'next/link'
import { Search, ChevronRight, Users } from 'lucide-react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'

export default function CustomerListClient({ customers }: { customers: Customer[] }) {
  const [query, setQuery] = useState('')

  const filtered = query.trim()
    ? customers.filter(c =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.note?.toLowerCase().includes(query.toLowerCase())
      )
    : customers

  return (
    <>
      {/* 検索バー */}
      {customers.length > 0 && (
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-400" />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="名前・メモで検索..."
            className="input pl-10"
          />
        </div>
      )}

      {/* 顧客リスト */}
      {customers.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users size={28} className="text-brand-300" />
          </div>
          <p className="text-warm-500 mb-1">顧客が登録されていません</p>
          <p className="text-sm text-warm-400">右上のボタンから追加してください</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-8 text-center text-warm-400">
          <p className="text-sm">「{query}」に一致する顧客が見つかりません</p>
          <button
            onClick={() => setQuery('')}
            className="mt-2 text-sm text-brand-500 underline"
          >
            検索をリセット
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((customer, i) => (
            <Link
              key={customer.id}
              href={`/customers/${customer.id}`}
              className="card p-4 flex items-center gap-4 hover:border-brand-200 hover:shadow-md transition-all animate-slide-up block"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                <span className="text-brand-600 font-bold text-sm">
                  {customer.name.charAt(0)}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-warm-800">{customer.name}</p>
                {customer.note ? (
                  <p className="text-xs text-warm-400 truncate mt-0.5">{customer.note}</p>
                ) : (
                  <p className="text-xs text-warm-300 mt-0.5">メモなし</p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs text-warm-300">
                  {format(new Date(customer.created_at), 'M/d', { locale: ja })}
                </span>
                <ChevronRight size={16} className="text-warm-300" />
              </div>
            </Link>
          ))}

          {query && (
            <p className="text-center text-xs text-warm-400 pt-2">
              {filtered.length}件 / 全{customers.length}件
            </p>
          )}
        </div>
      )}
    </>
  )
}
