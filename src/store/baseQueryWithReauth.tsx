import {fetchBaseQuery, type FetchArgs,
    type BaseQueryFn, type FetchBaseQueryError
} from "@reduxjs/toolkit/query/react";
import {Mutex} from "async-mutex";
import { sessionExpired } from "./authEvents";
import { MESSAGES, ROUTES } from "../utils/constants";
import { sessionGuard } from "./sessionGuard";

const mutex = new Mutex();

const rawBaseQuery = fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    credentials: "include",
    fetchFn: (input, init) => {
        return fetch(input, { ...init, signal: AbortSignal.timeout(15000) });
    }
});

const getUrl = (args: string | FetchArgs) => (typeof args === "string" ? args : args.url);

export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
    await mutex.waitForUnlock();
    const url = getUrl(args).replace(/^\/+/, "");
    const isLoginRoute = url === "auth/login";
    const isReauthRoute = isLoginRoute || url === "auth/refresh";

    if (sessionGuard.isSessionLocked() && !isLoginRoute) {
        return { error: { status: 401, data: MESSAGES.ERROR_SESSION_EXPIRED } };
    }

    let result = await rawBaseQuery(args, api, extraOptions);

    if (isLoginRoute && !result.error) {
        sessionGuard.unlockSession();
    }

    if(result.error?.status === 401 && !isReauthRoute) {
        if(!mutex.isLocked()) {
            const release = await mutex.acquire();
            try {
                const refreshResult = await rawBaseQuery(
                    {url: "auth/refresh", method: "GET"},
                    api, extraOptions);
                if(!refreshResult.error) {
                    sessionGuard.unlockSession();
                    result = await rawBaseQuery(args, api, extraOptions);
                }else {
                    if (!sessionGuard.isSessionLocked()) {
                        sessionGuard.lockSession();
                        api.dispatch(sessionExpired());
                        if (window.location.pathname.replace(/\/+$/, "") !== ROUTES.LOGIN) {
                            window.location.replace(ROUTES.LOGIN);
                        }
                    }
                }
            }finally {
                release();
            }
        }else {
            await mutex.waitForUnlock();
            if (!sessionGuard.isSessionLocked()) {
                result = await rawBaseQuery(args, api, extraOptions);
            }
        }
    }
    return result;
};