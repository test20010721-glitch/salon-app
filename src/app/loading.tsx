export default function Loading() {
  return (
    <div className="md:ml-60 flex items-center justify-center min-h-[70vh]">
      <div className="flex items-center gap-3 text-warm-400">
        <div className="w-6 h-6 border-2 border-warm-200 border-t-brand-400 rounded-full animate-spin" />
        <span className="text-sm font-medium">読み込み中...</span>
      </div>
    </div>
  )
}
