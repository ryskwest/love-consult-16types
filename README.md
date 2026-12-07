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
  api/consult/route.ts  サーバー側でAnthropic APIを呼ぶ(入力検証・500文字チェック・レート制限・JSONの検証)
  terms/page.tsx        利用規約(雛形)
  privacy/page.tsx      プライバシーポリシー(雛形)
  layout.tsx            フォント(Zen Maru Gothic)・メタ情報
  page.tsx              トップページ
  globals.css
components/
  ConsultationFlow.tsx  入力4ステップ → 読み込み → 結果/エラー の画面遷移と状態管理
  TypeGrid.tsx          16タイプのボタン(4グループで色分け)
  SafetyNotice.tsx      自傷・深刻な被害がうかがえるときの相談窓口の案内
  LegalPage.tsx         規約ページ共通のレイアウト
  ResultView.tsx        結果画面(「タイプはあくまで傾向です。個人差があります」を表示)
lib/
  systemPrompt.ts       システムプロンプトと、モデルに渡す入力の整形
  consult.ts            /api/consult を呼ぶクライアント側の関数とエラー文言
  safety.ts             相談文のキーワードチェック(ブラウザ内のみ)と、AIの判断との統合
  hotlines.ts           相談窓口の電話番号一覧
  siteInfo.ts           運営者名・連絡先・制定日・サイトURL
public/
  og-image.png          SNSシェア用の画像(1200×630)
  types.ts              タイプ・状況・入力/結果・エラーコードの型、500文字の上限
```

## 返答の形式

AIにはJSONだけを返させ、サーバー側で形を検証します。結果画面のカードと対応するキーは次のとおりです。

| キー | 表示 |
| --- | --- |
| `partnerTendency` | 相手の傾向 |
| `combination` | 二人の組み合わせで起きやすいこと |
| `approach`(3つ) | おすすめの伝え方・距離の縮め方 |
| `avoid`(2〜3つ) | 避けたほうがいいこと |
| `messages`(2パターン) | 送るメッセージ例(コピーボタン付き) |
| `todayStep` | 今日の一歩 |
| `safetyConcern` | 窓口案内が必要か(`none` / `self_harm` / `abuse` / `both`)。結果画面の最上部の案内に使う |

読み取れない場合は `invalid_response` として、画面にエラーと再試行ボタンを出します。
形式を変えるときは `lib/systemPrompt.ts`・`lib/types.ts`(`Advice`)・`app/api/consult/route.ts`(`toAdvice()`)・`components/ResultView.tsx` を揃えて直してください。

## 公開前チェックリスト

1. **`lib/siteInfo.ts` の【】を書き換える**(運営者名・連絡先・制定日)。規約ページにそのまま表示されます。
2. **規約・ポリシーは雛形です**。実際の運用(使うサービス、保存の有無)と合っているか確認し、必要なら専門家に見てもらってください。
3. **`lib/hotlines.ts` の電話番号**が最新か、各窓口の公式サイトで確認してください(以後も定期的に)。
4. **Netlify の環境変数**に `ANTHROPIC_API_KEY` を設定し、再デプロイします。
5. **Netlify の「Visitor access」(SSOログインや合言葉)を外します**。残っていると、他の人が開けず、SNSのOGP画像も取得されません。
6. 独自ドメインを使う場合は、環境変数 `NEXT_PUBLIC_SITE_URL` にそのURL(例: `https://example.com`)を設定します。未設定のときは Netlify の `URL` が使われます。
7. Anthropic コンソールで、APIの利用上限(Spend limit)を設定します。

## 対策の仕組み

- **レート制限**: 同じIPから1時間に5回まで(`lib/types.ts` の `RATE_LIMIT_PER_HOUR`)。IPと時刻はサーバーのメモリ上だけに置きます。サーバーレス環境ではインスタンスごとに別のメモリなので、完全な制限ではありません。厳密にするなら Netlify Blobs などの共有の保存先に置き換えてください。上流のAPIが失敗したときは回数を戻します。
- **相談内容を残さない**: `route.ts` は相談内容をログに出さず(記録するのはステータスコードとエラー種別だけ)、応答に `Cache-Control: no-store` を付けます。ブラウザにも保存しません。`console.log` などに相談内容を渡す変更は入れないでください。
- **窓口の案内**: AIが返す `safetyConcern` と、`lib/safety.ts` のキーワードチェックのどちらかが検知したら、結果画面の最上部に窓口を表示します。通信に失敗した画面でも、キーワードで検知できたときは表示します。どちらも完全ではありません。
- **OGP**: `app/layout.tsx` でタイトル・説明・画像を設定しています。画像を差し替えるときは `public/og-image.png`(1200×630)を置き換えます。
