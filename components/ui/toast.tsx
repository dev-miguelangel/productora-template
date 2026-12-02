"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Tone = "success" | "error";
interface ToastItem {
  id: number;
  tone: Tone;
  text: string;
}

const ToastContext = createContext<((text: string, tone?: Tone) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const show = useCallback((text: string, tone: Tone = "success") => {
    const id = ++nextId.current;
    setItems((current) => [...current, { id, tone, text }]);
    setTimeout(() => setItems((current) => current.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <ToastContext value={show}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className="flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-2.5 text-sm shadow-lg"
          >
            {t.tone === "success" ? (
              <CheckCircle2 className="size-4 text-emerald-600" aria-hidden />
            ) : (
              <XCircle className="size-4 text-red-600" aria-hidden />
            )}
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast requiere <ToastProvider>");
  return show;
}
