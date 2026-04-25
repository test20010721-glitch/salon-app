import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET: 顧客一覧
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  if (id) {
    const { data, error } = await supabase
      .from('customers')
      .select('*, reservations(*)')
      .eq('id', id)
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
  }

  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('name')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST: 顧客作成
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, note } = body

  if (!name?.trim()) {
    return NextResponse.json({ error: '名前は必須です' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('customers')
    .insert({ name: name.trim(), note: note?.trim() || '' })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}

// PATCH: 顧客更新
export async function PATCH(req: NextRequest) {
  const body = await req.json()
  const { id, name, note } = body

  if (!id) return NextResponse.json({ error: 'IDが必要です' }, { status: 400 })
  if (!name?.trim()) return NextResponse.json({ error: '名前は必須です' }, { status: 400 })

  const { data, error } = await supabase
    .from('customers')
    .update({ name: name.trim(), note: note?.trim() || '' })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// DELETE: 顧客削除（関連予約もカスケード削除）
export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  if (!id) return NextResponse.json({ error: 'IDが必要です' }, { status: 400 })

  const { error } = await supabase.from('customers').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
