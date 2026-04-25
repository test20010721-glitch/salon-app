'use client'

import { useState, useEffect } from 'react'
import { supabase, type Customer } from '@/lib/supabase'
import { Search, X } from 'lucide-react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'

export default function CustomerSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    setLoading(true)
    const timer = setTimeout(async () => {
      const { data } = await supabase
        .from('customers')
        .select('*')
        .ilike('name', `%${query}%`)
        .order('name')
        .limit(10)
      setResults(data || [])
      setLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  if (!query) return null

  return (
    <div className="absolute top-full left-0 right-0 bg-white border border-warm-200 rounded-2xl shadow-lg z-20 mt-1 overflow-hidden">
      {loading ? (
        <div className="p-4 text-center text-sm text-warm-400">検索中...</div>
      ) : results.length === 0 ? (
        <div className="p-4 text-center text-sm text-warm-400">
          「{query}」に一致する顧客が見つかりません
        </div>
      ) : (
        <div>
          {results.map(c => (
            <Link
              key={c.id}
              href={`/customers/${c.id}`}
              onClick={() => setQuery('')}
              className="flex items-center gap-3 px-4 py-3 hover:bg-warm-50 border-b border-warm-100 last:border-0"
            >
              <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                <span className="text-brand-600 font-bold text-sm">{c.name.charAt(0)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-warm-800 text-sm">{c.name}</p>
                {c.note && <p className="text-xs text-warm-400 truncate">{c.note}</p>}
              </div>
              <ChevronRight size={14} className="text-warm-300 flex-shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
