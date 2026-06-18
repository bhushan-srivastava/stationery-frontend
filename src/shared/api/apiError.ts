import { ApiRequestError } from "./apiClient";

export type ApiError = {
  timestamp?: string;
  status?: number;
  message: string;
  path?: string;
  fieldErrors?: Record<string, string>;
};

export function getApiError(error: unknown): ApiError | null {
  if (error instanceof ApiRequestError) {
    return error.apiError;
  }

  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  return null;
}

export function getErrorMessage(error: unknown): string {
  const apiError = getApiError(error);

  return apiError?.message || "Something went wrong";
}

export function getFieldErrors(error: unknown): Record<string, string> {
  const apiError = getApiError(error);

  return apiError?.fieldErrors || {};
}
