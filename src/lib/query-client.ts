import {
  isServer,
  MutationCache,
  QueryCache,
  QueryClient,
} from "@tanstack/react-query";

import { isApiClientError } from "@/lib/api";

export interface QueryClientSettings {
  staleTime?: number;
  gcTime?: number;
  maxRetries?: number;
  onMutationError?: (error: unknown) => void;
}

const DEFAULT_STALE_TIME_MS = 60 * 1000;
const DEFAULT_GC_TIME_MS = 5 * 60 * 1000;
const DEFAULT_MAX_RETRIES = 1;

const NON_RETRYABLE_STATUS_CODES = new Set([400, 401, 403, 404, 409, 422]);

function shouldRetryRequest(
  failureCount: number,
  error: unknown,
  maxRetries: number
): boolean {
  if (failureCount >= maxRetries) {
    return false;
  }

  if (isApiClientError(error)) {
    if (error.isCanceled) {
      return false;
    }

    if (NON_RETRYABLE_STATUS_CODES.has(error.status)) {
      return false;
    }
  }

  return true;
}

export function createQueryClient(
  settings: QueryClientSettings = {}
): QueryClient {
  const {
    staleTime = DEFAULT_STALE_TIME_MS,
    gcTime = DEFAULT_GC_TIME_MS,
    maxRetries = DEFAULT_MAX_RETRIES,
    onMutationError,
  } = settings;

  return new QueryClient({
    queryCache: new QueryCache(),
    mutationCache: new MutationCache({
      onError: (error) => {
        onMutationError?.(error);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime,
        gcTime,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        retry: (failureCount, error) =>
          shouldRetryRequest(failureCount, error, maxRetries),
      },
      mutations: {
        retry: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient(settings?: QueryClientSettings): QueryClient {
  if (isServer) {
    return createQueryClient(settings);
  }

  if (!browserQueryClient) {
    browserQueryClient = createQueryClient(settings);
  }

  return browserQueryClient;
}

export async function clearPrivateQueryCache(
  queryClient: QueryClient
): Promise<void> {
  await queryClient.cancelQueries();
  queryClient.clear();
}
