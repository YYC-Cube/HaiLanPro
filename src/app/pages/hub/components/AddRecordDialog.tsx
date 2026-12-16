import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import { Upload, Lock, Loader2, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AddRecordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (record: {
    title: string;
    date: string;
    type: string;
    securityLevel: "High" | "Maximum";
    content: string;
  }) => Promise<void>;
}

export function AddRecordDialog({ open, onOpenChange, onAdd }: AddRecordDialogProps) {
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [content, setContent] = React.useState("");
  const [type, setType] = React.useState("Lab Result");
  const [securityLevel, setSecurityLevel] = React.useState<"High" | "Maximum">("High");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.target as HTMLFormElement);
    const title = formData.get("title") as string;
    const date = formData.get("date") as string;

    try {
      await onAdd({
        title,
        date,
        type,
        securityLevel,
        content: content || `${title} 的详细医学数据。此内容已通过 AES-256-GCM 加密保护。`,
      });
      setSuccess(true);
      setTimeout(() => {
        setLoading(false);
        setSuccess(false);
        setContent("");
        setType("Lab Result");
        setSecurityLevel("High");
        onOpenChange(false);
      }, 1000);
    } catch {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!loading) {
        onOpenChange(val);
        if (!val) {
          setContent("");
          setType("Lab Result");
          setSecurityLevel("High");
        }
      }
    }}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-brand-hailan-blue" />
            导入新的医疗记录
          </DialogTitle>
          <DialogDescription>
            所有数据将在本地使用 AES-256-GCM 加密后再保存至云端保险库。加密密钥永远不会离开您的设备。
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-12 gap-4"
            >
              <CheckCircle className="w-16 h-16 text-green-500" />
              <p className="font-bold text-green-600">加密完成，记录已安全存储</p>
              <p className="text-xs text-neutral-400 font-mono">AES-256-GCM • PBKDF2-SHA256</p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              className="grid gap-4 py-4"
            >
              <div className="grid gap-2">
                <Label htmlFor="title">记录名称</Label>
                <Input id="title" name="title" placeholder="例如：2026 血常规检查" required />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="date">日期</Label>
                  <Input id="date" name="date" type="date" required />
                </div>
                <div className="grid gap-2">
                  <Label>类型</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Lab Result">实验室化验</SelectItem>
                      <SelectItem value="Imaging">影像学检查</SelectItem>
                      <SelectItem value="Clinical Note">临床诊断</SelectItem>
                      <SelectItem value="Prescription">处方单</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-2">
                <Label>安全等级</Label>
                <Select 
                  value={securityLevel} 
                  onValueChange={(v) => setSecurityLevel(v as "High" | "Maximum")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择等级" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">高 (High)</SelectItem>
                    <SelectItem value="Maximum">最高绝密 (Maximum)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>临床记录内容（可选）</Label>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="输入或粘贴诊断报告文本内容..."
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="grid gap-2">
                <Label>附件文件</Label>
                <div className="border-2 border-dashed border-neutral-200 rounded-xl p-6 flex flex-col items-center justify-center text-neutral-400 hover:border-brand-hailan-blue hover:text-brand-hailan-blue transition-colors cursor-pointer bg-neutral-50/50">
                  <Upload className="w-8 h-8 mb-2" />
                  <span className="text-xs font-bold uppercase tracking-wide">点击上传或拖拽文件</span>
                  <span className="text-[10px] opacity-50 mt-1">支持 PDF, DICOM, JPG（文件将在本地加密）</span>
                </div>
              </div>

              {/* Encryption info banner */}
              <div className="bg-neutral-50 rounded-xl p-3 text-[10px] text-neutral-400 font-mono space-y-1 border border-neutral-100">
                <p>加密流程: 明文 → AES-256-GCM → Base64 → Supabase</p>
                <p>密钥派生: PBKDF2-SHA256 (310,000 iterations)</p>
                <p>IV: 96-bit random per record • Salt: 128-bit</p>
              </div>
              
              <DialogFooter>
                 <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
                   取消
                 </Button>
                 <Button type="submit" disabled={loading} className="bg-brand-hailan-blue text-white min-w-[140px]">
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        正在加密...
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 mr-2" />
                        加密并导入
                      </>
                    )}
                 </Button>
              </DialogFooter>
            </motion.form>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
