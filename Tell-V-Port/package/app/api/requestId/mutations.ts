import { useMutation } from '@tanstack/react-query';
import { requestDummyIdsApi } from './queries';
import { RequestDummyIdsValues } from '../../types/requestId/types';
import { queryClient } from '../QueryClientProvider';

export function useRequestDummyIdsMutation() {
  return useMutation<any, Error, RequestDummyIdsValues>({
    mutationFn: (data: RequestDummyIdsValues) => requestDummyIdsApi(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ['dummyIdRequests'],
      });
    },
    onError: (error: Error) => {},
  });
}