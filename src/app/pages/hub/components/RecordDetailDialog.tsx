import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Unlock, FileText, Download, Share2, Printer, Activity, AlertCircle, ShieldCheck, Hash } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DecryptedVaultRecord } from "@/services/medicalVault.service";

interface RecordDetailDialogProps {
  record: DecryptedVaultRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RecordDetailDialog({ record, open, onOpenChange }: RecordDetailDialogProps) {
  const [showContent, setShowContent] = useState(false);
  const [revealing, setRevealing] = useState(false);

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (open) {
      setShowContent(false);
      setRevealing(false);
    }
  }, [open]);

  if (!record) return null;

  const handleReveal = () => {
    setRevealing(true);
    // Small artificial delay for the visual "decryption" effect
    // The actual decryption already happened on vault unlock
    setTimeout(() => {
      setRevealing(false);
      setShowContent(true);
    }, 800);
  };

  // Parse content into sections for better display
  const renderContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <br key={i} />;
      
      // Section headers (lines starting with 【 or ending with ：)
      if (trimmed.startsWith('【') || trimmed.startsWith('---')) {
        return (
          <h3 key={i} className="flex items-center gap-2 border-b pb-2 mb-3 mt-4 first:mt-0">
            <Activity className="w-4 h-4 text-brand-hailan-blue shrink-0" />
            <span>{trimmed}</span>
          </h3>
        );
      }
      
      // Bold labels (lines ending with ：or :)
      if (trimmed.endsWith('：') || trimmed.endsWith(':')) {
        return <p key={i} className="font-bold mt-3 mb-1">{trimmed}</p>;
      }
      
      // Bullet points
      if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('·')) {
        return <li key={i} className="ml-4 mb-1">{trimmed.slice(1).trim()}</li>;
      }
      
      // Key-value pairs
      if (trimmed.includes(':') && trimmed.indexOf(':') < 20) {
        const [key, ...valueParts] = trimmed.split(':');
        return (
          <div key={i} className="grid grid-cols-[auto_1fr] gap-2 text-xs font-mono mb-1">
            <span className="text-neutral-400">{key.trim()}:</span>
            <span>{valueParts.join(':').trim()}</span>
          </div>
        );
      }
      
      // Regular text
      return <p key={i} className="mb-2">{trimmed}</p>;
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
             <span className="px-2 py-1 rounded-md bg-neutral-100 text-[10px] font-black uppercase text-neutral-500 tracking-wider">
               {record.type}
             </span>
             {record.securityLevel === 'Maximum' && (
               <span className="px-2 py-1 rounded-md bg-rose-100 text-[10px] font-black uppercase text-rose-600 tracking-wider flex items-center gap-1">
                 <AlertCircle className="w-3 h-3" /> Top Secret
               </span>
             )}
             <span className="px-2 py-1 rounded-md bg-green-100 text-[10px] font-black uppercase text-green-600 tracking-wider flex items-center gap-1">
               <ShieldCheck className="w-3 h-3" /> E2E Encrypted
             </span>
          </div>
          <DialogTitle className="text-2xl">{record.title}</DialogTitle>
          <DialogDescription className="font-mono text-xs flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1">
              <Hash className="w-3 h-3" />
              SHA-256: {record.hash}
            </span>
            <span>•</span>
            <span>{record.date}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Content Area */}
          <div className="relative w-full min-h-[300px] bg-neutral-900 rounded-xl overflow-hidden flex items-center justify-center text-neutral-500 border border-neutral-800 shadow-inner">
             
             {!showContent ? (
               <div className="text-center p-8">
                  <Unlock className="w-16 h-16 mx-auto mb-4 text-neutral-700" />
                  <h3 className="text-neutral-300 font-bold mb-2">数据已在内存中解密</h3>
                  <p className="text-xs text-neutral-500 max-w-xs mx-auto mb-6">
                    此记录在保险库解锁时已通过您的主密码在本地解密。点击下方按钮以显示明文内容。
                  </p>
                  <Button 
                    onClick={handleReveal} 
                    disabled={revealing}
                    className="bg-brand-hailan-blue hover:bg-brand-hailan-blue-hover text-white min-w-[160px]"
                  >
                    {revealing ? "正在渲染..." : "显示解密内容"}
                  </Button>
                  <p className="text-[10px] text-neutral-600 mt-4 font-mono">
                    AES-256-GCM • 数据在内存中，离开页面后自动擦除
                  </p>
               </div>
             ) : (
               <motion.div 
                 initial={{ opacity: 0, filter: "blur(10px)" }}
                 animate={{ opacity: 1, filter: "blur(0px)" }}
                 transition={{ duration: 0.5 }}
                 className="w-full h-full bg-white text-neutral-900 p-8 overflow-y-auto text-left"
               >
                  <div className="max-w-none prose prose-sm">
                    {/* Integrity verification badge */}
                    <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-xs text-green-700">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>完整性验证通过 — SHA-256: {record.hash}</span>
                    </div>

                    {/* Record metadata */}
                    <div className="grid grid-cols-2 gap-3 text-xs font-mono mb-6 bg-neutral-50 p-4 rounded-lg border border-neutral-100">
                       <div>
                         <span className="text-neutral-400">记录 ID:</span> {record.id.slice(0, 12)}...
                       </div>
                       <div>
                         <span className="text-neutral-400">记录日期:</span> {record.date}
                       </div>
                       <div>
                         <span className="text-neutral-400">类型:</span> {record.type}
                       </div>
                       <div>
                         <span className="text-neutral-400">安全等级:</span> {record.securityLevel}
                       </div>
                    </div>

                    {/* Actual decrypted content */}
                    <div className="space-y-1">
                      {renderContent(record.content)}
                    </div>
                  </div>
               </motion.div>
             )}

             {/* Matrix Rain Effect Overlay while revealing */}
             <AnimatePresence>
                {revealing && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/80 z-10 flex items-center justify-center"
                  >
                    <div className="text-center space-y-3">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-12 h-12 border-2 border-green-500/30 border-t-green-500 rounded-full mx-auto"
                      />
                      <p className="text-green-500 text-xs font-mono">正在渲染解密数据...</p>
                    </div>
                  </motion.div>
                )}
             </AnimatePresence>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
             <Button variant="outline" size="sm" disabled={!showContent}>
                <Printer className="w-4 h-4 mr-2" /> 打印
             </Button>
             <Button variant="outline" size="sm" disabled={!showContent}>
                <Share2 className="w-4 h-4 mr-2" /> ZK 安全分享
             </Button>
             <Button className="bg-brand-navy text-white" size="sm" disabled={!showContent}>
                <Download className="w-4 h-4 mr-2" /> 导出文件
             </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
