import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getApiCacheKey, readClientCache, writeClientCache } from './clientCache';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${import.meta.env.VITE_API_URL}/api`,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('architect_token');
    if (token) headers.set('authorization', `Bearer ${token}`);
    headers.set('content-type', 'application/json');
    return headers;
  },
});

const cachedBaseQuery = async (args, api, extraOptions = {}) => {
  const request = typeof args === 'string' ? { url: args } : args;
  const method = request.method || 'GET';
  const cacheable = method.toUpperCase() === 'GET' && !extraOptions.skipClientCache;
  const cacheKey = cacheable ? getApiCacheKey(request) : null;

  if (cacheKey) {
    const cached = readClientCache(cacheKey);
    if (cached) return { data: cached, meta: { clientCache: 'HIT' } };
  }

  const result = await rawBaseQuery(args, api, extraOptions);

  if (cacheKey && result.data) {
    writeClientCache(cacheKey, result.data, extraOptions.clientCacheTtl);
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: cachedBaseQuery,
  tagTypes: ['Home', 'Match', 'Matches', 'Stats', 'Health'],
  keepUnusedDataFor: 10 * 60,
  refetchOnFocus: false,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getHealth: builder.query({
      query: () => '/health',
      extraOptions: { clientCacheTtl: 2 * 60 * 1000 },
      providesTags: ['Health'],
    }),
    getHomeData: builder.query({
      query: (params = {}) => ({ url: '/matches/home', params }),
      extraOptions: { clientCacheTtl: 5 * 60 * 1000 },
      providesTags: ['Home'],
    }),
    getMatches: builder.query({
      query: (params = {}) => ({ url: '/matches', params }),
      extraOptions: { clientCacheTtl: 3 * 60 * 1000 },
      providesTags: (result) => [
        'Matches',
        ...(result?.matches || []).map((match) => ({ type: 'Match', id: match._id })),
      ],
    }),
    getDailyTicket: builder.query({
      query: () => '/matches/daily-ticket',
      extraOptions: { clientCacheTtl: 5 * 60 * 1000 },
      providesTags: ['Home'],
    }),
    getMatchDetails: builder.query({
      query: (matchId) => `/matches/${matchId}`,
      extraOptions: { clientCacheTtl: 15 * 60 * 1000 },
      providesTags: (_result, _error, matchId) => [{ type: 'Match', id: matchId }],
    }),
    getGlobalStats: builder.query({
      query: () => '/stats/global',
      extraOptions: { clientCacheTtl: 5 * 60 * 1000 },
      providesTags: ['Stats'],
    }),
    getChartStats: builder.query({
      query: (period = 30) => ({ url: '/stats/chart', params: { period } }),
      extraOptions: { clientCacheTtl: 10 * 60 * 1000 },
      providesTags: ['Stats'],
    }),
  }),
});

export const {
  useGetHealthQuery,
  useGetHomeDataQuery,
  useGetMatchesQuery,
  useGetDailyTicketQuery,
  useGetMatchDetailsQuery,
  useGetGlobalStatsQuery,
  useGetChartStatsQuery,
} = apiSlice;
