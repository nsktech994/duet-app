interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
}

export function Toast({ message, type = 'info', onClose }: ToastProps) {
  const colors = {
    success: 'bg-success/20 border-success text-success',
    error: 'bg-error/20 border-error text-error',
    info: 'bg-accent-primary/20 border-accent-primary text-accent-primary',
  };

  return (
    <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-lg border ${colors[type]} flex items-center gap-3 animate-fade-in`}>
      <span>{message}</span>
      <button onClick={onClose} className="hover:opacity-70">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}