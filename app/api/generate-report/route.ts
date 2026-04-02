import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const TONE_MAP: Record<string, string> = {
  formal: "かたく丁寧な、社内上長向けのビジネス文体",
  normal: "一般的なビジネス文体",
  casual: "少しやわらかめの親しみやすいビジネス文体",
};

const LENGTH_MAP: Record<string, string> = {
  short: "簡潔に短くまとめる",
  medium: "標準的な長さでまとめる",
  detailed: "やや詳しく記述する",
};

const ROLE_MAP: Record<string, string> = {
  consultant: "端的で整理された、論点が明確なコンサルタント的文体",
  engineer: "事実ベースで具体的、実装や課題がわかるエンジニア的文体",
  sales: "前向きで対人・進捗が伝わる営業担当者的文体",
};

export async function POST(req: NextRequest) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  try {
    const body = await req.json();
    const { todayWork, tomorrowPlan, issues, tone, length, role } = body;

    if (!todayWork || typeof todayWork !== "string" || todayWork.trim() === "") {
      return NextResponse.json(
        { error: "「今日やったこと」を入力してください。" },
        { status: 400 }
      );
    }

    if (todayWork.length > 2000 || (tomorrowPlan?.length ?? 0) > 2000 || (issues?.length ?? 0) > 2000) {
      return NextResponse.json(
        { error: "入力が長すぎます。各項目2000文字以内にしてください。" },
        { status: 400 }
      );
    }

    const toneDesc = TONE_MAP[tone] ?? TONE_MAP.normal;
    const lengthDesc = LENGTH_MAP[length] ?? LENGTH_MAP.medium;
    const roleDesc = ROLE_MAP[role] ?? ROLE_MAP.engineer;

    const prompt = `あなたは優秀な日本語ビジネスアシスタントです。
以下のユーザー入力をもとに、提出しやすい自然な日本語の日報を作成してください。

【文体・スタイル指示】
- トーン: ${toneDesc}
- 長さ: ${lengthDesc}
- 役割の文体: ${roleDesc}

【ユーザー入力】
今日やったこと:
${todayWork.trim()}

明日やること:
${tomorrowPlan?.trim() || "（未記入）"}

課題 / 相談したいこと:
${issues?.trim() || "（未記入）"}

【出力形式】
必ず以下の見出し構成で日本語のみで出力してください。余計な説明文は不要です。

【本日の実施内容】
...

【成果】
...

【課題】
...

【明日の予定】
...
`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const report =
      response.choices[0]?.message?.content?.trim() ||
      "日報を生成できませんでした。";

    return NextResponse.json({ report });
  } catch (err) {
    console.error("generate-report error:", err);
    return NextResponse.json(
      { error: "日報の生成に失敗しました。時間をおいて再度お試しください。" },
      { status: 500 }
    );
  }
}
