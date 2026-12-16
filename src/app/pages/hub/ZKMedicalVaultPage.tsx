import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, 
  Lock, 
  EyeOff, 
  Fingerprint, 
  Database, 
  Plus, 
  FileText, 
  ArrowLeft,
  Search,
  MoreVertical,
  ShieldAlert,
  Download,
  Share2,
  Sparkles,
  KeyRound,
  Loader2
} from "lucide-react";
import { AIHealthAnalysis } from "@/app/components/health/AIHealthAnalysis";
import { ResponsiveDialog } from "@/app/components/layout/ResponsiveDialog";
import { BottomNav } from "@/app/components/layout/BottomNav";
import { GlassCard } from "@/app/components/design-system/GlassCard";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/app/components/design-system/utils";
import { useNavigate } from "react-router";
import { HealthRecordService, HealthRecord } from "@/lib/healthRecord";
import { WebAuthnService } from "@/lib/webauthn";
import { Navbar } from "@/app/components/layout/Navbar";
import { toast } from "sonner";
import { AddRecordDialog } from "@/app/pages/hub/components/AddRecordDialog";
import { RecordDetailDialog } from "@/app/pages/hub/components/RecordDetailDialog";
import { ZKProofDialog } from "@/app/pages/hub/components/ZKProofDialog";
import { MedicalVaultService, DecryptedVaultRecord } from "@/services/medicalVault.service";

