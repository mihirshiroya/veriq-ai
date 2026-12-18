import { useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  className = '',
  id,
  'aria-describedby': description,
  'aria-invalid': invalid,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = error || helperText ? `${inputId}-description` : undefined;

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-describedby={[description, messageId].filter(Boolean).join(' ') || undefined}
        aria-invalid={error ? true : invalid}
        className={`
          block w-full px-3 py-2 border rounded-md bg-card text-sm text-foreground
          focus-visible:outline-ring
          ${error ? 'border-destructive' : 'border-input'}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p id={messageId} className="text-sm text-destructive">{error}</p>
      )}
      {helperText && !error && (
        <p id={messageId} className="text-sm text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
};
