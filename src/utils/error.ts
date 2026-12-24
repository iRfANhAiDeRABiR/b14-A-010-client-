import axios from "axios";

import type { ApiError } from "@/types";

const DEFAULT_ERROR_MESSAGE =
  "Something went wrong while communicating with CareSync. Please try again.";

function isApiErrorShape(value: unknown): value is ApiError {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof (value as { message?: unknown }).message === "string"
  );
}

export function getApiErrorMessage(
  error: unknown,
  fallback: string = DEFAULT_ERROR_MESSAGE
): string {
  if (!error) {
    return fallback;
  }

  if (typeof error === "string" && error.trim().length > 0) {
    return error.trim();
  }

  if (axios.isAxiosError(error)) {
    if (error.code === "ERR_CANCELED") {
      return "The request was cancelled.";
    }

    const responseData = error.response?.data as
      | { message?: string; error?: string }
      | undefined;

    if (responseData?.message && responseData.message.trim().length > 0) {
      return responseData.message.trim();
    }

    if (responseData?.error && responseData.error.trim().length > 0) {
      return responseData.error.trim();
    }

    if (!error.response) {
      return "Unable to reach the server. Please check your connection and try again.";
    }
  }

  if (isApiErrorShape(error) && error.message.trim().length > 0) {
    return error.message.trim();
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message.trim();
  }

  return fallback;
}
