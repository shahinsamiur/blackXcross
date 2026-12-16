export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error !== "object" || error === null) return fallback;

  const { data, message } = error as {
    data?: { message?: unknown };
    message?: unknown;
  };

  if (typeof data?.message === "string" && data.message) return data.message;
  if (typeof message === "string" && message) return message;
  return fallback;
};