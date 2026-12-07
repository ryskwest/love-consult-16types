import type { Metadata } from "next";
import LegalPage, { LegalSection } from "@/components/LegalPage";
import { CONTACT, OPERATOR_NAME, SITE_NAME } from "@/lib/siteInfo";
import { RATE_LIMIT_PER_HOUR } from "@/lib/types";

export const metadata: Metadata = {
  title: "利用規約",
};

// ※ これは雛形です。公開前に内容を確認し、必要に応じて専門家(弁護士など)に見てもらってください。
export default function TermsPage() {
  return (
    <LegalPage
      title="利用規約"
      other={{ href: "/privacy", label: "プライバシーポリシーを見る" }}
    >
      <LegalSection title="第1条(適用)">
        <p>
          この利用規約(以下「本規約」)は、{OPERATOR_NAME}(以下「運営者」)が提供する「{SITE_NAME}」(以下「本サービス」)の利用条件を定めるものです。本サービスを利用した時点で、本規約に同意したものとみなします。
        </p>
      </LegalSection>

      <LegalSection title="第2条(本サービスの内容と性質)">
        <p>
          本サービスは、利用者が選んだ「16タイプ」(性格のタイプ)の一般的な傾向をヒントに、AIが恋愛の悩みに対する参考情報を提供するものです。
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            16タイプはあくまで傾向を表すヒントであり、個人差があります。科学的な診断や、人の性格・相性を断定するものではありません。
          </li>
          <li>本サービスは、特定の性格診断の提供元とは関係がありません。</li>
          <li>
            本サービスの内容は、医療・心理・法律などの専門的な助言、診断、治療、カウンセリングではありません。
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="第3条(AIによる回答について)">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            回答はAIが自動で生成するため、内容が不正確・不適切・状況に合わないことがあります。
          </li>
          <li>
            回答を参考にするかどうか、どう行動するかは、利用者ご自身の判断と責任で決めてください。
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="第4条(緊急の場合)">
        <p>
          身の危険を感じるとき、自分や他人を傷つけてしまいそうなときは、本サービスを使わず、すぐに110(警察)・119(救急)や、お住まいの地域の相談窓口に連絡してください。本サービスは、緊急対応や危機介入を行うものではありません。
        </p>
      </LegalSection>

      <LegalSection title="第5条(禁止事項)">
        <p>利用者は、次の行為をしてはいけません。</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>法令または公序良俗に反する行為</li>
          <li>
            他人の氏名・住所・電話番号・勤務先など、個人を特定できる情報や、秘密にすべき情報を入力すること
          </li>
          <li>
            ストーカー行為、つきまとい、監視、嫌がらせ、相手を支配したり傷つけたりすることを目的として本サービスを利用すること
          </li>
          <li>
            過度なアクセス、自動化ツールの利用、回数制限の回避、不正アクセス、本サービスの仕組みを不正に探る行為など、運営を妨げる行為
          </li>
          <li>その他、運営者が不適切と判断する行為</li>
        </ul>
      </LegalSection>

      <LegalSection title="第6条(利用回数の制限)">
        <p>
          本サービスは、同じ接続元(IPアドレス)から1時間に{RATE_LIMIT_PER_HOUR}回まで利用できます。この回数は、運営上の都合で予告なく変更することがあります。
        </p>
      </LegalSection>

      <LegalSection title="第7条(知的財産権)">
        <p>
          本サービスの文章・デザイン・プログラムなどの権利は、運営者または正当な権利者に帰属します。AIが生成した回答は、利用者が私的な範囲で自由に利用できます。
        </p>
      </LegalSection>

      <LegalSection title="第8条(免責)">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            運営者は、法令で認められる範囲で、本サービスの内容の正確性・有用性・特定の目的への適合性を保証しません。
          </li>
          <li>
            運営者は、法令で認められる範囲で、本サービスの利用または利用できなかったことにより生じた損害について責任を負いません。ただし、運営者に故意または重大な過失がある場合は、この限りではありません。
          </li>
          <li>
            AIサービスやホスティングサービスなど、外部サービスの障害・仕様変更により本サービスが利用できなくなっても、運営者は責任を負いません。
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="第9条(サービスの変更・中断・終了)">
        <p>
          運営者は、利用者に事前に知らせることなく、本サービスの内容を変更し、または提供を中断・終了することがあります。
        </p>
      </LegalSection>

      <LegalSection title="第10条(規約の変更)">
        <p>
          運営者は、必要に応じて本規約を変更できます。変更後の規約は、本ページに掲載した時点から効力を持ちます。
        </p>
      </LegalSection>

      <LegalSection title="第11条(準拠法・管轄)">
        <p>
          本規約は日本法に従って解釈されます。本サービスに関して紛争が生じた場合は、運営者の所在地を管轄する裁判所を第一審の専属的合意管轄裁判所とします。
        </p>
      </LegalSection>

      <LegalSection title="お問い合わせ">
        <p>運営者: {OPERATOR_NAME}</p>
        <p>連絡先: {CONTACT}</p>
      </LegalSection>
    </LegalPage>
  );
}
