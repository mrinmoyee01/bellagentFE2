// src/hooks/useZodForm.ts
import { useState } from "react";
import { ZodSchema, ZodError } from "zod";

type Errors<T> = Partial<Record<keyof T, string>>;

/**
 * useZodForm hook
 *
 * @param schema  - Zod schema object for validation
 * @param initialData - initial form data object
 * @param callback - async function to call when form is valid
 *
 */
export function useZodForm<T extends Record<string, any>>(
  schema: ZodSchema<T>,
  initialData: T,
  callback: (data: T) => Promise<void>
) {
  const [formData, setFormData] = useState<T>(initialData);
  const [errors, setErrors] = useState<Errors<T>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    return;
  };

  
  const handleSubmit = async (e: React.FormEvent) => {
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
