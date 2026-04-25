'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Users, Calendar, MessageCircle, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'ホーム', icon: Home },
  { href: '/reservations', label: '予約', icon: BookOpen },
  { href: '/customers', label: '顧客', icon: Users },
  { href: '/calendar', label: 'カレンダー', icon: Calendar },
  { href: '/line', label: 'LINE', icon: MessageCircle },
]

export default function Navigation() {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <>
      {/* デスクトップ用サイドバー */}
      <aside className="hidden md:flex flex-col w-60 bg-white border-r border-warm-200 min-h-screen fixed left-0 top-0 z-30">
        <div className="px-6 py-6 border-b border-warm-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white text-base font-bold">S</span>
            </div>
            <div>
              <span className="font-bold text-warm-800 text-lg leading-none">SalonBook</span>
              <p className="text-[10px] text-warm-400 mt-0.5">予約・顧客管理</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 overflow-y-auto">
          {navItems.map(item => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-all text-sm',
                  active
                    ? 'bg-brand-50 text-brand-600 font-medium'
                    : 'text-warm-500 hover:bg-warm-50 hover:text-warm-800'
                )}
              >
                <Icon size={18} className={active ? 'text-brand-500' : ''} />
                <span>{item.label}</span>
                {item.href === '/line' && (
                  <span className="ml-auto text-[10px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded-full font-medium">
                    新
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        <div className="px-4 py-4 border-t border-warm-100">
          <p className="text-xs text-warm-300 text-center">SalonBook v1.0</p>
        </div>
      </aside>

      {/* デスクトップ用余白 */}
      <div className="hidden md:block w-60 flex-shrink-0" />

      {/* モバイル用ボトムナビ */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-warm-200 z-50">
        <div className="flex safe-area-pb">
          {navItems.map(item => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex-1 flex flex-col items-center gap-1 py-2.5 transition-colors relative',
                  active ? 'text-brand-500' : 'text-warm-400'
                )}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{item.label}</span>
                {active && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-brand-500 rounded-full" />
                )}
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
