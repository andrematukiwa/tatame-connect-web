import { cn } from '@/lib/cn'

export interface WizardStepsProps {
  steps: string[]
  current: number
  accent?: 'professor' | 'academia'
}

export function WizardSteps({ steps, current, accent = 'professor' }: WizardStepsProps) {
  const accentVar = accent === 'academia' ? 'var(--academia)' : 'var(--professor)'

  return (
    <ol className="mb-8 flex items-center gap-2">
      {steps.map((step, index) => {
        const stepNumber = index + 1
        const isDone = stepNumber < current
        const isCurrent = stepNumber === current
        return (
          <li key={step} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold',
                !isDone && !isCurrent && 'border-border text-text-faint',
              )}
              style={
                isDone || isCurrent
                  ? {
                      backgroundColor: isCurrent ? 'transparent' : accentVar,
                      borderColor: accentVar,
                      color: isCurrent ? accentVar : '#0c0d10',
                    }
                  : undefined
              }
            >
              {stepNumber}
            </div>
            <span
              className={cn(
                'hidden text-sm font-medium sm:inline',
                isCurrent ? 'text-text' : 'text-text-faint',
              )}
            >
              {step}
            </span>
            {stepNumber < steps.length && <div className="h-px flex-1 bg-border" />}
          </li>
        )
      })}
    </ol>
  )
}
