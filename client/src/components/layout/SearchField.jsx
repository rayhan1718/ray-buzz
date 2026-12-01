/**
 * Search input used in the navbar and on the subscriptions page.
 */

import { Search, X } from 'lucide-react';

export default function SearchField({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search…',
  compact = false,
  inputRef,
  label = 'Search subscriptions',
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit?.(event);
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className={
          compact
            ? 'w-52 rounded-full border border-white/10 bg-white/[0.04] py-2 pl-9 pr-9 text-xs text-white placeholder:text-slate-500 transition focus:border-grape-400/50 focus:bg-white/[0.07] focus:outline-none'
            : 'input py-2.5 pl-10 pr-10 text-sm'
        }
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </form>
  );
}