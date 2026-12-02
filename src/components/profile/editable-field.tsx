"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { updateProfileField } from "@/app/[username]/actions";

type EditableFieldProps = {
  field: "display_name" | "bio";
  value: string;
  maxLength: number;
  placeholder: string;
  multiline?: boolean;
  className?: string;
};

export function EditableField({
  field,
  value,
  maxLength,
  placeholder,
  multiline = false,
  className,
}: EditableFieldProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const savingRef = useRef(false);
  const cancelRef = useRef(false);

  const textStyle = cn(
    "m-0 w-full bg-transparent p-0 text-inherit outline-none",
    "rounded-sm transition-colors",
    "focus-visible:bg-muted/40",
    className,
  );

  function save() {
    if (savingRef.current || cancelRef.current) return;

    if (draft === value) {
      setEditing(false);
      return;
    }

    savingRef.current = true;
    const formData = new FormData();
    formData.set("field", field);
    formData.set("value", draft);

    startTransition(async () => {
      try {
        const result = await updateProfileField(formData);
        if (result.ok) {
          setError(null);
          setEditing(false);
          router.refresh();
        } else {
          setError(result.error);
        }
      } finally {
        savingRef.current = false;
      }
    });
  }

  function cancel() {
    cancelRef.current = true;
    setError(null);
    setDraft(value);
    setEditing(false);
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => {
          cancelRef.current = false;
          setDraft(value);
          setEditing(true);
        }}
        className={cn(
          textStyle,
          "cursor-text text-left hover:bg-muted/50",
          !value && "text-muted-foreground",
        )}
      >
        {value || placeholder}
      </button>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="w-full"
    >
      {multiline ? (
        <textarea
          name="value"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          maxLength={maxLength}
          placeholder={placeholder}
          rows={3}
          autoFocus
          className={cn(textStyle, "field-sizing-content resize-none")}
          onKeyDown={(event) => {
            if (event.key === "Escape") cancel();
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
      ) : (
        <input
          type="text"
          name="value"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          maxLength={maxLength}
          placeholder={placeholder}
          autoFocus
          className={textStyle}
          onKeyDown={(event) => {
            if (event.key === "Escape") cancel();
          }}
        />
      )}

      {pending ? (
        <span
          className="mt-1 block text-xs
  text-muted-foreground"
        >
          Menyimpan...
        </span>
      ) : error ? (
        <span
          className="mt-1 block text-xs
  text-destructive"
        >
          {error}
        </span>
      ) : null}
    </form>
  );
}
