import type { ReactNode } from "react";

import { isFailure, isLoading, isNotAsked, isSuccess, type RemoteData } from "@/lib/remote-data";

export type RenderRemoteDataProps<S, E = unknown> = {
    remoteData: RemoteData<S, E>;
    children: (data: S) => ReactNode;
    renderLoading?: () => ReactNode;
    renderFailure?: (error: E) => ReactNode;
    renderNotAsked?: () => ReactNode;
};

const DefaultLoading = () => (
    <div className="flex items-center justify-center p-4">
        <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
);

const DefaultFailure = ({ error }: { error: unknown }) => (
    <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
        {typeof error === "string" ? error : "Something went wrong"}
    </div>
);

export function RenderRemoteData<S, E = unknown>({
    remoteData,
    children,
    renderLoading = DefaultLoading,
    renderFailure = (error) => <DefaultFailure error={error} />,
    renderNotAsked = () => null,
}: RenderRemoteDataProps<S, E>): ReactNode {
    if (isNotAsked(remoteData)) {
        return renderNotAsked();
    }

    if (isLoading(remoteData)) {
        return renderLoading();
    }

    if (isFailure(remoteData)) {
        return renderFailure(remoteData.error);
    }

    if (isSuccess(remoteData)) {
        return children(remoteData.data);
    }

    return null;
}
