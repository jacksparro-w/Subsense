import { useToast } from "@/hooks/use-toast";
import { Toast, ToastTitle, ToastDescription } from "@/components/ui/toast";

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
      {toasts
        .filter(t => t.open)
        .map(t => (
          <div
            key={t.id}
            className="pointer-events-auto animate-in slide-in-from-bottom-2 fade-in-0 duration-300"
          >
            <Toast variant={t.variant} onClose={() => dismiss(t.id)}>
              {t.title && <ToastTitle>{t.title}</ToastTitle>}
              {t.description && <ToastDescription>{t.description}</ToastDescription>}
            </Toast>
          </div>
        ))}
    </div>
  );
}
