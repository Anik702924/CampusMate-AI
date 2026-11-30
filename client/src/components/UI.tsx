import type { ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'

export function Button({ children, variant = 'primary', className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  children: ReactNode
}) {
  const styles = {
    primary: 'bg-[#3158c7] text-white border-[#3158c7] hover:bg-[#274ba9]',
    secondary: 'bg-white text-[#26324a] border-[#dfe5ef] hover:bg-[#f7f9fc]',
    ghost: 'bg-transparent text-[#526078] border-transparent hover:bg-[#edf1f7]',
    danger: 'bg-[#c84a4a] text-white border-[#c84a4a] hover:bg-[#ad3d3d]',
  }
  return (
    <button className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold transition ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}

export function Input({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`h-10 w-full rounded-md border border-[#dfe5ef] bg-white px-3 text-sm outline-none transition placeholder:text-[#9aa4b5] focus:border-[#3158c7] focus:ring-3 focus:ring-[#3158c7]/10 ${className}`} {...props} />
}

export function Textarea({ className = '', ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`w-full rounded-md border border-[#dfe5ef] bg-white px-3 py-2 text-sm outline-none transition placeholder:text-[#9aa4b5] focus:border-[#3158c7] focus:ring-3 focus:ring-[#3158c7]/10 ${className}`} {...props} />
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-lg border border-[#e2e7ef] bg-white ${className}`}>{children}</section>
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="text-2xl font-bold tracking-tight text-[#18243a]">{title}</h1>{description && <p className="mt-1 text-sm text-[#718096]">{description}</p>}</div>
      {action}
    </div>
  )
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-[#dfe5ef] bg-[#fafbfc] px-6 text-center">
      <div className="mb-3 h-10 w-10 rounded-md border border-[#dfe5ef] bg-white" />
      <h3 className="font-semibold text-[#26324a]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#718096]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-[#718096]"><LoaderCircle className="h-4 w-4 animate-spin" />{label}</div>
}
