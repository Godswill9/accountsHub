import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

const ICONS = {
  default: <Info className="h-5 w-5 shrink-0 text-slate-500" />,
  destructive: <XCircle className="h-5 w-5 shrink-0 text-red-500" />,
  success: <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />,
  warning: <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />,
}

// Many callers only set title "Success"/"Error"; colour those too.
const variantOf = (variant: any, title: any) =>
  variant ?? (title === "Success" ? "success" : title === "Error" ? "destructive" : "default")

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, variant, ...props }) {
        const v = variantOf(variant, title)
        return (
          <Toast key={id} variant={v} {...props}>
            {ICONS[v as keyof typeof ICONS] ?? ICONS.default}
            <div className="grid flex-1 gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
