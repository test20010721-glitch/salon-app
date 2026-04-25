export default function LoadingSpinner({ text = '読み込み中...' }: { text?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-warm-400">
      <div className="w-5 h-5 border-2 border-warm-200 border-t-brand-400 rounded-full animate-spin" />
      <span className="text-sm">{text}</span>
    </div>
  )
}
