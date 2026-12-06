import type { Advice, ConsultInput, Situation, TypeCode } from "./types";

// 各タイプの傾向(ヒント用の短い説明)。末尾に「傾向があるといわれています」をつけて使う。
const TRAITS: Record<TypeCode, string> = {
  INTJ: "先のことまで考えて、気持ちを言葉にする前にじっくり整理する",
  INTP: "頭の中で考えを深めるのが好きで、気持ちの表現はマイペースな",
  ENTJ: "物事をはっきり進めたくて、率直に話す",
  ENTP: "会話の中で発想を広げるのが好きで、刺激やユーモアを大切にする",
  INFJ: "相手の気持ちを深く汲み取り、信頼できる人にだけ心を開く",
  INFP: "自分の気持ちや価値観を大切にし、安心できる関係を求める",
  ENFJ: "相手を気づかい、関係を良くしようと自分から動く",
  ENFP: "好奇心が強く、気持ちを素直に表に出しやすい",
  ISTJ: "誠実で約束を大切にし、ゆっくり信頼を積み重ねる",
  ISFJ: "身近な人を思いやり、さりげない気づかいで支える",
  ESTJ: "責任感が強く、はっきりした言葉や行動で気持ちを示す",
  ESFJ: "周りとの調和を大切にし、気持ちを分かち合うのが好きな",
  ISTP: "落ち着いていて、言葉よりも行動で示しやすい",
  ISFP: "穏やかでマイペースで、気持ちが雰囲気や行動に表れやすい",
  ESTP: "今この瞬間を楽しみ、行動力があってテンポの良い",
  ESFP: "明るく場を楽しませ、感情をストレートに表現しやすい",
};

type SituationDummy = {
  summary: string;
  actions: { title: string; body: string }[];
  sampleMessage: string;
};

