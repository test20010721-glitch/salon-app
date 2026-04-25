-- ============================
-- 個人サロン予約管理アプリ
-- Supabase スキーマ定義
-- ============================

-- 顧客テーブル
CREATE TABLE IF NOT EXISTS customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 予約テーブル
CREATE TABLE IF NOT EXISTS reservations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'done', 'canceled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date, time)  -- 同時間帯の重複予約防止
);

-- インデックス
CREATE INDEX IF NOT EXISTS idx_reservations_date ON reservations(date);
CREATE INDEX IF NOT EXISTS idx_reservations_customer_id ON reservations(customer_id);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(status);

-- RLS (Row Level Security) は開発中は無効化
ALTER TABLE customers DISABLE ROW LEVEL SECURITY;
ALTER TABLE reservations DISABLE ROW LEVEL SECURITY;

-- サンプルデータ
INSERT INTO customers (name, note) VALUES
  ('田中 花子', '腰痛持ち。施術は60分。'),
  ('鈴木 一郎', '毎月第2土曜に来店。'),
  ('佐藤 美咲', '初回割引適用済み。')
ON CONFLICT DO NOTHING;
