'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="md:ml-60 flex items-center justify-center min-h-[70vh]">
      <div className="text-center px-4">
        <p className="text-6xl mb-4">⚠️</p>
        <h1 className="text-2xl font-bold text-warm-800 mb-2">エラーが発生しました</h1>
        <p className="text-warm-400 mb-6">
          {error.message || '予期しないエラーが発生しました。'}
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={reset} className="btn-primary">
            再試行
          </button>
          <Link href="/" className="btn-secondary">
            ホームへ
          </Link>
        </div>
      </div>
    </div>
  )
}
