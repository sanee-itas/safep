import { ChevronLeft } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface OnboardingStepProps {
  step: number;
  totalSteps: number;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showBack?: boolean;
  children: React.ReactNode;
}

export function OnboardingStep({ step, totalSteps, title, subtitle, onBack, showBack = true, children }: OnboardingStepProps) {
  const progress = (step / totalSteps) * 100;

  return (
    <div className="flex flex-col min-h-full animate-fade-up">
      {/* Header with progress */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          {showBack && step > 1 ? (
            <button onClick={onBack} className="w-10 h-10 rounded-full bg-foreground/5 flex items-center justify-center btn-press">
              <ChevronLeft size={20} className="text-foreground/70" />
            </button>
          ) : (
            <div className="w-10" />
          )}
          <div className="flex-1">
            <Progress value={progress} className="h-1.5" />
          </div>
          <span className="text-text-tertiary text-xs font-medium min-w-[36px] text-right">{step}/{totalSteps}</span>
        </div>
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        {subtitle && <p className="text-text-secondary text-sm mt-1">{subtitle}</p>}
      </div>

      {/* Content */}
      <div className="flex-1 px-5 pb-6">
        {children}
      </div>
    </div>
  );
}
