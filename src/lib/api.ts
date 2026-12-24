import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";

import { getServerApiOrigin } from "@/lib/env";
import type { ApiError, ApiFieldError } from "@/types";

const DEFAULT_TIMEOUT_MS = 15_000;

const HTTP_STATUS_MESSAGES: Record<number, string> = {
  400: "The request could not be processed. Please review the entered details.",
  401: "Authentication is required to access this resource.",
  403: "You do not have permission to perform this action.",
  404: "The requested resource could not be found.",
  409: "This action conflicts with existing data. Please refresh and try again.",
  422: "Some submitted fields failed validation. Please review and try again.",
  429: "Too many requests were sent. Please wait a moment before trying again.",
  500: "An internal server error occurred. Please try again later.",
};

interface BackendErrorDetail {
  code?: string;
  message?: string;
}

interface BackendErrorPayload {
  message?: string;
  error?: string | BackendErrorDetail;
  code?: string;
  errors?: Record<string, string[]> | ApiFieldError[];
}

export class ApiClientError extends Error implements ApiError {
  readonly status: number;
  readonly code?: string;
  readonly errors?: Record<string, string[]> | ApiFieldError[];
  readonly isCanceled: boolean;
  readonly isNetworkError: boolean;

  constructor(error: ApiError) {
    super(error.message);
    this.name = "ApiClientError";
    this.status = error.status;
    this.code = error.code;
    this.errors = error.errors;
    this.isCanceled = Boolean(error.isCanceled);
    this.isNetworkError = Boolean(error.isNetworkError);
  }
}

export function isApiClientError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError;
}

function resolveBaseUrl(): string {
  if (typeof window !== "undefined") {
    return "/api";
  }

  return `${getServerApiOrigin()}/api`;
}

function normalizeAxiosError(error: AxiosError<BackendErrorPayload>): ApiClientError {
  if (axios.isCancel(error) || error.code === "ERR_CANCELED") {
    return new ApiClientError({
      status: 0,
      code: "ERR_CANCELED",
      message: "Request was cancelled.",
      isCanceled: true,
      isNetworkError: false,
    });
  }

  if (error.code === "ECONNABORTED") {
    return new ApiClientError({
      status: 408,
      code: "TIMEOUT",
      message: "The request timed out. Please try again.",
      isNetworkError: true,
    });
  }

  const status = error.response?.status ?? 0;
  const payload = error.response?.data;

  if (!error.response) {
    return new ApiClientError({
      status: 0,
      code: error.code || "NETWORK_ERROR",
      message:
        "Unable to connect to the CareSync service. Please check your network connection.",
      isNetworkError: true,
    });
  }

  const fallbackMessage =
    HTTP_STATUS_MESSAGES[status] ||
    (status >= 500
      ? HTTP_STATUS_MESSAGES[500]
      : "An unexpected error occurred. Please try again.");

  const nestedErrorMessage =
    typeof payload?.error === "string"
      ? payload.error.trim()
      : typeof payload?.error === "object" &&
          payload.error !== null &&
          typeof payload.error.message === "string"
        ? payload.error.message.trim()
        : "";

  const nestedErrorCode =
    typeof payload?.error === "object" &&
    payload.error !== null &&
    typeof payload.error.code === "string"
      ? payload.error.code
      : undefined;

  const extractedMessage =
    (typeof payload?.message === "string" && payload.message.trim()) ||
    nestedErrorMessage ||
    fallbackMessage;

  return new ApiClientError({
    status,
    code: payload?.code || nestedErrorCode || error.code,
    message: extractedMessage,
    errors: payload?.errors,
    isCanceled: false,
    isNetworkError: false,
  });
}

function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: resolveBaseUrl(),
    timeout: DEFAULT_TIMEOUT_MS,
    withCredentials: true,
    headers: {
      Accept: "application/json",
    },
  });

  client.interceptors.request.use((config) => {
    if (
      typeof FormData !== "undefined" &&
      config.data instanceof FormData &&
      config.headers
    ) {
      delete config.headers["Content-Type"];
    } else if (config.data !== undefined && config.headers && !config.headers["Content-Type"]) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (axios.isAxiosError<BackendErrorPayload>(error)) {
        return Promise.reject(normalizeAxiosError(error));
      }

      if (error instanceof ApiClientError) {
        return Promise.reject(error);
      }

      return Promise.reject(
        new ApiClientError({
          status: 0,
          message:
            error instanceof Error
              ? error.message
              : "An unexpected client error occurred.",
        })
      );
    }
  );

  return client;
}

export const apiClient = createApiClient();

export interface DownloadPdfResult {
  blob: Blob;
  filename: string;
}

function extractFilenameFromHeader(
  contentDisposition: string | undefined,
  fallbackFilename: string
): string {
  if (!contentDisposition) {
    return fallbackFilename;
  }

  const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(contentDisposition);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return utf8Match[1].trim();
    }
  }

  const basicMatch = /filename="?([^";]+)"?/i.exec(contentDisposition);
  if (basicMatch?.[1]) {
    return basicMatch[1].trim();
  }

  return fallbackFilename;
}

export const api = {
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await apiClient.get<T>(url, config);
    return response.data;
  },

  async post<T, TPayload = unknown>(
    url: string,
    data?: TPayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await apiClient.post<T>(
      url,
      data,
      config
    );
    return response.data;
  },

  async put<T, TPayload = unknown>(
    url: string,
    data?: TPayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await apiClient.put<T>(
      url,
      data,
      config
    );
    return response.data;
  },

  async patch<T, TPayload = unknown>(
    url: string,
    data?: TPayload,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await apiClient.patch<T>(
      url,
      data,
      config
    );
    return response.data;
  },

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await apiClient.delete<T>(url, config);
    return response.data;
  },

  async postForm<T>(
    url: string,
    formData: FormData,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await apiClient.post<T>(
      url,
      formData,
      config
    );
    return response.data;
  },

  async patchForm<T>(
    url: string,
    formData: FormData,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response: AxiosResponse<T> = await apiClient.patch<T>(
      url,
      formData,
      config
    );
    return response.data;
  },

  async downloadPdf(
    url: string,
    fallbackFilename = "caresync-invoice.pdf",
    config?: AxiosRequestConfig
  ): Promise<DownloadPdfResult> {
    const response = await apiClient.get<Blob>(url, {
      ...config,
      responseType: "blob",
      headers: {
        ...config?.headers,
        Accept: "application/pdf",
      },
    });

    const disposition = response.headers["content-disposition"] as
      | string
      | undefined;

    return {
      blob: response.data,
      filename: extractFilenameFromHeader(disposition, fallbackFilename),
    };
  },
};
