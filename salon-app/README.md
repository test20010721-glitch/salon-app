# SalonBook — 個人サロン向け予約・顧客管理アプリ

整体師・美容師などの個人事業主が、予約管理・顧客管理・LINE返信を効率化できる MVP アプリです。

---

## ✅ 実装済み機能

| 機能 | 説明 |
|---|---|
| **ホーム** | 今日の予約一覧 + 空き時間タップで即予約作成へ |
| **予約一覧** | 日付ナビで前後移動・日付直接入力・ステータス変更 |
| **予約作成** | 顧客選択 → 日付 → 空き枠グリッド（予約済は自動グレーアウト）|
| **重複防止** | DB UNIQUE制約 + エラーハンドリング |
| **ステータス管理** | 予約済 / 完了 / キャンセル をタップ切り替え（楽観的更新） |
| **顧客一覧** | 名前・メモでリアルタイム検索 |
| **顧客追加** | ボトムシートモーダルから追加 |
| **顧客詳細** | 来店回数・予約中・キャンセル数の統計 + 予約履歴 |
| **顧客編集** | 名前・メモをその場で編集 |
| **顧客削除** | 確認ダイアログ付き・関連予約もカスケード削除 |
| **月間カレンダー** | 月を選択して全日の空き時間を自動計算 + テキストコピー |
| **LINE返信（月間）** | 3種テンプレート × コピーボタン |
| **LINE返信（単日）** | 時間を個別に選択 → LINEバブル風プレビュー → コピー |
| **レスポンシブ** | SP: ボトムナビ / PC: サイドバー |
| **iPhone対応** | Safe Area・viewport対応 |

---

## 🚀 セットアップ（3ステップ）

### ① Supabaseの準備

1. [https://supabase.com](https://supabase.com) でプロジェクト作成
2. ダッシュボード左メニュー **SQL Editor** を開く
3. `supabase/schema.sql` の内容を貼り付けて **Run** をクリック

### ② 環境変数の設定

```bash
cp .env.local.example .env.local
```

`.env.local` を開いて編集：

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

> **取得場所**: Supabase ダッシュボード → **Settings** → **API**

### ③ 起動

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) を開いて完了！

---

## 📁 ディレクトリ構成

```
salon-app/
├── .env.local.example
├── next.config.js
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── supabase/
│   └── schema.sql                  ← SupabaseのSQL Editorで実行
└── src/
    ├── app/
    │   ├── layout.tsx               ← ルートレイアウト（ナビ・フォント・viewport）
    │   ├── page.tsx                 ← ホーム（今日の予約・空き時間）
    │   ├── loading.tsx              ← グローバルローディング
    │   ├── not-found.tsx            ← 404ページ
    │   ├── error.tsx                ← エラーバウンダリ
    │   ├── globals.css              ← TailwindCSS + カスタムスタイル
    │   ├── api/
    │   │   ├── reservations/route.ts ← 予約 CRUD API (GET/POST/PATCH/DELETE)
    │   │   └── customers/route.ts    ← 顧客 CRUD API (GET/POST/PATCH/DELETE)
    │   ├── reservations/
    │   │   ├── page.tsx              ← 予約一覧（日付ナビ付き）
    │   │   └── new/page.tsx          ← 予約作成フォーム
    │   ├── customers/
    │   │   ├── page.tsx              ← 顧客一覧（検索付き）
    │   │   ├── AddCustomerModal.tsx  ← 顧客追加ボトムシート
    │   │   ├── CustomerListClient.tsx ← 検索付きリスト（Client）
    │   │   └── [id]/
    │   │       ├── page.tsx           ← 顧客詳細・統計・来店履歴
    │   │       ├── EditCustomerForm.tsx ← インライン編集フォーム
    │   │       └── DeleteCustomerButton.tsx ← 削除確認ダイアログ
    │   ├── calendar/
    │   │   └── page.tsx              ← 月間カレンダー + LINE返信（月間）
    │   └── line/
    │       └── page.tsx              ← LINE返信専用ページ（単日）
    ├── components/
    │   ├── Navigation.tsx            ← ナビ（SP: ボトム / PC: サイドバー）
    │   ├── StatusUpdateButton.tsx    ← ステータス切り替えボタン（楽観的更新）
    │   ├── CustomerSearch.tsx        ← 顧客検索コンポーネント（汎用）
    │   └── LoadingSpinner.tsx        ← ローディング表示
    └── lib/
        ├── supabase.ts               ← Supabaseクライアント・型・営業時間定義
        └── utils.ts                  ← 日付・ステータス変換ユーティリティ
```

---

## ⚙️ カスタマイズ

### 営業時間を変更する

`src/lib/supabase.ts` の先頭定数を編集：

```ts
const START_HOUR = 10   // 開始時間（例: 9 に変更）
const END_HOUR   = 20   // 終了時間（例: 18 に変更）
```

### ステータスのラベル・色を変更する

`src/lib/utils.ts` の `getStatusLabel` / `getStatusColor` を編集

---

## 🌐 Vercelへのデプロイ

```bash
npx vercel
```

Vercel ダッシュボード → **Settings → Environment Variables** に以下を追加：

| 変数名 | 値 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | SupabaseプロジェクトのURL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabaseの anon key |

