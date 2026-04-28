'use client';

interface CaseTimelineProps {
  status: string;
}

const steps = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'under_review', label: 'Under Review' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
];

// Map display status strings to step keys
function normalizeStatus(status: string): string {
  const s = status.toLowerCase().replace(/\s+/g, '_');
  if (s.includes('review')) return 'under_review';
  if (s.includes('assign')) return 'assigned';
  if (s.includes('progress') || s.includes('active')) return 'in_progress';
  if (s.includes('resolv') || s.includes('closed') || s.includes('complete')) return 'resolved';
  return 'submitted';
}

export default function CaseTimeline({ status }: CaseTimelineProps) {
  const currentKey = normalizeStatus(status);
  const currentIndex = steps.findIndex(s => s.key === currentKey);

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '8px 0', overflowX: 'auto' }}>
      {steps.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isPending = index > currentIndex;

        return (
          <div key={step.key} style={{ display: 'flex', alignItems: 'center', flex: index < steps.length - 1 ? 1 : 'none' }}>
            {/* Step */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', minWidth: '72px' }}>
              {/* Circle */}
              <div style={{ position: 'relative' }}>
                {isCurrent && (
                  <div style={{
                    position: 'absolute',
                    inset: '-4px',
                    borderRadius: '50%',
                    background: 'rgba(15,118,110,0.2)',
                    animation: 'pulse-ring 1.8s ease-out infinite',
                  }} />
                )}
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: isCompleted ? '#0F766E' : isCurrent ? '#0F766E' : 'white',
                  border: isPending ? '2px solid #d1d5db' : '2px solid #0F766E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: 1,
                  flexShrink: 0,
                  transition: 'all 0.3s',
                }}>
                  {isCompleted && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {isCurrent && (
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'white' }} />
                  )}
                  {isPending && (
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#d1d5db' }} />
                  )}
                </div>
              </div>
              {/* Label */}
              <span style={{
                fontSize: '10.5px',
                fontWeight: isCurrent ? '700' : isCompleted ? '600' : '500',
                color: isCompleted ? '#0F766E' : isCurrent ? '#0F766E' : '#9ca3af',
                textAlign: 'center',
                lineHeight: '1.3',
                whiteSpace: 'nowrap',
              }}>
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {index < steps.length - 1 && (
              <div style={{
                flex: 1,
                height: '2px',
                background: index < currentIndex ? '#0F766E' : '#e5e7eb',
                marginBottom: '20px',
                transition: 'background 0.3s',
              }} />
            )}
          </div>
        );
      })}

      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 0.8; }
          100% { transform: scale(1.6); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
