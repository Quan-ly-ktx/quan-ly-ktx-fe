import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      throwOnError: (error) => {
        if (error instanceof Error && "response" in error) {
          const axiosError = error as { response?: { status?: number } };
          return axiosError.response?.status !== 401;
        }
        return true;
      },
    },
    mutations: {
      retry: 0,
    },
  },
});