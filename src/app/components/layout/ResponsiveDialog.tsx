import * as React from "react";
import { useMediaQuery } from "@/hooks/use-media-query"; // I'll create this if it doesn't exist
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from "@/app/components/ui/dialog";
import { 
  Drawer, 
  DrawerContent, 
  DrawerHeader, 
  DrawerTitle
} from "@/app/components/ui/drawer";
import { cn } from "@/app/components/design-system/utils";

interface ResponsiveDialogProps {
  children: React.ReactNode;
  trigger?: React.ReactNode;
  title?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function ResponsiveDialog({
  children,
  trigger,
  title,
  open: controlledOpen,
  onOpenChange,
  className
}: ResponsiveDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  
  // Use controlled open if provided, otherwise use internal state
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const handleOpenChange = (newOpen: boolean) => {
    if (onOpenChange) {
      onOpenChange(newOpen);
    } else {
      setInternalOpen(newOpen);
    }
  };

  // Render trigger with click handler instead of using Radix Trigger components
  const triggerElement = trigger ? (
    <div onClick={() => handleOpenChange(true)} style={{ display: 'inline-block' }}>
      {trigger}
    </div>
  ) : null;

  if (isDesktop) {
    return (
      <>
        {triggerElement}
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogContent className={cn("sm:max-w-[600px] rounded-[2rem] p-0 border-none bg-white", className)}>
            {title && (
              <DialogHeader className="px-8 pt-8">
                <DialogTitle className="text-2xl font-black text-brand-navy">{title}</DialogTitle>
              </DialogHeader>
            )}
            <div className="px-8 pb-8 pt-4">
              {children}
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      {triggerElement}
      <Drawer open={open} onOpenChange={handleOpenChange}>
        <DrawerContent className={cn("rounded-t-[3rem] p-0 border-none bg-white", className)}>
          {title && (
            <DrawerHeader className="px-8 pt-8">
              <DrawerTitle className="text-2xl font-black text-brand-navy">{title}</DrawerTitle>
            </DrawerHeader>
          )}
          <div className="px-8 pb-12 pt-4">
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}