import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Label } from "@/app/components/ui/label";
import { ShieldCheck, Copy, CheckCircle, RefreshCw, Hash, Clock, FileCheck, AlertTriangle, BadgeCheck, Timer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DecryptedVaultRecord } from "@/services/medicalVault.service";
import { ZKProofService, type ZKProof } from "@/lib/zkproof";

interface ZKProofDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  records?: DecryptedVaultRecord[];
}

type ProofStep = "configure" | "generating" | "complete";

interface ProofConfig {
  claimType: string;
  selectedRecordId: string;
  expiresMinutes: number;
}

// Pipeline steps shown during generation (updated in real-time by the ZK service)
interface PipelineStep {
  id: string;
  label: string;
  status: "pending" | "active" | "done";
}

const PIPELINE_STEPS: PipelineStep[] = [
  { id: "keygen", label: "ECDSA P-256 Keygen", status: "pending" },
  { id: "commitment", label: "Pedersen Commitment", status: "pending" },
  { id: "fiat-shamir", label: "Fiat-Shamir Transform", status: "pending" },
  { id: "schnorr", label: "Schnorr Response", status: "pending" },
  { id: "nullifier", label: "HMAC-SHA-256 Nullifier", status: "pending" },
  { id: "signals", label: "Public Signals", status: "pending" },
  { id: "verify", label: "Self-Verification", status: "pending" },
  { id: "serialize", label: "Serialize & Export", status: "pending" },
];