// 状況ごとのダミー回答。API接続後は不要になる。
const DUMMY_BY_SITUATION: Record<Situation, SituationDummy> = {
  crush: {
    summary:
      "好きな気持ちがあるからこそ、相手の一言や反応が気になってしまいますよね。まずは、その気持ちを大切に受け止めて大丈夫です。",
    actions: [
      {
        title: "小さな会話を重ねる",
        body: "いきなり大きな一歩を踏み出さず、あいさつや短い雑談から。「また話したい」と思ってもらえる空気づくりが近道かもしれません。",
      },
      {
        title: "相手のペースを知る",
        body: "返信の速さや話し方には、タイプだけでなく人それぞれのクセがあります。決めつけず、少しずつ知っていきましょう。",
      },
      {
        title: "好きなところを書き出す",
        body: "どんなところが好きなのかを言葉にしておくと、気持ちを伝えるときの言葉も見つかりやすくなります。",
      },
    ],
    sampleMessage:
      "この前話してくれた〇〇の話、すごく楽しかったです。また今度、ゆっくり聞かせてください。",
  },
  interested: {
    summary:
      "「好き」とまでは言えなくても、気になる気持ちは自然なものです。焦らず、その気持ちの正体を少しずつ確かめていきましょう。",
    actions: [
      {
        title: "共通点を探す",
        body: "好きな食べ物や休日の過ごし方など、軽い話題から共通点を見つけると、会話が続きやすくなります。",
      },
      {
        title: "気軽なお誘いをひとつ",
        body: "「ごはん行きませんか」より、「このお店気になってるんです」くらいの軽さだと、相手も返事をしやすいです。",
      },
      {
        title: "気持ちを急いで決めない",
        body: "何度か話してみて、一緒にいて心地いいかどうかを感じてみてください。答えは後からついてくることもあります。",
      },
    ],
    sampleMessage:
      "この前おすすめしてた〇〇、気になって調べました。今度くわしく教えてもらえませんか?",
  },
  dating: {
    summary:
      "ふたりの関係を大切にしているからこそ、悩みも出てきますよね。悩めるのは、関係をより良くしたい気持ちの表れでもあります。",
    actions: [
      {
        title: "「してほしいこと」を言葉にする",
        body: "「わかってくれるはず」と思い込まず、お願いとして具体的に伝えてみましょう。責める言い方より、伝わりやすくなります。",
      },
      {
        title: "相手の気持ちの出し方を聞く",
        body: "言葉で伝える人もいれば、行動で示す人もいます。「どんなときに愛情を感じる?」と聞き合うのもおすすめです。",
      },
      {
        title: "ふたりの時間を整える",
        body: "忙しいときほど、短くてもふたりで話す時間をつくると、すれ違いが小さいうちに気づけます。",
      },
    ],
    sampleMessage:
      "最近ちょっと気になっていることがあって、責めたいわけじゃなく聞いてほしいんだ。時間あるときに話せる?",
  },
  fighting: {
    summary:
      "ケンカのあとは気持ちがざわざわして、つらいですよね。今は「勝ち負け」より「落ち着くこと」を優先して大丈夫です。",
    actions: [
      {
        title: "少し時間をおく",
        body: "感情が高ぶっているときの話し合いは、言い過ぎにつながりがちです。お互いが落ち着くまで、少し距離をとってみましょう。",
      },
      {
        title: "「私はこう感じた」から話す",
        body: "「あなたが悪い」ではなく「私は悲しかった」と伝えると、相手も身構えずに聞きやすくなります。",
      },
      {
        title: "相手の言い分も聞く",
        body: "話すだけでなく、相手の気持ちを聞く時間をつくることで、仲直りのきっかけが見つかりやすくなります。",
      },
    ],
    sampleMessage:
      "さっきは感情的になってごめんね。ちゃんと話したいから、落ち着いたら時間をもらえるかな。",
  },
  reunion: {
    summary:
      "まだ気持ちが残っているからこそ、悩んでしまうのですよね。その思いを否定せず、まずは自分の心の整理から始めましょう。",
    actions: [
      {
        title: "別れた理由を振り返る",
        body: "同じことをくり返さないために、何がすれ違いの原因だったのかを、自分の側からも見つめ直してみましょう。",
      },
      {
        title: "相手の距離感を尊重する",
        body: "相手にも気持ちの整理の時間が必要です。返事を急かさず、離れている期間も大切にしてください。",
      },
      {
        title: "連絡は短く、返しやすく",
        body: "長い想いを一度に送るより、短くて返事の負担が小さい連絡のほうが、相手も受け取りやすいです。",
      },
    ],
    sampleMessage:
      "急にごめんね。元気にしてるかなと思って連絡しました。返事は気が向いたときで大丈夫です。",
  },
};

function myTendencyText(type: TypeCode): string {
  return `${type}タイプには、${TRAITS[type]}傾向があるといわれています。`;
}

function partnerTendencyText(type: TypeCode | "unknown"): string {
  if (type === "unknown") {
    return "お相手のタイプがわからなくても大丈夫です。タイプにとらわれず、普段の言動から少しずつ相手を知っていくのがおすすめです。";
  }
  return `${type}タイプには、${TRAITS[type]}傾向があるといわれています。`;
}

function buildDummyAdvice(input: ConsultInput): Advice {
  const base = DUMMY_BY_SITUATION[input.situation];
  return {
    isDummy: true,
    summary: base.summary,
    myTendency: myTendencyText(input.myType),
    partnerTendency: partnerTendencyText(input.partnerType),
    actions: base.actions,
    sampleMessage: base.sampleMessage,
    closing:
      "タイプはヒントのひとつです。目の前のあなたと相手のことを、いちばんに大切にしてくださいね。",
  };
}

/**
 * 相談内容を送ってアドバイスを受け取る。
 *
 * 今はダミーデータを返すだけ。API接続するときは、この関数の中身を
 * fetch("/api/consult", ...) などに置き換えれば、画面側は変更不要。
 */
export async function requestAdvice(input: ConsultInput): Promise<Advice> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return buildDummyAdvice(input);
}
