import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="md:ml-60 flex items-center justify-center min-h-[70vh]">
      <div className="text-center px-4">
        <p className="text-6xl mb-4">🔍</p>
        <h1 className="text-2xl font-bold text-warm-800 mb-2">ページが見つかりません</h1>
        <p className="text-warm-400 mb-6">お探しのページは存在しないか、削除されました。</p>
        <Link href="/" className="btn-primary inline-flex">
          ホームに戻る
        </Link>
      </div>
    </div>
  )
}
