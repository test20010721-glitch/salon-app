'use client'

import { useState, useEffect } from 'react'
import { supabase, getAvailableSlots } from '@/lib/supabase'
import { getTodayString, formatDate } from '@/lib/utils'
import { Copy, Check, MessageCircle, RefreshCw, Save, Pencil, X } from 'lucide-react'
import { toast } from 'sonner'

const DEFAULT_TEMPLATES = [
  {
    id: 0,
    label: 'シンプル',
    prefix: 'ご予約ありがとうございます😊\n以下のお時間でご案内可能です。\n\n',
    suffix: '\n\nご希望のお時間をお知らせください。',
  },
  {
    id: 1,
    label: '日付入り',
    prefix: 'お問い合わせありがとうございます✨\n{date}のご予約可能なお時間をご案内いたします。\n\n',
    suffix: '\n\nご都合のよい番号をご返信ください😊',
  },
  {
    id: 2,
    label: 'やわらか',
    prefix: 'ご連絡ありがとうございます🌸\n現在ご案内できるお時間はこちらです。\n\n',
    suffix: '\n\nご予約はお早めにどうぞ！',
  },
]

const STORAGE_KEY = 'salon_line_templates'

type Template = {
  id: number
  label: string
  prefix: string
  suffix: string
}

function loadTemplates(): Template[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return DEFAULT_TEMPLATES
}

function saveTemplates(templates: Template[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
  } catch {}
}

