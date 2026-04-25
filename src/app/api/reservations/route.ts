import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET: 日付指定で予約一覧取得
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const date = searchParams.get('date')
  const customerId = searchParams.get('customer_id')

  let query = supabase
    .from('reservations')
    .select('*, customers(*)')
    .order('date')
    .order('time')

  if (date) {
    query = query.eq('date', date)
  }
  if (customerId) {
    query = query.eq('customer_id', customerId)
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST: 予約作成
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { customer_id, date, time, status = 'booked' } = body

  if (!customer_id || !date || !time) {
    return NextResponse.json({ error: '必須項目が不足しています' }, { status: 400 })
  }

  if (!['booked', 'done', 'canceled'].includes(status)) {
    return NextResponse.json({ error: '不正なステータスです' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('reservations')
    .insert({ customer_id, date, time, status })
    .select('*, customers(*)')
    .single()

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'その時間はすでに予約が入っています' }, { status: 409 })
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}

// PATCH: ステータス更新
export async function PATCH(req: NextRequest) {
  const body = await req.json()
  const { id, status } = body

  if (!id) {
    return NextResponse.json({ error: 'IDが必要です' }, { status: 400 })
  }

  if (!['booked', 'done', 'canceled'].includes(status)) {
    return NextResponse.json({ error: '不正なステータスです' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('reservations')
    .update({ status })
    .eq('id', id)
    .select('*, customers(*)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// DELETE: 予約削除
export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'IDが必要です' }, { status: 400 })
  }

  const { error } = await supabase.from('reservations').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