export function ZKProofDialog({ open, onOpenChange, records = [] }: ZKProofDialogProps) {
  const [step, setStep] = useState<ProofStep>("configure");
  const [proof, setProof] = useState<ZKProof | null>(null);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>(PIPELINE_STEPS);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [verifyResult, setVerifyResult] = useState<{ valid: boolean; details: string } | null>(null);

  const [config, setConfig] = useState<ProofConfig>({
    claimType: "health_status",
    selectedRecordId: records[0]?.id || "",
    expiresMinutes: 15,
  });

  const claimTypes = [
    { value: "health_status", label: "健康状态证明", description: "证明整体健康状态良好" },
    { value: "no_genetic_risk", label: "无遗传病风险证明", description: "证明不携带特定遗传风险基因" },
    { value: "vaccination", label: "疫苗接种证明", description: "证明已完成指定疫苗接种" },
    { value: "lab_normal", label: "化验指标正常证明", description: "证明特定化验指标在正常范围内" },
    { value: "custom", label: "自定义声明", description: "创建自定义零知识声明" },
  ];

  const handleGenerate = async () => {
    setStep("generating");
    setProgress(0);
    setPipelineSteps(PIPELINE_STEPS.map((s) => ({ ...s, status: "pending" })));
    const startTime = performance.now();

    // Find the selected record's data for the proof
    const selectedRecord = records.find((r) => r.id === config.selectedRecordId);
    const recordData = selectedRecord
      ? JSON.stringify({
          title: selectedRecord.title,
          date: selectedRecord.date,
          type: selectedRecord.type,
          hash: selectedRecord.hash,
          securityLevel: selectedRecord.securityLevel,
        })
      : `claim:${config.claimType}:${Date.now()}`;

    const selectedClaim = claimTypes.find((c) => c.value === config.claimType);

    try {
      // Generate REAL ZK proof using the Sigma protocol service
      const generatedProof = await ZKProofService.generateProof({
        recordData,
        claimType: config.claimType,
        claimLabel: selectedClaim?.label || config.claimType,
        expiresMinutes: config.expiresMinutes,
        onProgress: (stepLabel, pct) => {
          setProgressLabel(stepLabel);
          setProgress(pct);

          // Map progress to pipeline steps
          const stepIndex = Math.floor((pct / 100) * PIPELINE_STEPS.length);
          setPipelineSteps((prev) =>
            prev.map((s, i) => ({
              ...s,
              status: i < stepIndex ? "done" : i === stepIndex ? "active" : "pending",
            }))
          );
        },
      });

      setElapsedMs(Math.round(performance.now() - startTime));
      setProof(generatedProof);

      // Auto-verify the proof
      const verification = await ZKProofService.verifyProof(generatedProof);
      setVerifyResult({ valid: verification.valid, details: verification.details });

      // Mark all pipeline steps as done
      setPipelineSteps((prev) => prev.map((s) => ({ ...s, status: "done" })));
      setStep("complete");
    } catch (err: any) {
      console.error("[ZKProof] Generation failed:", err);
      setProgressLabel(`错误: ${err.message}`);
    }
  };

  const handleCopy = async () => {
    if (!proof) return;
    const proofJson = ZKProofService.exportProofJSON(proof);
    await navigator.clipboard.writeText(proofJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => {
    setStep("configure");
    setProof(null);
    setProgress(0);
    setProgressLabel("");
    setCopied(false);
    setElapsedMs(0);
    setVerifyResult(null);
    setPipelineSteps(PIPELINE_STEPS.map((s) => ({ ...s, status: "pending" })));
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        onOpenChange(val);
        if (!val) setTimeout(reset, 300);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-hailan-blue" />
            生成零知识证明 (ZK-Proof)
          </DialogTitle>
          <DialogDescription>
            使用 Sigma 协议（Schnorr / Fiat-Shamir）生成密码学零知识证明。接收方可验证声明真实性，无需查看原始医疗记录。
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <AnimatePresence mode="wait">
            {/* ─── Configuration Step ──────────────────────────────────── */}
            {step === "configure" && (
              <motion.div
                key="configure"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                <div className="space-y-2">
                  <Label>证明类型</Label>
                  <Select
                    value={config.claimType}
                    onValueChange={(v) => setConfig((prev) => ({ ...prev, claimType: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {claimTypes.map((ct) => (
                        <SelectItem key={ct.value} value={ct.value}>
                          <div>
                            <span>{ct.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-neutral-400">
                    {claimTypes.find((c) => c.value === config.claimType)?.description}
                  </p>
                </div>

                {records.length > 0 && (
                  <div className="space-y-2">
                    <Label>关联记录</Label>
                    <Select
                      value={config.selectedRecordId}
                      onValueChange={(v) => setConfig((prev) => ({ ...prev, selectedRecordId: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="选择要关联的记录" />
                      </SelectTrigger>
                      <SelectContent>
                        {records.map((r) => (
                          <SelectItem key={r.id} value={r.id}>
                            {r.title} ({r.date})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>有效期</Label>
                  <Select
                    value={config.expiresMinutes.toString()}
                    onValueChange={(v) => setConfig((prev) => ({ ...prev, expiresMinutes: parseInt(v) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 分钟</SelectItem>
                      <SelectItem value="15">15 分钟</SelectItem>
                      <SelectItem value="60">1 小时</SelectItem>
                      <SelectItem value="1440">24 小时</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Tech info */}
                <div className="bg-neutral-50 rounded-xl p-3 text-[10px] text-neutral-400 font-mono space-y-1 border border-neutral-100">
                  <p>协议: Sigma Protocol (Schnorr / Fiat-Shamir Heuristic)</p>
                  <p>曲线: NIST P-256 (secp256r1) — ECDSA</p>
                  <p>哈希: SHA-256 (承诺/挑战) + HMAC-SHA-256 (Nullifier)</p>
                  <p>安全级别: 128-bit (equivalent)</p>
                  <p className="text-brand-hailan-blue/60 pt-1">
                    升级路径: snarkjs Groth16 (BN254) — 需要预编译 circom 电路
                  </p>
                </div>

                <Button onClick={handleGenerate} className="bg-brand-hailan-blue text-white w-full h-12">
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  开始生成密码学证明
                </Button>
              </motion.div>
            )}

            {/* ─── Generating Step ─────────────────────────────────────── */}
            {step === "generating" && (
              <motion.div
                key="generating"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center justify-center py-6 space-y-6"
              >
                <div className="relative w-28 h-28">
                  {/* Background circle */}
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60" cy="60" r="52"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6"
                      className="text-neutral-100"
                    />
                    <circle
                      cx="60" cy="60" r="52"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeDasharray={`${2 * Math.PI * 52}`}
                      strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress / 100)}`}
                      strokeLinecap="round"
                      className="text-brand-hailan-blue transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-sm font-mono font-bold text-brand-hailan-blue">
                    {progress}%
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <h3 className="font-bold text-brand-navy">正在执行密码学运算...</h3>
                  <p className="text-xs text-neutral-400 font-mono h-4">{progressLabel}</p>
                </div>

                {/* Real pipeline steps */}
                <div className="w-full max-w-xs space-y-1.5">
                  {pipelineSteps.map((ps) => (
                    <div key={ps.id} className="flex items-center gap-2 text-xs">
                      <div
                        className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                          ps.status === "done"
                            ? "bg-green-500"
                            : ps.status === "active"
                              ? "bg-brand-hailan-blue animate-pulse"
                              : "bg-neutral-200"
                        }`}
                      />
                      <span
                        className={`font-mono transition-colors duration-300 ${
                          ps.status === "done"
                            ? "text-green-600"
                            : ps.status === "active"
                              ? "text-brand-hailan-blue"
                              : "text-neutral-300"
                        }`}
                      >
                        {ps.label}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ─── Complete Step ───────────────────────────────────────── */}
            {step === "complete" && proof && (
              <motion.div
                key="complete"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-5"
              >
                {/* Verification status */}
                <div className="flex flex-col items-center gap-2">
                  {verifyResult?.valid ? (
                    <>
                      <CheckCircle className="w-12 h-12 text-green-500" />
                      <span className="font-bold text-green-600">零知识证明生成并验证成功</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-12 h-12 text-amber-500" />
                      <span className="font-bold text-amber-600">证明生成完成但验证异常</span>
                    </>
                  )}
                  <div className="flex items-center gap-3 text-[10px] text-neutral-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Timer className="w-3 h-3" />
                      {elapsedMs}ms
                    </span>
                    <span>|</span>
                    <span>{proof.protocol}</span>
                    <span>|</span>
                    <span>{proof.curve}</span>
                  </div>
                </div>

                {/* Proof summary */}
                <div className="bg-neutral-50 rounded-xl border border-neutral-100 overflow-hidden">
                  <div className="px-4 py-3 border-b border-neutral-100 flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-brand-hailan-blue" />
                    <span className="text-xs font-bold">密码学证明摘要</span>
                    <span className="ml-auto px-2 py-0.5 rounded-full bg-green-100 text-[9px] font-bold text-green-700 flex items-center gap-1">
                      <BadgeCheck className="w-3 h-3" /> Real Crypto
                    </span>
                  </div>
                  <div className="p-4 space-y-3 text-xs font-mono">
                    <ProofField label="Proof ID" value={proof.proofId} />
                    <ProofField label="声明" value={proof.claim} mono={false} />
                    <ProofField label="Commitment (SHA-256)" value={`0x${proof.commitment.slice(0, 24)}...`} />
                    <ProofField label="Challenge (Fiat-Shamir)" value={`0x${proof.challenge.slice(0, 24)}...`} />
                    <ProofField label="Response (ECDSA)" value={`0x${proof.response.slice(0, 24)}...`} />
                    <ProofField label="Nullifier (HMAC)" value={`0x${proof.nullifier}`} />
                    <ProofField label="Record Hash" value={proof.recordHash} icon={<Hash className="w-3 h-3 text-neutral-400" />} />
                    <div>
                      <span className="text-neutral-400 block mb-1">Public Signals:</span>
                      {proof.publicSignals.map((sig, i) => (
                        <div key={i} className="pl-3 text-neutral-600">
                          [{i}] {sig}
                        </div>
                      ))}
                    </div>
                    <ProofField
                      label="有效期至"
                      value={new Date(proof.expiresAt).toLocaleString("zh-CN")}
                      mono={false}
                      icon={<Clock className="w-3 h-3 text-amber-500" />}
                    />
                    {verifyResult && (
                      <div className={`mt-2 p-2 rounded-lg text-[10px] ${verifyResult.valid ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                        <span className="font-bold">验证结果: </span>
                        {verifyResult.details}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" onClick={handleCopy} className="h-11">
                    {copied ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2 text-green-500" /> 已复制
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" /> 复制证明 JSON
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={reset} className="h-11">
                    <RefreshCw className="w-4 h-4 mr-2" /> 重新生成
                  </Button>
                </div>

                <Button className="bg-brand-navy text-white w-full h-11" onClick={() => onOpenChange(false)}>
                  完成
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ProofField({
  label,
  value,
  mono = true,
  icon,
}: {
  label: string;
  value: string;
  mono?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <span className="text-neutral-400 flex items-center gap-1">
        {icon}
        {label}:
      </span>
      <span className={`text-neutral-600 break-all ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  );
}
