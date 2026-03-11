import * as React from "react";
import { X } from "lucide-react";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  size?: "default" | "lg" | "xl" | "full";
}

const WIDTHS = {
  default: "480px",
  lg: "720px",
  xl: "900px",
  full: "100%",
};

export function Sheet({ open, onClose, children, size = "lg" }: SheetProps) {
  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 520, display: "flex" }}>
      {/* Backdrop */}
      <div
        style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)" }}
        onClick={onClose}
      />
      {/* Drawer */}
      <div
        style={{
          position: "relative",
          marginLeft: "auto",
          height: "100%",
          overflowY: "auto",
          width: WIDTHS[size],
          background: "var(--p-color-bg-surface, #fff)",
          boxShadow: "var(--p-shadow-modal, -8px 0 32px rgba(0,0,0,0.15))",
        }}
      >
        {children}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "var(--p-color-icon-subdued, #6d7175)",
            padding: "4px",
            borderRadius: "4px",
          }}
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}

export function SheetHeader({ className: _className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      style={{ borderBottom: "1px solid var(--p-color-border, #e1e3e5)", padding: "20px 24px" }}
      {...props}
    />
  );
}

export function SheetTitle({ className: _className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      style={{ fontSize: "16px", fontWeight: 600, color: "var(--p-color-text, #202223)", margin: 0 }}
      {...props}
    />
  );
}

export function SheetContent({ className: _className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div style={{ padding: "24px" }} {...props} />;
}

export function SheetFooter({ className: _className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      style={{
        borderTop: "1px solid var(--p-color-border, #e1e3e5)",
        padding: "20px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: "8px",
      }}
      {...props}
    />
  );
}
