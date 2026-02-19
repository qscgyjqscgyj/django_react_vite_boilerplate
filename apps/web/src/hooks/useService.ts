import type { DependencyList } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { failure, loading, notAsked, success, type RemoteData } from "@/lib/remote-data";

// openapi-fetch returns { data, error, response }
type FetchResult<T> = { data?: T; error?: { detail?: string; [key: string]: unknown }; response: Response };
type QueryFunction<T> = () => Promise<FetchResult<T>>;
type MutationFunction<T, P extends unknown[]> = (...args: P) => Promise<FetchResult<T>>;

type UseServiceOptions = {
    /** Dependencies that trigger auto-fetch when changed */
    deps?: DependencyList;
    /** Skip initial fetch (useful when deps might be invalid initially) */
    skip?: boolean;
};

type UseServiceReturn<T> = [
    RemoteData<T, string>,
    {
        refetch: () => Promise<void>;
        reset: () => void;
    },
];

/**
 * Hook for fetching data with auto-refetch on dependency changes
 *
 * @example
 * const [itemsRD, { refetch }] = useService(
 *   () => api.GET("/api/items/", { params: { query: { search } } }),
 *   { deps: [search] }
 * );
 */
export function useService<T>(service: QueryFunction<T>, options: UseServiceOptions = {}): UseServiceReturn<T> {
    const { deps = [], skip = false } = options;

    const [data, setData] = useState<RemoteData<T, string>>(skip ? notAsked : loading);
    const fetchIdRef = useRef(0);

    const refetch = useCallback(async () => {
        const fetchId = ++fetchIdRef.current;
        setData(loading);

        try {
            const result = await service();

            // Only update if this is still the latest request
            if (fetchId === fetchIdRef.current) {
                if (result.error) {
                    setData(failure(formatError(result.error)));
                } else if (result.data !== undefined) {
                    setData(success(result.data));
                } else {
                    setData(failure("No data received"));
                }
            }
        } catch (error) {
            if (fetchId === fetchIdRef.current) {
                setData(failure(formatError(error)));
            }
        }
    }, [service]);

    const reset = useCallback(() => {
        setData(notAsked);
    }, []);

    // Auto-fetch when deps change
    useEffect(() => {
        if (skip) return;
        refetch();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);

    return [data, { refetch, reset }];
}

type UseMutationReturn<T, P extends unknown[]> = [
    RemoteData<T, string>,
    {
        execute: (...args: P) => Promise<T | undefined>;
        reset: () => void;
    },
];

/**
 * Hook for mutations (form submissions, etc.) with manual execution
 *
 * @example
 * const [responseRD, { execute }] = useMutation(
 *   (body: LoginRequest) => api.POST("/api/auth/login/", { body })
 * );
 */
export function useMutation<T, P extends unknown[] = []>(mutationFn: MutationFunction<T, P>): UseMutationReturn<T, P> {
    const [data, setData] = useState<RemoteData<T, string>>(notAsked);

    const execute = useCallback(
        async (...args: P): Promise<T | undefined> => {
            setData(loading);

            try {
                const result = await mutationFn(...args);

                if (result.error) {
                    setData(failure(formatError(result.error)));
                    return undefined;
                }

                if (result.data !== undefined) {
                    setData(success(result.data));
                    return result.data;
                }

                setData(success(undefined as T));
                return undefined as T;
            } catch (error) {
                setData(failure(formatError(error)));
                return undefined;
            }
        },
        [mutationFn],
    );

    const reset = useCallback(() => {
        setData(notAsked);
    }, []);

    return [data, { execute, reset }];
}

function formatError(error: unknown): string {
    if (error && typeof error === "object") {
        const errObj = error as Record<string, unknown>;

        if (errObj.detail) {
            return String(errObj.detail);
        }

        // Return first field error
        for (const key in errObj) {
            const value = errObj[key];
            if (Array.isArray(value)) {
                return String(value[0]);
            }
            if (typeof value === "string" && key !== "name" && key !== "message") {
                return value;
            }
        }
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Something went wrong";
}
