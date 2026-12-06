# 16タイプ恋愛相談

自分と好きな人の16タイプを選び、恋の悩みを入力すると、傾向を踏まえたアドバイスが返るWebサイト。
サーバー側(`app/api/consult/route.ts`)から Anthropic API を呼び出します。

## 起動

```bash
npm install
cp .env.example .env.local   # APIキーを入れる
npm run dev
```

`.env.local` に `ANTHROPIC_API_KEY` を設定してください(`.env.local` は Git に入りません)。
使うモデルは `ANTHROPIC_MODEL` で切り替えられます。

### Netlify で動かすとき

Site configuration → Environment variables に `ANTHROPIC_API_KEY`(必須)と
`ANTHROPIC_MODEL`(任意)を追加して、再デプロイします。`NEXT_PUBLIC_` は付けないでください。

http://localhost:3000 をスマホ幅(375px前後)で開いて確認してください。

## 構成

```
app/
  api/consult/route.ts  サーバー側でAnthropic APIを呼ぶ(入力検証・500文字チェック・JSONの検証)
  layout.tsx            フォント(Zen Maru Gothic)・メタ情報
  page.tsx              トップページ
  globals.css
components/
  ConsultationFlow.tsx  入力4ステップ → 読み込み → 結果/エラー の画面遷移と状態管理
  TypeGrid.tsx          16タイプのボタン(4グループで色分け)
  ResultView.tsx        結果画面(「タイプはあくまで傾向です。個人差があります」を表示)
lib/
  systemPrompt.ts       システムプロンプトと、モデルに渡す入力の整形
  consult.ts            /api/consult を呼ぶクライアント側の関数とエラー文言
  types.ts              タイプ・状況・入力/結果・エラーコードの型、500文字の上限
```

## 返答の形式

AIにはJSONだけを返させ、サーバー側で形を検証します(`summary` / `myTendency` /
`partnerTendency` / `actions`(3件)/ `sampleMessage` / `closing`)。
読み取れない場合は `invalid_response` として、画面にエラーと再試行ボタンを出します。
形式を変えるときは `lib/systemPrompt.ts` と `app/api/consult/route.ts` の `toAdvice()` を揃えて直してください。
