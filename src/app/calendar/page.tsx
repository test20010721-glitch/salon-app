'use client'

import { useState, useCallback } from 'react'
import { supabase, getAvailableSlots } from '@/lib/supabase'
import { getDaysInMonth, format, startOfMonth, getDay } from 'date-fns'
import { ja } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Download, Copy, Check } from 'lucide-react'
import { toast } from 'sonner'
import { getTodayString } from '@/lib/utils'

type DayData = {
  day: number
  dateStr: string
  slots: string[]
  isPast: boolean
  isToday: boolean
}

// カレンダーをSVGとして生成して画像保存する
function generateCalendarSVG(
  year: number,
  month: number,
  dayData: DayData[],
  firstDayOfWeek: number
): string {
  const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']
  const CELL_W = 90
  const CELL_H = 110
  const HEADER_H = 60
  const DAY_LABEL_H = 30
  const PADDING = 20

  const weeks = Math.ceil((firstDayOfWeek + dayData.length) / 7)
  const svgW = CELL_W * 7 + PADDING * 2
  const svgH = HEADER_H + DAY_LABEL_H + CELL_H * weeks + PADDING * 2

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" style="font-family:sans-serif;background:#faf9f7">`

  // タイトル
  svg += `<text x="${svgW / 2}" y="42" text-anchor="middle" font-size="20" font-weight="bold" fill="#46403a">${year}年${month}月 空き状況</text>`

  // 曜日ヘッダー
  DAY_LABELS.forEach((label, i) => {
    const x = PADDING + i * CELL_W + CELL_W / 2
    const y = HEADER_H + 20
    const color = i === 0 ? '#f87171' : i === 6 ? '#60a5fa' : '#7d7062'
    svg += `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" font-weight="bold" fill="${color}">${label}</text>`
  })

  // 各日のセル
  dayData.forEach((d) => {
    const index = firstDayOfWeek + d.day - 1
    const col = index % 7
    const row = Math.floor(index / 7)
    const x = PADDING + col * CELL_W
    const y = HEADER_H + DAY_LABEL_H + row * CELL_H

    const dow = col
    const isSun = dow === 0
    const isSat = dow === 6
    const opacity = d.isPast ? 0.3 : 1

    // セル背景
    const borderColor = d.isToday ? '#d4601e' : '#e6e0d8'
    const borderWidth = d.isToday ? 2 : 1
    const bgColor = d.isToday ? '#fdf4f0' : '#ffffff'
    svg += `<rect x="${x + 2}" y="${y + 2}" width="${CELL_W - 4}" height="${CELL_H - 4}" rx="10" ry="10" fill="${bgColor}" stroke="${borderColor}" stroke-width="${borderWidth}" opacity="${opacity}"/>`

    // 日付番号
    const numColor = d.isToday ? '#d4601e' : isSun ? '#f87171' : isSat ? '#60a5fa' : '#46403a'
    svg += `<text x="${x + CELL_W / 2}" y="${y + 22}" text-anchor="middle" font-size="14" font-weight="bold" fill="${numColor}" opacity="${opacity}">${d.day}</text>`

    // 空き時間スロット
    if (!d.isPast) {
      if (d.slots.length === 0) {
        svg += `<text x="${x + CELL_W / 2}" y="${y + 42}" text-anchor="middle" font-size="10" fill="#b8ac9c">満席</text>`
      } else {
        d.slots.slice(0, 4).forEach((s, si) => {
          const sy = y + 38 + si * 16
          svg += `<rect x="${x + 6}" y="${sy - 11}" width="${CELL_W - 12}" height="14" rx="3" fill="#fbe5d8"/>`
          svg += `<text x="${x + CELL_W / 2}" y="${sy}" text-anchor="middle" font-size="10" fill="#b34d18">${s}</text>`
        })
        if (d.slots.length > 4) {
          svg += `<text x="${x + CELL_W / 2}" y="${y + 38 + 4 * 16}" text-anchor="middle" font-size="10" fill="#9c8e7a">+${d.slots.length - 4}</text>`
        }
      }
    }
  })

  // フッター
  svg += `<text x="${svgW / 2}" y="${svgH - 8}" text-anchor="middle" font-size="11" fill="#b8ac9c">※過去の日付は非表示</text>`
  svg += `</svg>`
  return svg
}

