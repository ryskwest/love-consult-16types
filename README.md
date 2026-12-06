# 16タイプ恋愛相談

自分と好きな人の16タイプを選び、恋の悩みを入力すると、傾向を踏まえたアドバイスが返るWebサイト。
現在は**画面と入力処理のみ**で、結果はダミーデータです(API未接続)。

## 起動

```bash
npm install
npm run dev
```

http://localhost:3000 をスマホ幅(375px前後)で開いて確認してください。

## 構成

```
app/
  layout.tsx            フォント(Zen Maru Gothic)・メタ情報
  page.tsx              トップページ
  globals.css
components/
  ConsultationFlow.tsx  入力4ステップ → 読み込み → 結果 の画面遷移と状態管理
  TypeGrid.tsx          16タイプのボタン(4グループで色分け)
  ResultView.tsx        結果画面(「タイプはあくまで傾向です。個人差があります」を表示)
lib/
  types.ts              タイプ・状況・入力/結果の型、500文字の上限
  consult.ts            requestAdvice() ← ここがダミー。API接続の差し替え口
```

## API接続するときは

`lib/consult.ts` の `requestAdvice()` の中身を `fetch("/api/consult", ...)` などに置き換え、
返り値を `Advice` 型(`lib/types.ts`)に合わせれば、画面側の変更は不要です。
`isDummy: false` を返すと、結果画面下部の「ダミーです」の注記が消えます。
APIキーはサーバー側(Route Handler)だけに置いてください。
