import { useLayoutEffect, useRef } from "react";
import type { ChangeEvent } from "react";
import { Input } from "@/components/ui/input";

const formatDigits = (digits: string) =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const normalizeDigits = (value: string) =>
  value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");

const getCaretPosition = (formatted: string, digitCount: number) => {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let index = 0; index < formatted.length; index += 1) {
    const char = formatted[index];
    if (char >= "0" && char <= "9") {
      seen += 1;
      if (seen === digitCount) return index + 1;
    }
  }
  return formatted.length;
};

interface RupiahInputProps {
  id: string;
  name: string;
  /** Raw digits only, e.g. `"25000"`. */
  value: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/**
 * Text input that displays an amount with Indonesian thousands separators
 * (`25.000`) while keeping the raw digits in form state. Using a text input
 * also avoids the browser number-input spinner.
 */
export function RupiahInput({
  id,
  name,
  value,
  onValueChange,
  onBlur,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: RupiahInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaretDigits = useRef<number | null>(null);
  const displayValue = formatDigits(value);

  useLayoutEffect(() => {
    const caretDigits = pendingCaretDigits.current;
    if (caretDigits === null) return;
    pendingCaretDigits.current = null;

    const input = inputRef.current;
    if (!input) return;
    const position = getCaretPosition(input.value, caretDigits);
    input.setSelectionRange(position, position);
  }, [value]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const caretStart = input.selectionStart ?? input.value.length;
    const digitsBeforeCaret = input.value
      .slice(0, caretStart)
      .replace(/\D/g, "").length;
    const nextValue = normalizeDigits(input.value);
    const nextCaretDigits = Math.min(digitsBeforeCaret, nextValue.length);
    const nextDisplayValue = formatDigits(nextValue);

    // If the digits did not change (e.g. a letter or separator was typed),
    // reset the DOM value immediately and keep the caret in place.
    if (nextValue === value) {
      input.value = nextDisplayValue;
      const position = getCaretPosition(nextDisplayValue, nextCaretDigits);
      input.setSelectionRange(position, position);
      return;
    }

    pendingCaretDigits.current = nextCaretDigits;
    onValueChange(nextValue);
  };

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-semibold text-muted-foreground"
      >
        Rp
      </span>
      <Input
        ref={inputRef}
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="0"
        value={displayValue}
        onChange={handleChange}
        onBlur={onBlur}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        className="h-10 bg-background pl-9 font-semibold tabular-nums"
      />
    </div>
  );
}
