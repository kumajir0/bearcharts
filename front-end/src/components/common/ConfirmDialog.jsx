import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
export function ConfirmDialog({ open, onConfirm, onCancel, title, description, confirmText = "Confirm", cancelText = "Cancel", variant = "default", loading = false, }) {
    // Prevent default behavior if onConfirm performs an async task directly
    const handleConfirm = (e) => {
        e.preventDefault();
        onConfirm();
    };
    return (<Dialog open={open} onOpenChange={(isOpen) => !isOpen && !loading && onCancel()}>
      <DialogContent size="sm" loading={loading} preventCloseOnLoading>
        <DialogHeader variant={variant === "destructive" ? "destructive" : "default"} compact hideBorder>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {description && (<DialogBody compact>
             <p className="text-muted-foreground text-sm">{description}</p>
          </DialogBody>)}
        <DialogFooter compact hideBorder>
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={handleConfirm} loading={loading}>
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>);
}
