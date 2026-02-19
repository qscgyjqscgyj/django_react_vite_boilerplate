/**
 * RemoteData - A type-safe way to handle async data states
 *
 * States:
 * - NotAsked: Request hasn't been made yet
 * - Loading: Request is in progress
 * - Success: Request succeeded with data
 * - Failure: Request failed with error
 *
 * This pattern prevents invalid states (e.g., loading=true AND error at same time)
 * and forces explicit handling of all states.
 */

export const Status = {
    Success: "Success",
    Failure: "Failure",
    Loading: "Loading",
    NotAsked: "NotAsked",
} as const;

export type Status = (typeof Status)[keyof typeof Status];

// ============ Types ============

interface RemoteDataNotAsked {
    status: typeof Status.NotAsked;
}

interface RemoteDataLoading {
    status: typeof Status.Loading;
}

interface RemoteDataSuccess<S> {
    status: typeof Status.Success;
    data: S;
}

interface RemoteDataFailure<F> {
    status: typeof Status.Failure;
    error: F;
}

export type RemoteDataResult<S = unknown, F = unknown> = RemoteDataSuccess<S> | RemoteDataFailure<F>;
export type RemoteData<S = unknown, F = unknown> = RemoteDataNotAsked | RemoteDataLoading | RemoteDataResult<S, F>;

// ============ Constructors ============

export const notAsked: RemoteDataNotAsked = {
    status: Status.NotAsked,
};

export const loading: RemoteDataLoading = {
    status: Status.Loading,
};

export function success<S>(data: S): RemoteDataSuccess<S> {
    return {
        status: Status.Success,
        data,
    };
}

export function failure<F>(error: F): RemoteDataFailure<F> {
    return {
        status: Status.Failure,
        error,
    };
}

// ============ Type Guards ============

export function isNotAsked(remoteData: RemoteData): remoteData is RemoteDataNotAsked {
    return remoteData.status === Status.NotAsked;
}

export function isLoading(remoteData: RemoteData): remoteData is RemoteDataLoading {
    return remoteData.status === Status.Loading;
}

export function isSuccess<S>(remoteData: RemoteData<S>): remoteData is RemoteDataSuccess<S> {
    return remoteData.status === Status.Success;
}

export function isFailure<F>(remoteData: RemoteData<unknown, F>): remoteData is RemoteDataFailure<F> {
    return remoteData.status === Status.Failure;
}

// ============ Array Helpers ============

export function isSuccessAll<S>(responses: Array<RemoteData<S>>): responses is Array<RemoteDataSuccess<S>> {
    return responses.every(isSuccess);
}

export function isFailureAny<F>(responses: Array<RemoteData<unknown, F>>): boolean {
    return responses.some(isFailure);
}

export function isLoadingAny(responses: RemoteData[]): boolean {
    return responses.some(isLoading);
}

export function isNotAskedAny(responses: RemoteData[]): boolean {
    return responses.some(isNotAsked);
}

// ============ Utility Functions ============

/**
 * Map over successful data
 */
export function mapSuccess<S, T, F>(remoteData: RemoteData<S, F>, fn: (data: S) => T): RemoteData<T, F> {
    if (isSuccess(remoteData)) {
        return success(fn(remoteData.data));
    }
    return remoteData as RemoteData<T, F>;
}

/**
 * Get data or default value
 */
export function getOrElse<S, F>(remoteData: RemoteData<S, F>, defaultValue: S): S {
    if (isSuccess(remoteData)) {
        return remoteData.data;
    }
    return defaultValue;
}

/**
 * Fold/match over all states
 */
export function fold<S, F, R>(
    remoteData: RemoteData<S, F>,
    handlers: {
        notAsked: () => R;
        loading: () => R;
        success: (data: S) => R;
        failure: (error: F) => R;
    },
): R {
    switch (remoteData.status) {
        case Status.NotAsked:
            return handlers.notAsked();
        case Status.Loading:
            return handlers.loading();
        case Status.Success:
            return handlers.success(remoteData.data);
        case Status.Failure:
            return handlers.failure(remoteData.error);
    }
}
