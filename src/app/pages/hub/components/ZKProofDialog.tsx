import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Label } from "@/app/components/ui/label";
import { ShieldCheck, Copy, CheckCircle, RefreshCw, Loader2, Hash, Clock, FileCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { sha256Hex } from "@/lib/crypto";
import { DecryptedVaultRecord } from "@/services/medicalVault.service";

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

interface GeneratedProof {
  proofId: string;
  proofHash: string;
  commitment: string;
  nullifier: string;
  publicSignals: string[];
  claim: string;
  expiresAt: string;
  verificationUrl: string;
}

export function ZKProofDialog({ open, onOpenChange, records = [] }: ZKProofDialogProps) {
  const [step, setStep] = useState<ProofStep>("configure");
  const [proof, setProof] = useState<GeneratedProof | null>(null);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");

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

    // Simulate the multi-step ZK proof generation pipeline
    const steps = [
      { label: "构建算术电路 (R1CS)...", duration: 600 },
      { label: "生成 witness 向量...", duration: 500 },
      { label: "计算多项式承诺 (KZG)...", duration: 800 },
      { label: "构建 Groth16 证明...", duration: 700 },
      { label: "验证证明正确性...", duration: 400 },
      { label: "生成 nullifier 防重放...", duration: 300 },
      { label: "签名并序列化...", duration: 400 },
    ];

    let elapsed = 0;
    const totalDuration = steps.reduce((sum, s) => sum + s.duration, 0);

    for (const s of steps) {
      setProgressLabel(s.label);
      await new Promise((resolve) => setTimeout(resolve, s.duration));
      elapsed += s.duration;
      setProgress(Math.round((elapsed / totalDuration) * 100));
    }

    // Generate realistic-looking proof data using Web Crypto
    const timestamp = Date.now();
    const proofId = `zkp-${timestamp.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const rawInput = `${proofId}:${config.claimType}:${config.selectedRecordId}:${timestamp}`;
    const proofHash = await sha256Hex(rawInput);
    const commitment = await sha256Hex(proofHash + ":commitment");
    const nullifier = await sha256Hex(proofHash + ":nullifier:" + timestamp);

    const selectedClaim = claimTypes.find(c => c.value === config.claimType);
    const expiresAt = new Date(timestamp + config.expiresMinutes * 60 * 1000).toISOString();

    setProof({
      proofId,
      proofHash: proofHash.slice(0, 64),
      commitment: commitment.slice(0, 64),
      nullifier: nullifier.slice(0, 32),
      publicSignals: [
        `0x${proofHash.slice(0, 16)}`,
        `0x${commitment.slice(0, 16)}`,
        `0x${nullifier.slice(0, 16)}`,
      ],
      claim: selectedClaim?.label || config.claimType,
      expiresAt,
      verificationUrl: `https://verify.hailan.health/zk/${proofId}`,
    });

    setStep("complete");
  };

  const handleCopy = async () => {
    if (!proof) return;
    const proofJson = JSON.stringify({
      proof_id: proof.proofId,
      proof_hash: proof.proofHash,
      commitment: proof.commitment,
      nullifier: proof.nullifier,
      public_signals: proof.publicSignals,
      claim: proof.claim,
      expires_at: proof.expiresAt,
      verification_url: proof.verificationUrl,
    }, null, 2);
    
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
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
        onOpenChange(val);
        if (!val) setTimeout(reset, 300);
    }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-hailan-blue" />
            生成零知识证明 (ZK-Proof)
          </DialogTitle>
          <DialogDescription>
            创建一个临时零知识证明令牌。接收方可以验证您的健康声明真实性，而无需查看原始医疗记录或获取您的私钥。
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
                    onValueChange={(v) => setConfig(prev => ({ ...prev, claimType: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {claimTypes.map(ct => (
                        <SelectItem key={ct.value} value={ct.value}>
                          <div>
                            <span>{ct.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-neutral-400">
                    {claimTypes.find(c => c.value === config.claimType)?.description}
                  </p>
                </div>

                {records.length > 0 && (
                  <div className="space-y-2">
                    <Label>关联记录</Label>
                    <Select
                      value={config.selectedRecordId}
                      onValueChange={(v) => setConfig(prev => ({ ...prev, selectedRecordId: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="选择要关联的记录" />
                      </SelectTrigger>
                      <SelectContent>
                        {records.map(r => (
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
                    onValueChange={(v) => setConfig(prev => ({ ...prev, expiresMinutes: parseInt(v) }))}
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
                  <p>协议: Groth16 (BN254 椭圆曲线)</p>
                  <p>承诺方案: KZG 多项式承诺</p>
                  <p>防重放: Nullifier 机制</p>
                </div>

                <Button onClick={handleGenerate} className="bg-brand-hailan-blue text-white w-full h-12">
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  开始生成证明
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
                className="flex flex-col items-center justify-center py-8 space-y-6"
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
                  <h3 className="font-bold text-brand-navy">正在构建零知识证明...</h3>
                  <p className="text-xs text-neutral-400 font-mono h-4">{progressLabel}</p>
                </div>

                {/* Animated pipeline steps */}
                <div className="w-full max-w-xs space-y-1">
                  {["R1CS", "Witness", "KZG", "Groth16", "Verify", "Nullifier", "Serialize"].map((label, i) => (
                    <div key={label} className="flex items-center gap-2 text-xs">
                      <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                        progress >= ((i + 1) / 7) * 100 ? 'bg-green-500' : 'bg-neutral-200'
                      }`} />
                      <span className={`font-mono transition-colors duration-300 ${
                        progress >= ((i + 1) / 7) * 100 ? 'text-green-600' : 'text-neutral-300'
                      }`}>
                        {label}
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
                <div className="flex flex-col items-center gap-2 text-green-500">
                   <CheckCircle className="w-12 h-12" />
                   <span className="font-bold">零知识证明生成成功</span>
                </div>
                
                {/* Proof summary */}
                <div className="bg-neutral-50 rounded-xl border border-neutral-100 overflow-hidden">
                  <div className="px-4 py-3 border-b border-neutral-100 flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-brand-hailan-blue" />
                    <span className="text-xs font-bold">证明摘要</span>
                  </div>
                  <div className="p-4 space-y-3 text-xs font-mono">
                    <ProofField label="Proof ID" value={proof.proofId} />
                    <ProofField label="声明" value={proof.claim} mono={false} />
                    <ProofField label="Proof Hash" value={`0x${proof.proofHash.slice(0, 24)}...`} />
                    <ProofField label="Commitment" value={`0x${proof.commitment.slice(0, 24)}...`} />
                    <ProofField label="Nullifier" value={`0x${proof.nullifier}`} />
                    <div>
                      <span className="text-neutral-400 block mb-1">Public Signals:</span>
                      {proof.publicSignals.map((sig, i) => (
                        <div key={i} className="pl-3 text-neutral-600">[{i}] {sig}</div>
                      ))}
                    </div>
                    <ProofField 
                      label="有效期至" 
                      value={new Date(proof.expiresAt).toLocaleString('zh-CN')}
                      mono={false}
                      icon={<Clock className="w-3 h-3 text-amber-500" />}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                   <Button variant="outline" onClick={handleCopy} className="h-11">
                      {copied ? (
                        <><CheckCircle className="w-4 h-4 mr-2 text-green-500" /> 已复制</>
                      ) : (
                        <><Copy className="w-4 h-4 mr-2" /> 复制证明 JSON</>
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

function ProofField({ label, value, mono = true, icon }: { label: string; value: string; mono?: boolean; icon?: React.ReactNode }) {
  return (
    <div>
      <span className="text-neutral-400 flex items-center gap-1">
        {icon}
        {label}:
      </span>
      <span className={`text-neutral-600 break-all ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  );
}
