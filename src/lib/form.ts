/**
 * TanStack Form returns validation errors as `unknown` (string validators,
 * Standard Schema issues, or custom objects). These helpers pull the first
 * readable message out of that list and keep error visibility consistent.
 */
export const firstFormError = (
  errors: ReadonlyArray<unknown>,
): string | undefined => {
  for (const error of errors) {
    if (typeof error === "string" && error.length > 0) {
      return error;
    }
    if (
      error &&
      typeof error === "object" &&
      "message" in error &&
      typeof error.message === "string" &&
      error.message.length > 0
    ) {
      return error.message;
    }
  }
  return undefined;
};

/**
 * Only surface a field's error after the user leaves it or tries to submit,
 * so a form never shouts at someone who is still filling in their first field.
 */
export const shouldShowFieldError = (
  isBlurred: boolean,
  submissionAttempts: number,
) => isBlurred || submissionAttempts > 0;
