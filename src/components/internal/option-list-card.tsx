import {
  useState,
  type ComponentType,
  type FormEvent,
  type ReactNode,
} from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "cn";

export type DraftValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export interface OptionListCardInputProps {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
}

export interface OptionListCardProps<T> {
  title: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  inputId: string;
  inputLabel: string;
  emptyMessage: string;
  listAriaLabel: string;
  getItemKey: (item: T) => string | number;
  formatItem: (item: T) => string;
  getDeleteLabel: (item: T) => string;
  itemClassName?: string;
  items: ReadonlyArray<T>;
  validateDraft: (
    draft: string,
    items: ReadonlyArray<T>,
  ) => DraftValidationResult<T>;
  onAdd: (value: T) => void;
  onRemove: (value: T) => void;
  renderInput: (props: OptionListCardInputProps) => ReactNode;
}

export function OptionListCard<T>({
  title,
  description,
  icon: Icon,
  inputId,
  inputLabel,
  emptyMessage,
  listAriaLabel,
  getItemKey,
  formatItem,
  getDeleteLabel,
  itemClassName,
  items,
  validateDraft,
  onAdd,
  onRemove,
  renderInput,
}: OptionListCardProps<T>) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const errorId = `${inputId}-error`;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateDraft(draft, items);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    onAdd(result.value);
    setDraft("");
    setError(null);
  };

  return (
    <Card className="[--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-display text-xl font-bold tracking-[-0.04em]">
          <Icon size={18} className="text-primary" aria-hidden="true" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-2"
        >
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <label htmlFor={inputId} className="sr-only">
                {inputLabel}
              </label>
              {renderInput({
                id: inputId,
                value: draft,
                onValueChange: (value) => {
                  setDraft(value);
                  setError(null);
                },
                "aria-invalid": Boolean(error),
                "aria-describedby": error ? errorId : undefined,
              })}
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-10 shrink-0 px-4 font-semibold"
            >
              <Plus size={16} aria-hidden="true" />
              Tambah
            </Button>
          </div>
          {error && (
            <p id={errorId} role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </form>

        {items.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/20 px-4 py-6 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ) : (
          <ul
            aria-label={listAriaLabel}
            className="divide-y divide-border overflow-hidden rounded-lg border border-border"
          >
            {items.map((item) => (
              <li
                key={getItemKey(item)}
                className="flex items-center justify-between gap-3 py-2.5 pr-2 pl-4"
              >
                <span
                  className={cn(
                    "min-w-0 truncate text-sm font-semibold text-foreground",
                    itemClassName,
                  )}
                >
                  {formatItem(item)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onRemove(item)}
                  aria-label={getDeleteLabel(item)}
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