export function ZKMedicalVaultPage() {
  const navigate = useNavigate();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);
  
  // Passphrase input state
  const [showPassphraseInput, setShowPassphraseInput] = useState(false);
  const [passphrase, setPassphrase] = useState("");
  const [passphraseError, setPassphraseError] = useState("");
  const [isNewVault, setIsNewVault] = useState(false);
  const [confirmPassphrase, setConfirmPassphrase] = useState("");

  // Crypto key (held in memory only — never persisted)
  const cryptoKeyRef = useRef<CryptoKey | null>(null);
  const saltRef = useRef<Uint8Array | null>(null);

  // Data State
  const [records, setRecords] = useState<DecryptedVaultRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Dialog State
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showZKDialog, setShowZKDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<DecryptedVaultRecord | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  // Background prefetching for offline access (metadata only)
  React.useEffect(() => {
    if (records.length > 0) {
      const healthRecords: HealthRecord[] = records.map(r => ({
        id: r.id,
        title: r.title,
        date: r.date,
        type: r.type,
        securityLevel: r.securityLevel,
        isEncrypted: true,
        hash: r.hash,
        createdAt: r.createdAt,
      }));
      HealthRecordService.prefetchRecords(healthRecords);
    }
  }, [records]);

  // ─── Unlock Flow ───────────────────────────────────────────────────────────

  const handleUnlockStart = async () => {
    setUnlocking(true);
    
    // Step 0: Ensure Supabase migration is applied
    MedicalVaultService.ensureMigration().then(result => {
      console.info('[ZKVault] Migration status:', result.message);
    });

    // Step 1: Optional WebAuthn biometric check (if supported)
    if (WebAuthnService.isSupported()) {
      try {
        const assertion = await WebAuthnService.authenticate();
        if (assertion) {
          toast.success("生物识别验证通过");
        }
      } catch (err: any) {
        if (err.name === 'NotAllowedError') {
          toast.error("验证已取消");
          setUnlocking(false);
          return;
        }
        // Non-critical: biometric is optional layer
        console.warn("[WebAuthn] Skipping biometric:", err);
      }
    }
    
    // Step 2: Show passphrase input
    const vaultExists = MedicalVaultService.isVaultInitialized();
    setIsNewVault(!vaultExists);
    setShowPassphraseInput(true);
    setUnlocking(false);
  };

  const handlePassphraseSubmit = async () => {
    if (!passphrase) {
      setPassphraseError("请输入主密码");
      return;
    }
    if (passphrase.length < 6) {
      setPassphraseError("主密码至少需要 6 个字符");
      return;
    }
    if (isNewVault && passphrase !== confirmPassphrase) {
      setPassphraseError("两次输入的密码不一致");
      return;
    }

    setPassphraseError("");
    setUnlocking(true);

    try {
      let result: { key: CryptoKey; salt: Uint8Array };

      if (isNewVault) {
        // First-time setup: initialize vault with passphrase
        result = await MedicalVaultService.initializeVault(passphrase);
        toast.success("保险库已初始化，正在加密种子数据...");
      } else {
        // Unlock existing vault
        result = await MedicalVaultService.unlockVault(passphrase);
      }

      // Store key in memory only
      cryptoKeyRef.current = result.key;
      saltRef.current = result.salt;

      // Fetch and decrypt all records
      setLoadingRecords(true);
      const decryptedRecords = await MedicalVaultService.fetchAllRecords(result.key, result.salt);
      setRecords(decryptedRecords);
      setLoadingRecords(false);

      setIsUnlocked(true);
      setShowPassphraseInput(false);
      setPassphrase("");
      setConfirmPassphrase("");
      toast.success("保险库已解锁，所有数据已在本地解密");
    } catch (err: any) {
      if (err.message === 'WRONG_PASSPHRASE') {
        setPassphraseError("主密码错误，无法解密保险库");
      } else {
        setPassphraseError("解锁失败: " + (err.message || "未知错误"));
      }
    } finally {
      setUnlocking(false);
    }
  };

  // ─── Record Operations ────────────────────────────────────────────────────

  const handleAddRecord = useCallback(async (newRecord: { title: string; date: string; type: string; securityLevel: "High" | "Maximum"; content: string }) => {
    if (!cryptoKeyRef.current || !saltRef.current) {
      toast.error("保险库未解锁");
      return;
    }

    try {
      const decryptedRecord = await MedicalVaultService.addRecord(
        newRecord,
        cryptoKeyRef.current,
        saltRef.current
      );
      setRecords(prev => [decryptedRecord, ...prev]);
      toast.success("记录已通过 AES-256-GCM 加密并持久化");
    } catch (err: any) {
      toast.error("加密保存失败: " + (err.message || "未知错误"));
    }
  }, []);

  const handleRowClick = (record: DecryptedVaultRecord) => {
    setSelectedRecord(record);
    setShowDetailDialog(true);
  };

  // ─── Filtered Records ─────────────────────────────────────────────────────

  const filteredRecords = records.filter(r =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-brand-medical-white font-sans text-brand-navy pb-32 overflow-hidden">
      <Navbar />

      <main className="container mx-auto px-4 py-8 max-w-4xl relative">
        {/* WebAuthn Visual Effect */}
        <AnimatePresence>
          {unlocking && !showPassphraseInput && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
            >
              <div className="absolute inset-0 bg-brand-navy/40 backdrop-blur-sm" />
              <motion.div 
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="w-[500px] h-[500px] bg-brand-hailan-blue/30 rounded-full blur-[120px]"
              />
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="absolute w-[300px] h-[300px] border-2 border-brand-hailan-blue/20 rounded-[4rem]"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-neutral-400 hover:text-brand-hailan-blue transition-colors mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-black uppercase tracking-widest">返回</span>
        </button>

        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
           <div>
              <div className="flex items-center gap-2 text-[10px] font-black text-brand-hailan-blue uppercase tracking-widest mb-4">
                 <ShieldCheck className="w-3.5 h-3.5" />
                 Zero-Knowledge Private Vault
              </div>
              <h1 className="text-4xl font-black text-brand-navy tracking-tight">零知识医学保险库</h1>
              <p className="text-neutral-500 mt-4 leading-relaxed max-w-xl">
                 您的所有医疗记录均经过端到端加密（AES-256-GCM），并使用零知识证明（ZK-Proof）进行访问控制。加密密钥仅存在于您的设备内存中，即使是海蓝服务器也无法读取您的私密健康数据。
              </p>
           </div>
           {!isUnlocked && !showPassphraseInput && (
              <Button 
                onClick={handleUnlockStart}
                disabled={unlocking}
                className="rounded-2xl h-14 px-8 bg-brand-hailan-blue text-white font-bold shadow-xl shadow-brand-hailan-blue/20 hover:bg-brand-hailan-blue-hover transition-all"
              >
                {unlocking ? (
                  <Fingerprint className="w-5 h-5 mr-2 animate-pulse" />
                ) : (
                  <Lock className="w-5 h-5 mr-2" />
                )}
                {unlocking ? "正在验证生物指纹..." : "解锁医学保险库"}
              </Button>
           )}
        </header>

        <AnimatePresence mode="wait">
          {/* ─── Passphrase Input Screen ─────────────────────────────── */}
          {showPassphraseInput && !isUnlocked && (
            <motion.div
              key="passphrase"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative rounded-[2.5rem] bg-brand-navy overflow-hidden flex flex-col items-center justify-center text-white p-12 text-center"
            >
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
              </div>
              
              <KeyRound className="w-12 h-12 text-brand-hailan-blue mb-6" />
              <h2 className="text-2xl font-bold mb-2 tracking-tight">
                {isNewVault ? "设置保险库主密码" : "输入保险库主密码"}
              </h2>
              <p className="text-white/40 text-sm max-w-md mb-8">
                {isNewVault 
                  ? "首次使用，请设置一个主密码。此密码将用于 PBKDF2 密钥派生，生成 AES-256 加密密钥。请务必牢记，丢失后无法恢复。"
                  : "您的 AES-256-GCM 加密密钥将通过 PBKDF2（310,000 次迭代）从此密码派生。"
                }
              </p>

              <div className="w-full max-w-sm space-y-4">
                <div className="relative">
                  <input
                    type="password"
                    value={passphrase}
                    onChange={(e) => { setPassphrase(e.target.value); setPassphraseError(""); }}
                    onKeyDown={(e) => e.key === 'Enter' && !isNewVault && handlePassphraseSubmit()}
                    placeholder={isNewVault ? "设置主密码（≥6 位）" : "输入主密码"}
                    className="w-full h-14 px-6 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/30 text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-hailan-blue/40 transition-all"
                    autoFocus
                  />
                </div>

                {isNewVault && (
                  <input
                    type="password"
                    value={confirmPassphrase}
                    onChange={(e) => { setConfirmPassphrase(e.target.value); setPassphraseError(""); }}
                    onKeyDown={(e) => e.key === 'Enter' && handlePassphraseSubmit()}
                    placeholder="确认主密码"
                    className="w-full h-14 px-6 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/30 text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-hailan-blue/40 transition-all"
                  />
                )}

                {passphraseError && (
                  <motion.p 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-rose-400 text-sm"
                  >
                    {passphraseError}
                  </motion.p>
                )}

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowPassphraseInput(false);
                      setPassphrase("");
                      setConfirmPassphrase("");
                      setPassphraseError("");
                    }}
                    className="flex-1 h-12 rounded-2xl border-white/20 text-white hover:bg-white/10 bg-transparent"
                  >
                    取消
                  </Button>
                  <Button
                    onClick={handlePassphraseSubmit}
                    disabled={unlocking}
                    className="flex-1 h-12 rounded-2xl bg-brand-hailan-blue text-white hover:bg-brand-hailan-blue-hover"
                  >
                    {unlocking ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {isNewVault ? "正在初始化..." : "正在派生密钥..."}
                      </>
                    ) : (
                      isNewVault ? "创建保险库" : "解锁"
                    )}
                  </Button>
                </div>

                <div className="pt-4 text-[10px] text-white/20 font-mono space-y-1">
                  <p>PBKDF2-SHA256 • 310,000 iterations</p>
                  <p>AES-256-GCM • 96-bit IV • 128-bit auth tag</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* ─── Locked State ────────────────────────────────────────── */}
          {!isUnlocked && !showPassphraseInput && (
            <motion.div 
              key="locked"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative aspect-[21/9] md:aspect-[3/1] rounded-[2.5rem] bg-brand-navy overflow-hidden flex flex-col items-center justify-center text-white p-12 text-center"
            >
               <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
               </div>
               <EyeOff className="w-16 h-16 text-white/20 mb-6" />
               <h2 className="text-2xl font-bold mb-4 tracking-tight">此区域已通过硬件级加密</h2>
               <p className="text-white/40 text-sm max-w-md">请使用已绑定的 WebAuthn 生物识别设备进行身份确权，然后输入主密码派生解密密钥。数据将在本地安全环境解密。</p>
               
               {/* Decorative Gradient Scan Line */}
               {unlocking && (
                 <motion.div 
                   initial={{ top: "-10%" }}
                   animate={{ top: "110%" }}
                   transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                   className="absolute left-0 right-0 h-20 bg-gradient-to-b from-transparent via-brand-hailan-blue/20 to-transparent z-10"
                 />
               )}
            </motion.div>
          )}

          {/* ─── Unlocked State ──────────────────────────────────────── */}
          {isUnlocked && (
            <motion.div 
              key="unlocked"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
               {/* Search & Filter */}
               <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-300" />
                     <input 
                       type="text" 
                       placeholder="搜索解密后的记录..." 
                       value={searchQuery}
                       onChange={(e) => setSearchQuery(e.target.value)}
                       className="w-full h-12 pl-12 pr-4 bg-white border border-neutral-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-hailan-blue/20 transition-all"
                     />
                  </div>
                  <div className="flex gap-2">
                     <ResponsiveDialog 
                        title="AI 深度健康分析"
                        trigger={
                          <button className="h-12 px-6 rounded-2xl bg-brand-hailan-blue/10 text-brand-hailan-blue text-xs font-bold flex items-center gap-2 hover:bg-brand-hailan-blue/20 transition-all">
                             <Sparkles className="w-4 h-4" /> AI 分析
                          </button>
                        }
                      >
                        <AIHealthAnalysis data={records.map(r => ({
                          id: r.id,
                          title: r.title,
                          date: r.date,
                          type: r.type,
                          securityLevel: r.securityLevel,
                          isEncrypted: true,
                        }))} records={records} />
                      </ResponsiveDialog>
                     <button className="h-12 px-6 rounded-2xl bg-white border border-neutral-100 text-xs font-bold hover:bg-neutral-50 transition-all">所有类型</button>
                     <button 
                       onClick={() => setShowAddDialog(true)}
                       className="h-12 px-6 rounded-2xl bg-brand-navy text-white text-xs font-bold flex items-center gap-2 hover:bg-brand-navy/90 transition-all"
                     >
                        <Plus className="w-4 h-4" /> 导入记录
                     </button>
                  </div>
               </div>

               {/* Stats Overview */}
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <VaultStat label="已存储记录" value={records.length.toString()} icon={FileText} />
                  <VaultStat label="加密算法" value="AES-256-GCM" icon={ShieldCheck} />
                  <VaultStat label="密钥派生" value="PBKDF2" icon={Database} />
               </div>

               {/* Loading state */}
               {loadingRecords && (
                 <div className="flex flex-col items-center justify-center py-16 gap-4">
                   <Loader2 className="w-8 h-8 animate-spin text-brand-hailan-blue" />
                   <p className="text-sm text-neutral-400">正在解密记录...</p>
                 </div>
               )}

               {/* Records List */}
               {!loadingRecords && (
                 <div className="bg-white rounded-[2.5rem] border border-neutral-100 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                       <table className="w-full text-left border-collapse">
                          <thead>
                             <tr className="border-b border-neutral-50">
                                <th className="px-8 py-6 text-[10px] font-black text-neutral-400 uppercase tracking-widest">文件名</th>
                                <th className="px-8 py-6 text-[10px] font-black text-neutral-400 uppercase tracking-widest">类型</th>
                                <th className="px-8 py-6 text-[10px] font-black text-neutral-400 uppercase tracking-widest">日期</th>
                                <th className="px-8 py-6 text-[10px] font-black text-neutral-400 uppercase tracking-widest">安全等级</th>
                                <th className="px-8 py-6"></th>
                             </tr>
                          </thead>
                          <tbody>
                             {filteredRecords.map((record) => (
                               <tr 
                                 key={record.id} 
                                 onClick={() => handleRowClick(record)}
                                 className="hover:bg-neutral-50/50 transition-colors group cursor-pointer"
                               >
                                  <td className="px-8 py-6">
                                     <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-brand-hailan-blue/5 text-brand-hailan-blue flex items-center justify-center">
                                           <FileText className="w-5 h-5" />
                                        </div>
                                        <div>
                                           <p className="text-sm font-bold group-hover:text-brand-hailan-blue transition-colors">{record.title}</p>
                                           <p className="text-[10px] text-neutral-400 font-mono mt-1 tracking-tighter">
                                             SHA-256: {record.hash}
                                           </p>
                                        </div>
                                     </div>
                                  </td>
                                  <td className="px-8 py-6">
                                     <span className="px-3 py-1 bg-neutral-100 rounded-full text-[9px] font-black text-neutral-500 uppercase tracking-widest">
                                        {record.type}
                                     </span>
                                  </td>
                                  <td className="px-8 py-6 text-sm text-neutral-500 font-mono">
                                     {record.date}
                                  </td>
                                  <td className="px-8 py-6">
                                     <div className="flex items-center gap-2">
                                        <ShieldAlert className={cn(
                                          "w-3.5 h-3.5",
                                          record.securityLevel === 'Maximum' ? "text-rose-500" : "text-amber-500"
                                        )} />
                                        <span className={cn(
                                          "text-[10px] font-black uppercase tracking-widest",
                                          record.securityLevel === 'Maximum' ? "text-rose-500" : "text-amber-500"
                                        )}>
                                           {record.securityLevel}
                                        </span>
                                     </div>
                                  </td>
                                  <td className="px-8 py-6 text-right">
                                     <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="p-2 rounded-lg bg-white border border-neutral-100 text-neutral-400 hover:text-brand-navy hover:shadow-sm">
                                           <Download className="w-4 h-4" />
                                        </button>
                                        <button className="p-2 rounded-lg bg-white border border-neutral-100 text-neutral-400 hover:text-brand-navy hover:shadow-sm">
                                           <Share2 className="w-4 h-4" />
                                        </button>
                                        <button className="p-2 rounded-lg bg-white border border-neutral-100 text-neutral-400 hover:text-brand-navy hover:shadow-sm">
                                           <MoreVertical className="w-4 h-4" />
                                        </button>
                                     </div>
                                  </td>
                               </tr>
                             ))}
                             {filteredRecords.length === 0 && !loadingRecords && (
                               <tr>
                                 <td colSpan={5} className="px-8 py-16 text-center text-neutral-400 text-sm">
                                   {searchQuery ? "未找到匹配的记录" : "保险库为空，点击「导入记录」添加第一条加密记录"}
                                 </td>
                               </tr>
                             )}
                          </tbody>
                       </table>
                    </div>
                 </div>
               )}

               {/* ZK Proof Sharing */}
               <div className="p-8 bg-brand-hailan-blue rounded-[2.5rem] text-white flex flex-col md:flex-row items-center gap-8 shadow-2xl shadow-brand-hailan-blue/20">
                  <div className="shrink-0 w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center">
                     <ShieldCheck className="w-10 h-10 text-brand-medical-white" />
                  </div>
                  <div>
                     <h4 className="text-xl font-bold">零知识授权访问</h4>
                     <p className="text-white/60 text-sm mt-2">需要向医生出示报告？生成一个单次有效的 ZK-Proof，对方只能验证报告的真实性，而无法获取您的完整历史或私钥。</p>
                     <button 
                       onClick={() => setShowZKDialog(true)}
                       className="mt-4 text-[10px] font-black uppercase tracking-widest px-6 h-10 rounded-xl bg-white text-brand-hailan-blue hover:bg-neutral-100 transition-all"
                     >
                        立即生成授权证明
                     </button>
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Dialogs */}
        <AddRecordDialog 
          open={showAddDialog} 
          onOpenChange={setShowAddDialog} 
          onAdd={handleAddRecord} 
        />
        <RecordDetailDialog 
          open={showDetailDialog} 
          onOpenChange={setShowDetailDialog} 
          record={selectedRecord} 
        />
        <ZKProofDialog 
          open={showZKDialog} 
          onOpenChange={setShowZKDialog}
          records={records}
        />
      </main>

      <BottomNav />
    </div>
  );
}

function VaultStat({ label, value, icon: Icon }: any) {
  return (
    <GlassCard className="p-6 border-neutral-100 flex items-center gap-4">
       <div className="w-12 h-12 rounded-2xl bg-neutral-50 flex items-center justify-center text-brand-navy">
          <Icon className="w-6 h-6" />
       </div>
       <div>
          <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">{label}</p>
          <p className="text-xl font-black text-brand-navy tracking-tight">{value}</p>
       </div>
    </GlassCard>
  );
}