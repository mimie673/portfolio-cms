"use client";

import { useState } from "react";

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
  label: string;
  placeholder?: string;
  max?: number;
};

export default function ChipInput({
  value,
  onChange,
  label,
  placeholder,
  max = 12,
}: Props) {
  const [text, setText] = useState("");

  function add(raw: string) {
    const item = raw.trim();
    setText("");
    if (!item || value.includes(item) || value.length >= max) return;
    onChange([...value, item]);
  }

  return (
    <div className="flex flex-wrap gap-2 rounded-xl border-[1.5px] border-line bg-paper p-2 focus-within:border-jac">
      {value.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1.5 rounded-full bg-[#EFE8F8] py-1 pl-3 pr-1.5 text-[13px] font-medium"
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            className="px-1 text-soft hover:text-[#9A3B2D]"
            onClick={() => onChange(value.filter((t) => t !== tag))}
          >
            ×
          </button>
        </span>
      ))}

      <input
        aria-label={label}
        placeholder={value.length < max ? placeholder : ""}
        disabled={value.length >= max}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault(); // Enter must not submit the whole form
            add(text);
          } else if (e.key === "Backspace" && text === "" && value.length > 0) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => add(text)} // typed but not confirmed? keep it
        className="min-w-28 flex-1 bg-transparent px-1 py-1 text-ink outline-none"
      />
    </div>
  );
}