import type { Metadata } from "next";
import LegalPage, { LegalSection } from "@/components/LegalPage";
import { CONTACT, OPERATOR_NAME, SITE_NAME } from "@/lib/siteInfo";
import { MAX_MESSAGE_LENGTH, RATE_LIMIT_PER_HOUR } from "@/lib/types";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
};

// ※ これは雛形です。公開前に内容を確認し、実際の運用(使うサービスや保存の有無)と
//   合っているかを必ず見直してください。必要に応じて専門家(弁護士など)にも見てもらってください。
export default function PrivacyPage() {
  return (
    <LegalPage
      title="プライバシーポリシー"
      other={{ href: "/terms", label: "利用規約を見る" }}
    >
      <LegalSection title="はじめに">
        <p>
          {OPERATOR_NAME}(以下「運営者」)は、「{SITE_NAME}」(以下「本サービス」)における、利用者の情報の取り扱いを、次のとおり定めます。
        </p>
      </LegalSection>

      <LegalSection title="1. 取得する情報">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>相談内容:</strong>
            利用者が選んだ自分と相手の16タイプ、状況、入力した相談文(最大{MAX_MESSAGE_LENGTH}文字)
          </li>
          <li>
            <strong>アクセス情報:</strong>
            IPアドレス、ブラウザの種類、アクセス日時、アクセス先のURLなど。本サービスを配信しているホスティング事業者(Netlify, Inc.)のサーバーに、自動的に記録されます。
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="2. 利用目的">
        <ul className="list-disc space-y-2 pl-5">
          <li>相談内容: AIがアドバイスを作るためだけに使います。</li>
          <li>
            アクセス情報: 本サービスの運営、不正利用の防止、障害の調査のために使います。
          </li>
          <li>
            IPアドレス: 利用回数の制限(1時間に{RATE_LIMIT_PER_HOUR}回まで)のために、サーバーのメモリ上で一時的に使います。ファイルやデータベースには保存せず、最長でも1時間で扱いを終えます。
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. 相談内容の取り扱い">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            運営者は、相談内容を本サービスのサーバーやデータベースに<strong>保存しません</strong>。また、サーバーのログにも<strong>出力しません</strong>。
          </li>
          <li>
            ブラウザにも保存しません。画面を閉じたり更新したりすると、入力した内容と結果は消えます。結果を残したいときは、利用者ご自身でコピーやメモをしてください。
          </li>
          <li>
            ただし、次項のとおり相談内容は外部のAIサービスに送信されます。そこでの取り扱いは、運営者が管理できるものではありません。
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. 外部サービスへの送信">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>AIサービス:</strong>
            アドバイスを作るため、相談内容(16タイプ、状況、相談文)を、Anthropic, PBC(米国)が提供するAPIに送信します。送信先での取り扱いは、同社の規約とプライバシーポリシーに従います。詳しくは同社の公開情報(
            <a
              href="https://www.anthropic.com/legal/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              Anthropic Privacy Policy
            </a>
            )をご確認ください。
          </li>
          <li>
            <strong>ホスティング:</strong>
            本サービスは、Netlify, Inc.(米国)のサービス上で提供しています。
          </li>
          <li>
            上記の送信先は日本国外にあります。運営者は、法令で認められる場合を除き、これら以外の第三者に利用者の情報を提供しません。
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Cookie・アクセス解析">
        <p>
          運営者は、本サービスにCookie、アクセス解析ツール、広告配信サービスを設置していません。今後設置する場合は、本ポリシーを更新してお知らせします。
        </p>
      </LegalSection>

      <LegalSection title="6. 個人情報を入力しないでください">
        <p>
          相談文には、あなたや相手の氏名・住所・電話番号・勤務先・SNSのアカウント名など、個人を特定できる情報を書かないでください。病気や障害、信仰など、特に慎重な扱いが必要な情報も、書かなくて大丈夫です。
        </p>
      </LegalSection>

      <LegalSection title="7. 安全管理">
        <p>
          本サービスとの通信は、暗号化(HTTPS)されます。APIキーなどの重要な設定は、サーバー側でのみ管理し、ブラウザには公開しません。
        </p>
      </LegalSection>

      <LegalSection title="8. 開示・訂正・削除などのご請求">
        <p>
          相談内容は保存していないため、後から特定したり、削除したりすることができません。アクセス情報などに関するお問い合わせは、下記の連絡先までご連絡ください。
        </p>
      </LegalSection>

      <LegalSection title="9. 未成年の方へ">
        <p>
          未成年の方は、保護者の方の理解のもとでご利用ください。
        </p>
      </LegalSection>

      <LegalSection title="10. 本ポリシーの変更">
        <p>
          運営者は、必要に応じて本ポリシーを変更します。変更後の内容は、本ページに掲載した時点から効力を持ちます。
        </p>
      </LegalSection>

      <LegalSection title="お問い合わせ">
        <p>運営者: {OPERATOR_NAME}</p>
        <p>連絡先: {CONTACT}</p>
      </LegalSection>
    </LegalPage>
  );
}
