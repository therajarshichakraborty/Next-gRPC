import * as React from "react";

import type { ApiErrorJSON } from "@/lib/api-error";
import type { ApiResult } from "@/lib/api-resonse";

type Action<TArgs extends unknown[], TData> = (...args: TArgs) => Promise<ApiResult<TData>>;

export interface UseServerActionOptions<TData> {
  onSuccess?: (data: TData, message: string) => void;
  onError?: (error: ApiErrorJSON) => void;
  onSettled?: () => void;
}

/**
 * Calls a server action wrapped with `AsyncHandler.action` and tracks its
 * pending / data / error state.
 *
 * @example
 * const { execute, isPending, error } = useServerAction(createUserAction, {
 *   onSuccess: () => toast.success("User created"),
 *   onError: (e) => toast.error(e.message),
 * });
 */
export function useServerAction<TArgs extends unknown[], TData>(
  action: Action<TArgs, TData>,
  options: UseServerActionOptions<TData> = {}
) {
  const [isPending, setIsPending] = React.useState(false);
  const [data, setData] = React.useState<TData | null>(null);
  const [error, setError] = React.useState<ApiErrorJSON | null>(null);

  // Keep the latest action/callbacks without changing `execute`'s identity.
  const actionRef = React.useRef(action);
  const optionsRef = React.useRef(options);
  React.useEffect(() => {
    actionRef.current = action;
    optionsRef.current = options;
  });

  const execute = React.useCallback(async (...args: TArgs): Promise<ApiResult<TData>> => {
    setIsPending(true);
    setError(null);

    let result: ApiResult<TData>;
    try {
      result = await actionRef.current(...args);
    } catch (e) {
      // Network failure or an action that threw instead of returning a result.
      result = {
        success: false,
        statusCode: 500,
        code: "NETWORK_ERROR",
        message: e instanceof Error ? e.message : "Something went wrong",
      };
    }

    if (result.success) {
      setData(result.data);
      optionsRef.current.onSuccess?.(result.data, result.message);
    } else {
      setError(result);
      optionsRef.current.onError?.(result);
    }

    setIsPending(false);
    optionsRef.current.onSettled?.();
    return result;
  }, []);

  const reset = React.useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { execute, isPending, data, error, reset };
}
