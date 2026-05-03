import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { clearCredentials } from '@/features/auth/authSlice';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  credentials: 'include',
  responseHandler: async (response) => {
    const json = await response.json();
    if (!response.ok) return json;
    return json.data ?? json;
  },
});

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    const refreshResult = await rawBaseQuery(
      { url: '/auth/refresh', method: 'POST' },
      api,
      extraOptions,
    );

    if (refreshResult.error == null) {
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      // Fire logout to clear the httpOnly cookie — don't await, redirect immediately.
      // The middleware no longer redirects cookie-bearing users from /login, so this
      // redirect is safe even if the cookie hasn't been cleared yet.
      void rawBaseQuery({ url: '/auth/logout', method: 'POST' }, api, extraOptions);
      api.dispatch(clearCredentials());
      if (typeof window !== 'undefined') window.location.href = '/login';
    }
  }

  return result;
};
