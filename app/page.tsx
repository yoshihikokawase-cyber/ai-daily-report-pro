"use client";

import { useState } from "react";

const TONE_OPTIONS = [
  { value: "formal", label: "Formal（かため）" },
  { value: "normal", label: "Normal（一般的）" },
  { value: "casual", label: "Casual（やわらかめ）" },
];

const LENGTH_OPTIONS = [
  { value: "short", label: "Short（短め）" },
  { value: "medium", label: "Medium（標準）" },
  { value: "detailed", label: "Detailed（詳しく）" },
];

const ROLE_OPTIONS = [
  { value: "consultant", label: "コンサルタント" },
  { value: "engineer", label: "エンジニア" },
  { value: "sales", label: "営業" },
];

export default function Home() {
  const [todayWork, setTodayWork] = useState("");
  const [tomorrowPlan, setTomorrowPlan] = useState("");
  const [issues, setIssues] = useState("");
  const [tone, setTone] = useState("normal");
  const [length, setLength] = useState("medium");
  const [role, setRole] = useState("engineer");

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setError("");
    setReport("");

    if (!todayWork.trim()) {
      setError("「今日やったこと」を入力してください。");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ todayWork, tomorrowPlan, issues, tone, length, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "日報の生成に失敗しました。時間をおいて再度お試しください。");
        return;
      }
      setReport(data.report);
    } catch {
      setError("日報の生成に失敗しました。時間をおいて再度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">AI Daily Report Pro</h1>
          <p className="mt-2 text-gray-500 text-sm">
            今日の作業内容を入力すると、AIが自然な日本語の日報に整えます。
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                今日やったこと <span className="text-red-500">*</span>
              </label>
              <textarea
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={4}
                placeholder="例: ○○機能の実装、バグ修正、チームMTGでの議論..."
                value={todayWork}
                onChange={(e) => setTodayWork(e.target.value)}
                maxLength={2000}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                明日やること
              </label>
              <textarea
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
                placeholder="例: ○○のレビュー対応、テスト実施..."
                value={tomorrowPlan}
                onChange={(e) => setTomorrowPlan(e.target.value)}
                maxLength={2000}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                課題 / 相談したいこと
              </label>
              <textarea
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
                placeholder="例: ○○の仕様が不明瞭、スケジュールの調整が必要..."
                value={issues}
                onChange={(e) => setIssues(e.target.value)}
                maxLength={2000}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">トーン</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
              >
                {TONE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">長さ</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={length}
                onChange={(e) => setLength(e.target.value)}
              >
                {LENGTH_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">役割</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {ROLE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg py-2.5 text-sm transition-colors"
          >
            {loading ? "生成中..." : "日報を生成"}
          </button>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {report && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">生成された日報</span>
                <button
                  onClick={handleCopy}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md transition-colors"
                >
                  {copied ? "コピーしました ✓" : "コピー"}
                </button>
              </div>
              <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-4 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                {report}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
