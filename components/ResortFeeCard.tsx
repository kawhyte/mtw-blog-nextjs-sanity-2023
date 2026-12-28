import { CheckCircle2, MinusCircle, XCircle } from 'lucide-react'

interface ResortFeeData {
  amount?: number
  covers?: string[]
  worthIt?: 'yes' | 'partially' | 'no'
}

const worthItConfig = {
  yes: {
    label: 'Worth it',
    Icon: CheckCircle2,
    className: 'text-success',
  },
  partially: {
    label: 'Partially worth it',
    Icon: MinusCircle,
    className: 'text-warning',
  },
  no: {
    label: 'Not worth it',
    Icon: XCircle,
    className: 'text-destructive',
  },
}

export default function ResortFeeCard({ data }: { data: ResortFeeData }) {
  const hasContent = data.amount != null || data.covers?.length || data.worthIt
  if (!hasContent) return null

  const worthIt = data.worthIt ? worthItConfig[data.worthIt] : null

  return (
    <div className="rounded-2xl bg-pastel-cream p-5 md:p-6">
      <div className="mb-3 flex items-center text-lg font-bold tracking-tight text-foreground">
        Resort fee
        {data.amount != null && (
          <span className="ml-auto text-title font-bold text-foreground leading-none">
            ${data.amount}
            <span className="text-sm font-normal text-muted-foreground">
              /night
            </span>
          </span>
        )}
      </div>

      {data.covers && data.covers.length > 0 && (
        <div className="mb-4">
          <p className="mb-2 text-base text-muted-foreground">Covers</p>
          <div className="flex flex-wrap gap-2">
            {data.covers.map((item) => (
              <span
                key={item}
                className="rounded-lg bg-white px-3 py-1 text-sm font-semibold text-foreground"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {worthIt && (
        <div className={`flex items-center font-semibold ${worthIt.className}`}>
          <worthIt.Icon className="mr-2 h-4 w-4 shrink-0" />
          {worthIt.label}
        </div>
      )}
    </div>
  )
}