export default function CalendarPage() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [dayData, setDayData] = useState<DayData[]>([])
  const [loading, setLoading] = useState(false)
  const [hasResult, setHasResult] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const today = getTodayString()

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12) }
    else setMonth(m => m - 1)
    setHasResult(false)
  }
  const nextMonth = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1) }
    else setMonth(m => m + 1)
    setHasResult(false)
  }

  const generate = useCallback(async () => {
    setLoading(true)
    setHasResult(false)
    const daysCount = getDaysInMonth(new Date(year, month - 1))
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(daysCount).padStart(2, '0')}`

    const { data, error } = await supabase
      .from('reservations')
      .select('date, time')
      .gte('date', startDate)
      .lte('date', endDate)
      .neq('status', 'canceled')

    setLoading(false)
    if (error) { toast.error('データの取得に失敗しました'); return }

    const byDate: Record<string, string[]> = {}
    for (const r of data || []) {
      if (!byDate[r.date]) byDate[r.date] = []
      byDate[r.date].push(r.time.substring(0, 5))
    }

    const results: DayData[] = []
    for (let d = 1; d <= daysCount; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const isPast = dateStr < today
      const isToday = dateStr === today
      const booked = byDate[dateStr] || []
      const slots = isPast ? [] : getAvailableSlots(booked)
      results.push({ day: d, dateStr, slots, isPast, isToday })
    }

    setDayData(results)
    setHasResult(true)
  }, [year, month, today])

  const firstDayOfWeek = getDay(startOfMonth(new Date(year, month - 1)))

  const rawText = hasResult
    ? `${month}月の空き状況です🌸\n\n` +
      dayData
        .filter(d => !d.isPast && d.slots.length > 0)
        .map(d => `${month}/${d.day}(${format(new Date(d.dateStr), 'E', { locale: ja })}) ${d.slots.join(', ')}`)
        .join('\n')
    : ''

  const handleCopy = async () => {
    await navigator.clipboard.writeText(rawText)
    setCopied(true)
    toast.success('コピーしました！')
    setTimeout(() => setCopied(false), 2000)
  }

  // SVGを生成してPNGとして保存
  const handleSaveImage = async () => {
    setSaving(true)
    try {
      const svgStr = generateCalendarSVG(year, month, dayData, firstDayOfWeek)
      const blob = new Blob([svgStr], { type: 'image/svg+xml' })
      const url = URL.createObjectURL(blob)
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width * 2
        canvas.height = img.height * 2
        const ctx = canvas.getContext('2d')!
        ctx.scale(2, 2)
        ctx.drawImage(img, 0, 0)
        URL.revokeObjectURL(url)
        const link = document.createElement('a')
        link.download = `salon-calendar-${year}-${month}.png`
        link.href = canvas.toDataURL('image/png')
        link.click()
        toast.success('画像を保存しました！')
        setSaving(false)
      }
      img.onerror = () => {
        toast.error('画像の保存に失敗しました')
        setSaving(false)
      }
      img.src = url
    } catch {
      toast.error('画像の保存に失敗しました')
      setSaving(false)
    }
  }

  const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']
  const weeks = Math.ceil((firstDayOfWeek + dayData.length) / 7)

  return (
    <div className="">
      <div className="page-container">
        <h1 className="text-2xl font-bold text-warm-800 mb-6">月間カレンダー</h1>

        {/* 月選択 */}
        <div className="card p-4 mb-5">
          <div className="flex items-center justify-between mb-4">
            <button onClick={prevMonth} className="btn-ghost p-2 rounded-xl">
              <ChevronLeft size={22} />
            </button>
            <p className="text-xl font-bold text-warm-800">{year}年{month}月</p>
            <button onClick={nextMonth} className="btn-ghost p-2 rounded-xl">
              <ChevronRight size={22} />
            </button>
          </div>
          <button
            onClick={generate}
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading
              ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />計算中...</>
              : '空き時間を表示'
            }
          </button>
        </div>

        {hasResult && (
          <>
            {/* グラフィカルカレンダー */}
            <div className="card overflow-hidden mb-4 animate-slide-up">
              <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <h2 className="font-bold text-warm-800">{year}年{month}月</h2>
                <button
                  onClick={handleSaveImage}
                  disabled={saving}
                  className="flex items-center gap-1.5 text-sm text-brand-500 hover:text-brand-600 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                >
                  <Download size={14} />
                  {saving ? '保存中...' : '画像保存'}
                </button>
              </div>

              {/* 画面表示用カレンダー（CSSグリッド） */}
              <div className="bg-warm-50 px-3 pb-4">
                <p className="text-center font-bold text-warm-700 py-3 text-sm">
                  {year}年{month}月 空き状況
                </p>

                {/* 曜日 */}
                <div className="grid grid-cols-7 mb-1">
                  {DAY_LABELS.map((d, i) => (
                    <div key={d} className={`text-center text-xs font-bold py-1 ${i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-warm-500'}`}>
                      {d}
                    </div>
                  ))}
                </div>

                {/* 全週を同じ行高さで描画 */}
                <div
                  className="grid grid-cols-7 gap-1"
                  style={{ gridTemplateRows: `repeat(${weeks}, 1fr)` }}
                >
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div key={`e-${i}`} className="rounded-xl bg-transparent" />
                  ))}

                  {dayData.map((d) => {
                    const dow = (firstDayOfWeek + d.day - 1) % 7
                    const isSun = dow === 0
                    const isSat = dow === 6
                    return (
                      <div
                        key={d.dateStr}
                        className={`rounded-xl border flex flex-col items-center py-1 px-0.5
                          ${d.isToday ? 'border-brand-400 bg-white shadow-sm' : 'border-warm-200 bg-white'}
                          ${d.isPast ? 'opacity-30' : ''}
                        `}
                        style={{ minHeight: '70px' }}
                      >
                        <p className={`text-xs font-bold mb-1 leading-none
                          ${d.isToday ? 'text-brand-500' : isSun ? 'text-red-400' : isSat ? 'text-blue-400' : 'text-warm-700'}`}>
                          {d.day}
                        </p>
                        <div className="flex flex-col gap-0.5 w-full px-0.5">
                          {!d.isPast && d.slots.length === 0 && (
                            <span className="text-center text-warm-300 leading-none" style={{ fontSize: '8px' }}>満席</span>
                          )}
                          {!d.isPast && d.slots.slice(0, 4).map(s => (
                            <span key={s} className="block text-center bg-brand-100 text-brand-600 rounded leading-tight" style={{ fontSize: '8px', padding: '1px 0' }}>
                              {s}
                            </span>
                          ))}
                          {!d.isPast && d.slots.length > 4 && (
                            <span className="text-center text-warm-400" style={{ fontSize: '8px' }}>+{d.slots.length - 4}</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <p className="text-center text-warm-400 mt-3" style={{ fontSize: '11px' }}>※過去の日付は非表示</p>
              </div>
            </div>

            {/* テキスト形式 */}
            <div className="card p-4 animate-slide-up">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-warm-800">テキスト形式</h2>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-sm text-brand-500 hover:text-brand-600 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'コピー済' : 'コピー'}
                </button>
              </div>
              <pre className="text-sm text-warm-700 whitespace-pre-wrap leading-relaxed font-sans bg-warm-50 rounded-xl p-3">
                {rawText}
              </pre>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
