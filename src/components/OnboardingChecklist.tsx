import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

export type OnboardingStepStatus = 'complete' | 'current' | 'pending';

export interface OnboardingStep {
  id: string;
  title: string;
  description?: string;
  status: OnboardingStepStatus;
  actionLabel?: string;
  onClick?: () => void;
}

interface OnboardingChecklistProps {
  title?: string;
  description?: string;
  steps: OnboardingStep[];
}

function StepIcon({ status }: { status: OnboardingStepStatus }) {
  if (status === 'complete') {
    return <CheckCircle2 size={18} aria-hidden="true" />;
  }

  if (status === 'current') {
    return <Loader2 size={18} aria-hidden="true" />;
  }

  return <Circle size={18} aria-hidden="true" />;
}

export function OnboardingChecklist({ title, description, steps }: OnboardingChecklistProps) {
  return (
    <section className="card">
      {title || description ? (
        <header className="card-header">
          <div>
            {title ? <h2 className="card-title">{title}</h2> : null}
            {description ? <p className="card-kicker">{description}</p> : null}
          </div>
        </header>
      ) : null}
      <ol className="onboarding-list">
        {steps.map((step) => {
          const clickable = Boolean(step.onClick);

          return (
            <li key={step.id}>
              <button
                className={`onboarding-step ${clickable ? 'is-clickable' : ''}`}
                type="button"
                disabled={!clickable}
                onClick={step.onClick}
              >
                <span className={`step-marker ${step.status === 'complete' ? 'is-complete' : ''}`}>
                  <StepIcon status={step.status} />
                </span>
                <span>
                  <span className="step-title">{step.title}</span>
                  {step.description ? <span className="step-description">{step.description}</span> : null}
                </span>
                {step.actionLabel ? <span className="btn btn-secondary">{step.actionLabel}</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
