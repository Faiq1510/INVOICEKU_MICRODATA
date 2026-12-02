"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  label?: string;
  error?: string;
  hint?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export function Input({
  label,
  error,
  hint,
  prefix,
  suffix,
  className = "",
  id,
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--color-ink)]"
        >
          {label}
          {props.required && <span className="text-[var(--color-brand)] ml-0.5">*</span>}
        </label>
      )}
      <div
        className={[
          "flex items-center gap-2 h-11 px-3.5 bg-white border rounded-xl transition-colors",
          "focus-within:ring-2 focus-within:ring-[var(--color-brand)] focus-within:border-[var(--color-brand)]",
          error
            ? "border-red-400 focus-within:ring-red-400"
            : "border-[var(--color-border)] hover:border-[var(--color-border-strong)]",
        ].join(" ")}
      >
        {prefix && (
          <span className="text-[var(--color-ink-faint)] text-sm shrink-0">{prefix}</span>
        )}
        <input
          id={inputId}
          className={[
            "flex-1 min-w-0 bg-transparent text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] outline-none",
            className,
          ].join(" ")}
          {...props}
        />
        {suffix && (
          <span className="text-[var(--color-ink-faint)] text-sm shrink-0">{suffix}</span>
        )}
      </div>
      {hint && !error && (
        <p className="text-xs text-[var(--color-ink-faint)]">{hint}</p>
      )}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Textarea({ label, error, hint, className = "", id, ...props }: TextareaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-[var(--color-ink)]">
          {label}
          {props.required && <span className="text-[var(--color-brand)] ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={inputId}
        className={[
          "w-full px-3.5 py-2.5 bg-white border rounded-xl text-sm text-[var(--color-ink)]",
          "placeholder:text-[var(--color-ink-faint)] outline-none resize-none transition-colors",
          "focus:ring-2 focus:ring-[var(--color-brand)] focus:border-[var(--color-brand)]",
          error
            ? "border-red-400"
            : "border-[var(--color-border)] hover:border-[var(--color-border-strong)]",
          className,
        ].join(" ")}
        {...props}
      />
      {hint && !error && <p className="text-xs text-[var(--color-ink-faint)]">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, error, hint, options, className = "", id, ...props }: SelectProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-[var(--color-ink)]">
          {label}
          {props.required && <span className="text-[var(--color-brand)] ml-0.5">*</span>}
        </label>
      )}
      <select
        id={inputId}
        className={[
          "w-full h-11 px-3.5 bg-white border rounded-xl text-sm text-[var(--color-ink)]",
          "outline-none appearance-none transition-colors cursor-pointer",
          "focus:ring-2 focus:ring-[var(--color-brand)] focus:border-[var(--color-brand)]",
          error
            ? "border-red-400"
            : "border-[var(--color-border)] hover:border-[var(--color-border-strong)]",
          className,
        ].join(" ")}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {hint && !error && <p className="text-xs text-[var(--color-ink-faint)]">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
