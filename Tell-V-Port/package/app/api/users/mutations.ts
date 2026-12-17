import { useMutation } from '@tanstack/react-query';
import { updateUserProfileApi } from './queries';
import { UserData } from '../../types/users/types';
import useUserStore from '../../store/useStore';

export function useUpdateUserProfileMutation() {

  const setUser = useUserStore((state) => state.setUser);

  return useMutation<any, Error, { userId: string; updatedUserData: UserData }>({
    mutationFn: (data) => updateUserProfileApi(data.userId, data.updatedUserData),
    onSuccess: (data) => {
      setUser(data.data);
    },
    onError: (error: Error) => {},
  });
}