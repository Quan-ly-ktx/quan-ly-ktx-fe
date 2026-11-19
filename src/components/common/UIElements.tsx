import React, { useState, type ReactNode } from "react";
import { Icon } from "./Icons";
import type { Priority } from "../../types/dorm";

export function Button({
  children,
  className = "",
  disabled = false,
  label,
  onClick,
  type = "button",
}: {
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  label?: string;
  onClick?: (event?: React.MouseEvent) => void;
  type?: "button" | "submit" | "reset";
}) {
  return (
    <button
      aria-label={label}
      className={`focus-ring cursor-pointer transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  );
}

export function Select({
  label,
  value,
  onChange,
  options,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  className?: string;
}) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{label}</span>
      <select
        className="focus-ring h-9 w-full cursor-pointer appearance-none rounded-sm border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-xs font-semibold text-slate-800 shadow-xs outline-none focus:border-brand-500"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <Icon
        name="chevron"
        className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 rotate-90 text-slate-400"
      />
    </label>
  );
}

export function TagInput({
  label,
  value,
  onChange,
  suggestions,
  placeholder = "Chọn hoặc gõ tiện nghi mới, nhấn Enter",
  single = false,
  hint = "Chọn từ danh sách hoặc gõ tên mới rồi nhấn Enter để thêm.",
  createLabel = "Tạo mới",
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  suggestions: string[];
  placeholder?: string;
  single?: boolean;
  hint?: string;
  createLabel?: string;
}) {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);

  const add = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (single) {
      onChange([trimmed]);
      setInput("");
      setOpen(false);
      return;
    }
    if (value.includes(trimmed)) return;
    onChange([...value, trimmed]);
    setInput("");
  };

  const remove = (target: string) => {
    onChange(value.filter((v) => v !== target));
  };

  const matches = suggestions.filter(
    (s) => !value.includes(s) && s.toLowerCase().includes(input.trim().toLowerCase())
  );

  return (
    <div className="relative">
      <span className="mb-1 block text-xs font-semibold text-slate-700">{label}</span>
      <div
        className="flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 rounded-sm border border-slate-200 bg-white px-2 py-1 text-xs transition-colors focus-within:border-brand-500"
        onClick={() => setOpen(true)}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-xs bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
          >
            {tag}
            <button
              type="button"
              className="text-slate-400 hover:text-slate-700"
              onClick={(e) => {
                e.stopPropagation();
                remove(tag);
              }}
            >
              <Icon name="close" className="size-3" />
            </button>
          </span>
        ))}
        {(!single || value.length === 0) && (
          <input
            className="flex-1 bg-transparent py-0.5 text-xs text-slate-900 outline-none placeholder:text-slate-400"
            placeholder={value.length === 0 ? placeholder : ""}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add(input);
              }
            }}
          />
        )}
      </div>
      {hint && <p className="mt-1 text-2xs text-slate-400">{hint}</p>}

      {open && (matches.length > 0 || input.trim()) && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-sm border border-slate-200 bg-white p-1 text-xs shadow-lg">
          {matches.map((m) => (
            <button
              key={m}
              type="button"
              className="w-full rounded-xs px-2.5 py-1.5 text-left hover:bg-brand-50 hover:text-brand-700"
              onClick={() => {
                add(m);
                setOpen(false);
              }}
            >
              {m}
            </button>
          ))}
          {input.trim() && !suggestions.includes(input.trim()) && (
            <button
              type="button"
              className="w-full rounded-xs border-t border-slate-100 px-2.5 py-1.5 text-left font-semibold text-brand-600 hover:bg-brand-50"
              onClick={() => {
                add(input);
                setOpen(false);
              }}
            >
              + {createLabel}: &quot;{input.trim()}&quot;
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function PriorityTag({ priority }: { priority: Priority }) {
  const configs: Record<Priority, { bg: string; dot: string; text: string }> = {
    "Khẩn cấp": { bg: "bg-red-50 border-red-200", dot: "bg-red-500", text: "text-red-700" },
    Cao: { bg: "bg-amber-50 border-amber-200", dot: "bg-amber-500", text: "text-amber-700" },
    "Trung bình": { bg: "bg-blue-50 border-blue-200", dot: "bg-brand-500", text: "text-brand-700" },
    Thấp: { bg: "bg-slate-50 border-slate-200", dot: "bg-slate-400", text: "text-slate-600" },
  };
  const cfg = configs[priority] || configs["Trung bình"];

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-xs border px-2 py-0.5 text-2xs font-semibold ${cfg.bg} ${cfg.text}`}>
      <span className={`size-1.5 rounded-full ${cfg.dot}`} />
      {priority}
    </span>
  );
}

export function PriorityPicker({
  value,
  onChange,
}: {
  value: Priority;
  onChange: (val: Priority) => void;
}) {
  const priorities: Priority[] = ["Khẩn cấp", "Cao", "Trung bình", "Thấp"];
  return (
    <div>
      <span className="mb-1 block text-xs font-semibold text-slate-700">Mức độ ưu tiên</span>
      <div className="grid grid-cols-4 gap-1.5">
        {priorities.map((p) => {
          const selected = value === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              className={`rounded-xs border py-1.5 text-2xs font-bold transition-all ${
                selected
                  ? p === "Khẩn cấp"
                    ? "border-red-500 bg-red-500 text-white"
                    : p === "Cao"
                    ? "border-amber-500 bg-amber-500 text-white"
                    : p === "Trung bình"
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-slate-600 bg-slate-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {p}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="mb-1.5 flex items-center gap-1.5 text-xs text-slate-500">
          <span>Quản trị</span>
          <Icon name="chevron" className="size-3 text-slate-400" />
          <span className="font-semibold text-slate-700">{eyebrow}</span>
        </div>
        <h1 className="font-heading text-xl font-bold tracking-tight text-slate-900 md:text-2xl">{title}</h1>
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </section>
  );
}

export function Badge({
  children,
  tone = "slate",
}: {
  children: ReactNode;
  tone?: "slate" | "brand" | "success" | "warning" | "danger";
}) {
  const tones = {
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    brand: "bg-brand-50 text-brand-700 border-brand-200",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    danger: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 text-2xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}
