import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  AlertCircle,
  Heart,
  Dna,
  Zap,
  CheckCircle,
  Info,
  AlertTriangle,
  Timer,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { GlassCard } from "@/app/components/design-system/GlassCard";
import { cn } from "@/app/components/design-system/utils";
import { HealthAIEngine, type HealthAnalysisResult, type Biomarker } from "@/lib/healthAI";
import type { DecryptedVaultRecord } from "@/services/medicalVault.service";

interface AIHealthAnalysisProps {
  data: any[];
  /** If provided, pass the full decrypted records for deep analysis */
  records?: DecryptedVaultRecord[];
  onComplete?: () => void;
}

export const AIHealthAnalysis: React.FC<AIHealthAnalysisProps> = ({
  data,
  records,
  onComplete,
}) => {
  const [analyzing, setAnalyzing] = React.useState(false);
  const [progressLabel, setProgressLabel] = React.useState("");
  const [progress, setProgress] = React.useState(0);
  const [result, setResult] = React.useState<HealthAnalysisResult | null>(null);

  const runAnalysis = async () => {
    setAnalyzing(true);
    setProgress(0);
    setProgressLabel("初始化分析引擎...");

    try {
      // If full decrypted records are available, use them for deep analysis
      // Otherwise, create placeholder records from the summary data
      const analysisRecords: DecryptedVaultRecord[] =
        records && records.length > 0
          ? records
          : data.map((d) => ({
              id: d.id || crypto.randomUUID(),
              title: d.title || "Unknown",
              date: d.date || new Date().toISOString().slice(0, 10),
              type: d.type || "Lab Result",
              securityLevel: d.securityLevel || "High",
              content: d.content || "",
              isEncrypted: true,
              hash: "n/a",
              createdAt: d.date || new Date().toISOString(),
            }));

      const analysisResult = await HealthAIEngine.analyze(
        analysisRecords,
        (step, pct) => {
          setProgressLabel(step);
          setProgress(pct);
        }
      );

      setResult(analysisResult);
    } catch (err) {
      console.error("[AIHealthAnalysis] Analysis failed:", err);
      setProgressLabel("分析失败");
    } finally {
      setAnalyzing(false);
    }
  };

  const trendIcon =
    result?.trend === "improving" ? (
      <TrendingUp className="w-5 h-5 text-emerald-500" />
    ) : result?.trend === "declining" ? (
      <TrendingDown className="w-5 h-5 text-rose-500" />
    ) : (
      <Minus className="w-5 h-5 text-neutral-400" />
    );

  const severityConfig = {
    positive: { icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-50", border: "border-emerald-200" },
    info: { icon: Info, color: "text-blue-500", bg: "bg-blue-50", border: "border-blue-200" },
    warning: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-50", border: "border-amber-200" },
    critical: { icon: AlertCircle, color: "text-rose-500", bg: "bg-rose-50", border: "border-rose-200" },
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    "心血管": <Heart className="w-3.5 h-3.5" />,
    "神经系统": <Zap className="w-3.5 h-3.5" />,
    "认知": <Brain className="w-3.5 h-3.5" />,
    "基因组": <Dna className="w-3.5 h-3.5" />,
    "衰老": <Activity className="w-3.5 h-3.5" />,
    "风险评估": <AlertCircle className="w-3.5 h-3.5" />,
  };

  return (
    <div className="space-y-6">
      <GlassCard className="p-8 border-brand-hailan-blue/20 bg-gradient-to-br from-brand-hailan-blue/5 to-indigo-50/30 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Brain className="w-24 h-24 text-brand-hailan-blue" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-brand-hailan-blue text-white flex items-center justify-center shadow-lg shadow-brand-hailan-blue/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-black text-brand-navy tracking-tight">
                AI 智能健康分析
              </h3>
              <p className="text-[10px] font-black text-brand-hailan-blue uppercase tracking-widest">
                Local Edge-Inference Engine v2.0
              </p>
            </div>
          </div>

          {/* ─── Initial State ────────────────────────────────────────── */}
          {!result && !analyzing && (
            <div className="py-8 text-center space-y-4">
              <p className="text-sm text-neutral-500 max-w-sm mx-auto">
                点击下方按钮，启动本地 AI 引擎。引擎将从您的加密记录中提取生物标志物并进行多维度健康评估。所有数据全程在端侧处理，不上传服务器。
              </p>
              <Button
                onClick={runAnalysis}
                className="rounded-2xl h-12 px-8 bg-brand-navy text-white font-bold hover:bg-brand-navy-light transition-all"
              >
                开始深度分析
              </Button>
              <p className="text-[9px] text-neutral-400 font-mono">
                NLP 生物标志物提取 + 统计风险评估 + 趋势分析
              </p>
            </div>
          )}

          {/* ─── Analyzing State ──────────────────────────────────────── */}
          {analyzing && (
            <div className="py-10 flex flex-col items-center justify-center space-y-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-brand-hailan-blue/10 border-t-brand-hailan-blue animate-spin" />
                <Brain className="absolute inset-0 m-auto w-8 h-8 text-brand-hailan-blue animate-pulse" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-sm font-bold text-brand-navy">正在执行本地 AI 分析...</p>
                <p className="text-[10px] text-neutral-400 font-mono mt-1">{progressLabel}</p>
              </div>
              {/* Progress bar */}
              <div className="w-full max-w-xs">
                <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-brand-hailan-blue rounded-full"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-right text-[10px] text-neutral-400 font-mono mt-1">
                  {progress}%
                </p>
              </div>
            </div>
          )}

          {/* ─── Results ─────────────────────────────────────────────── */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Score + Trend Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-6 bg-white/50 rounded-2xl border border-white/80">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-2">
                      综合健康指数
                    </p>
                    <div className="flex items-end gap-2">
                      <span className="text-4xl font-black text-brand-hailan-blue">
                        {result.overallScore}
                      </span>
                      {trendIcon}
                    </div>
                    <p className="text-[9px] text-neutral-400 font-mono mt-1">
                      置信度: {result.confidence}%
                    </p>
                  </div>
                  <div className="p-6 bg-white/50 rounded-2xl border border-white/80">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-2">
                      状态标签
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {result.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-brand-hailan-blue/10 text-brand-hailan-blue text-[9px] font-black rounded-md uppercase"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="text-[9px] text-neutral-400 font-mono mt-2">
                      已分析 {result.recordsAnalyzed} 条记录
                    </p>
                  </div>
                </div>

                {/* Risk Scores by Category */}
                {result.riskScores.length > 0 && (
                  <div className="p-5 bg-white/50 rounded-2xl border border-white/80 space-y-3">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                      分类风险评分
                    </p>
                    <div className="space-y-2">
                      {result.riskScores.map((rs) => (
                        <div key={rs.category} className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-md bg-neutral-100 flex items-center justify-center text-neutral-500">
                            {categoryIcons[rs.category] || <Activity className="w-3.5 h-3.5" />}
                          </div>
                          <span className="text-xs font-bold text-brand-navy w-20 shrink-0">
                            {rs.category}
                          </span>
                          <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all",
                                rs.score >= 80
                                  ? "bg-emerald-500"
                                  : rs.score >= 60
                                    ? "bg-amber-400"
                                    : "bg-rose-500"
                              )}
                              style={{ width: `${rs.score}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-neutral-500 w-16 text-right">
                            {rs.score}% {rs.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Extracted Biomarkers */}
                {result.biomarkers.length > 0 && (
                  <div className="p-5 bg-white/50 rounded-2xl border border-white/80 space-y-3">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                      提取的生物标志物 ({result.biomarkers.length})
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {result.biomarkers.slice(0, 8).map((bm) => (
                        <BiomarkerChip key={bm.name} biomarker={bm} />
                      ))}
                    </div>
                    {result.biomarkers.length > 8 && (
                      <p className="text-[9px] text-neutral-400 text-center">
                        ... 还有 {result.biomarkers.length - 8} 个标志物
                      </p>
                    )}
                  </div>
                )}

                {/* AI Insights */}
                {result.insights.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                      AI 健康洞察
                    </p>
                    {result.insights.map((insight, idx) => {
                      const config = severityConfig[insight.severity];
                      const IconComp = config.icon;
                      return (
                        <div
                          key={idx}
                          className={cn(
                            "p-4 rounded-xl border",
                            config.bg,
                            config.border
                          )}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <IconComp className={cn("w-4 h-4", config.color)} />
                            <h4 className="text-xs font-black text-brand-navy">
                              {insight.title}
                            </h4>
                            <span className="ml-auto text-[9px] text-neutral-400 font-mono">
                              {insight.confidence}% conf.
                            </span>
                          </div>
                          <p className="text-xs text-neutral-600 leading-relaxed">
                            {insight.description}
                          </p>
                          {insight.relatedBiomarkers.length > 0 && (
                            <div className="flex gap-1 mt-2 flex-wrap">
                              {insight.relatedBiomarkers.map((bm) => (
                                <span
                                  key={bm}
                                  className="px-1.5 py-0.5 bg-white/60 text-[8px] text-neutral-500 rounded font-mono"
                                >
                                  {bm}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Recommendation */}
                <div className="p-6 bg-brand-navy text-white rounded-2xl shadow-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle className="w-4 h-4 text-brand-gold" />
                    <h4 className="text-xs font-black uppercase tracking-widest">
                      核心建议
                    </h4>
                  </div>
                  <p className="text-sm leading-relaxed text-white/80">
                    {result.recommendation}
                  </p>
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-[9px] font-black text-emerald-600 uppercase">
                    <ShieldCheck className="w-3 h-3" />
                    Local Analysis — Data Never Leaves Device
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] text-neutral-400 font-mono flex items-center gap-1">
                      <Timer className="w-3 h-3" />
                      {result.processingTimeMs}ms
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setResult(null)}
                      className="text-[9px] font-black uppercase text-neutral-400 hover:text-brand-navy"
                    >
                      重新分析
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </GlassCard>
    </div>
  );
};

function BiomarkerChip({ biomarker }: { biomarker: Biomarker }) {
  const statusColor =
    biomarker.status === "normal"
      ? "bg-emerald-100 text-emerald-700 border-emerald-200"
      : biomarker.status === "borderline"
        ? "bg-amber-100 text-amber-700 border-amber-200"
        : "bg-rose-100 text-rose-700 border-rose-200";

  return (
    <div className={cn("px-3 py-2 rounded-lg border text-[10px]", statusColor)}>
      <div className="font-bold">{biomarker.name}</div>
      <div className="font-mono">
        {biomarker.value}
        {biomarker.unit ? ` ${biomarker.unit}` : ""}
      </div>
    </div>
  );
}
