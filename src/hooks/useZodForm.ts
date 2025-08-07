// src/hooks/useZodForm.ts
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ZodSchema, ZodError } from "zod";

type Errors<T> = Partial<Record<keyof T, string>>;

/**
 * useZodForm hook
 *
 * @param options.schema  - Zod schema object for validation
 * @param options.initialData - initial form data object
 * @param options.callback - async function to call when form is valid
 *
 * Returns:
 *   formData      : current form data state
 *   setFormData   : function to manually update/reset form data
 *   errors        : field-specific error messages
 *   handleChange  : input change handler (clears corresponding error)
 *   handleSubmit  : form submit handler (runs Zod validation + callback)
 */
export function useZodForm<T extends Record<string, any>>(options: {
  schema: ZodSchema<T>;
  initialData: T;
  callback: (data: T) => Promise<void>;
}) {
  const { schema, initialData, callback } = options;

  const [formData, setFormData] = useState<T>(initialData);
  const [errors, setErrors] = useState<Errors<T>>({});

  // Handle input change: update formData and remove any existing error for that field
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const updated = { ...prev };
      delete updated[name as keyof T];
      return updated;
    });
  };

  // Handle form submit: run Zod validation, set errors or call callback
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      const validatedData = schema.parse(formData);
      await callback(validatedData);
    } catch (err) {
      if (err instanceof ZodError) {
        const fieldErrors: Errors<T> = {};
        err.errors.forEach((issue) => {
          const key = issue.path[0] as keyof T;
          fieldErrors[key] = issue.message;
        });
        setErrors(fieldErrors);
      } else {
        console.error(err);
      }
    }
  };

  return {
    formData,
    setFormData,
    errors,
    handleChange,
    handleSubmit,
  };
}