export default function LinePage() {
  const [date, setDate] = useState(getTodayString())
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [selectedSlots, setSelectedSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [templateId, setTemplateId] = useState(0)
  const [templates, setTemplates] = useState<Template[]>(DEFAULT_TEMPLATES)
  const [copied, setCopied] = useState(false)

  // テンプレート編集
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editPrefix, setEditPrefix] = useState('')
  const [editSuffix, setEditSuffix] = useState('')
  const [editLabel, setEditLabel] = useState('')

  useEffect(() => {
    setTemplates(loadTemplates())
  }, [])

  const fetchSlots = async (d: string) => {
    setLoading(true)
    const { data } = await supabase
      .from('reservations')
      .select('time')
      .eq('date', d)
      .neq('status', 'canceled')
    const booked = (data || []).map((r: { time: string }) => r.time.substring(0, 5))
    const available = getAvailableSlots(booked)
    setAvailableSlots(available)
    setSelectedSlots(available)
    setLoading(false)
  }

  useEffect(() => { fetchSlots(date) }, [date])

  const toggleSlot = (slot: string) => {
    setSelectedSlots(prev =>
      prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot].sort()
    )
  }

  const buildText = () => {
    const tmpl = templates.find(t => t.id === templateId) ?? templates[0]
    const dateLabel = formatDate(date)
    const slotLines = selectedSlots
      .map((s, i) => `${'①②③④⑤⑥⑦⑧⑨⑩'[i] ?? `${i + 1}.`} ${s}`)
      .join('\n')
    return (tmpl.prefix.replace('{date}', dateLabel)) + slotLines + tmpl.suffix
  }

  const handleCopy = async () => {
    if (selectedSlots.length === 0) { toast.error('時間を選択してください'); return }
    await navigator.clipboard.writeText(buildText())
    setCopied(true)
    toast.success('コピーしました！')
    setTimeout(() => setCopied(false), 2000)
  }

  // 編集開始
  const startEdit = (tmpl: Template) => {
    setEditingId(tmpl.id)
    setEditLabel(tmpl.label)
    setEditPrefix(tmpl.prefix)
    setEditSuffix(tmpl.suffix)
  }

  // 編集保存
  const saveEdit = () => {
    const updated = templates.map(t =>
      t.id === editingId ? { ...t, label: editLabel, prefix: editPrefix, suffix: editSuffix } : t
    )
    setTemplates(updated)
    saveTemplates(updated)
    setEditingId(null)
    toast.success('テンプレートを保存しました')
  }

  // リセット
  const resetTemplate = (id: number) => {
    const def = DEFAULT_TEMPLATES.find(t => t.id === id)
    if (!def) return
    const updated = templates.map(t => t.id === id ? { ...def } : t)
    setTemplates(updated)
    saveTemplates(updated)
    toast.success('デフォルトに戻しました')
  }

  const currentTemplate = templates.find(t => t.id === templateId) ?? templates[0]

  return (
    <div className="">
      <div className="page-container">
        <div className="flex items-center gap-2 mb-6">
          <MessageCircle size={22} className="text-green-500" />
          <h1 className="text-2xl font-bold text-warm-800">LINE返信サポート</h1>
        </div>

        {/* STEP 1: 日付 */}
        <div className="card p-4 mb-4">
          <p className="text-xs font-bold text-warm-400 uppercase tracking-wider mb-2">STEP 1 — 日付を選択</p>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input w-full" />
        </div>

        {/* STEP 2: 時間選択 */}
        <div className="card p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold text-warm-400 uppercase tracking-wider">STEP 2 — 案内する時間を選択</p>
            <button onClick={() => fetchSlots(date)} className="text-xs text-brand-500 flex items-center gap-1">
              <RefreshCw size={12} />更新
            </button>
          </div>
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-4 text-warm-400 text-sm">
              <div className="w-4 h-4 border-2 border-warm-200 border-t-brand-400 rounded-full animate-spin" />読み込み中...
            </div>
          ) : availableSlots.length === 0 ? (
            <p className="text-center py-4 text-warm-500 text-sm">この日は空き時間がありません</p>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {availableSlots.map(slot => (
                  <button
                    key={slot}
                    onClick={() => toggleSlot(slot)}
                    className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                      selectedSlots.includes(slot)
                        ? 'bg-green-500 text-white border-green-500'
                        : 'bg-white text-warm-400 border-warm-200'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setSelectedSlots(availableSlots)} className="text-xs text-brand-500 border border-brand-200 rounded-lg px-3 py-1.5">全て選択</button>
                <button onClick={() => setSelectedSlots([])} className="text-xs text-warm-500 border border-warm-200 rounded-lg px-3 py-1.5">全解除</button>
                <span className="ml-auto text-xs text-warm-400 self-center">{selectedSlots.length}枠選択中</span>
              </div>
            </>
          )}
        </div>

        {/* STEP 3: テンプレート選択 */}
        <div className="card p-4 mb-4">
          <p className="text-xs font-bold text-warm-400 uppercase tracking-wider mb-3">STEP 3 — テンプレートを選択・編集</p>
          <div className="flex gap-2 mb-4">
            {templates.map(t => (
              <button
                key={t.id}
                onClick={() => setTemplateId(t.id)}
                className={`flex-1 text-sm py-2 rounded-xl border transition-all ${
                  templateId === t.id
                    ? 'bg-green-500 text-white border-green-500 font-medium'
                    : 'bg-white text-warm-600 border-warm-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* テンプレート編集UI */}
          {editingId === templateId ? (
            <div className="bg-warm-50 rounded-xl p-3 space-y-3">
              <div>
                <label className="label">タブ名</label>
                <input value={editLabel} onChange={e => setEditLabel(e.target.value)} className="input text-sm py-2" />
              </div>
              <div>
                <label className="label">冒頭文（{'{date}'}で日付が入ります）</label>
                <textarea value={editPrefix} onChange={e => setEditPrefix(e.target.value)} className="input resize-none text-sm" rows={3} />
              </div>
              <div>
                <label className="label">締めの文</label>
                <textarea value={editSuffix} onChange={e => setEditSuffix(e.target.value)} className="input resize-none text-sm" rows={2} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditingId(null)} className="btn-secondary flex-1 text-sm py-2 flex items-center justify-center gap-1"><X size={13} />キャンセル</button>
                <button onClick={saveEdit} className="btn-primary flex-1 text-sm py-2 flex items-center justify-center gap-1"><Save size={13} />保存する</button>
              </div>
              <button onClick={() => resetTemplate(templateId)} className="w-full text-xs text-warm-400 underline text-center pt-1">デフォルトに戻す</button>
            </div>
          ) : (
            <button
              onClick={() => startEdit(currentTemplate)}
              className="w-full flex items-center justify-center gap-1.5 text-sm text-warm-500 hover:text-warm-700 border border-warm-200 rounded-xl py-2 hover:bg-warm-50 transition-colors"
            >
              <Pencil size={13} />
              このテンプレートを編集
            </button>
          )}
        </div>

        {/* プレビュー + コピー */}
        {selectedSlots.length > 0 && (
          <div className="card p-4 animate-slide-up">
            <p className="text-xs font-bold text-warm-400 uppercase tracking-wider mb-3">プレビュー</p>
            <div className="bg-green-50 rounded-xl p-4 border border-green-100 mb-4">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-green-400 flex-shrink-0 mt-0.5" />
                <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-warm-700 leading-relaxed shadow-sm">
                  <pre className="whitespace-pre-wrap font-sans">{buildText()}</pre>
                </div>
              </div>
            </div>
            <button
              onClick={handleCopy}
              className={`w-full flex items-center justify-center gap-2 font-medium rounded-xl px-5 py-3.5 transition-all text-sm ${
                copied ? 'bg-warm-100 text-warm-600' : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {copied ? <><Check size={17} />コピーしました！</> : <><Copy size={17} />LINEにコピーする</>}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
