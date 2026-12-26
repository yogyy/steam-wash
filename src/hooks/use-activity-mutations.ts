import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  deleteActivity,
  todayActivitiesQueryKey,
  updateActivity,
  type Activity,
  type ActivityUpdateInput,
} from "@/lib/fetch";

export interface UpdateActivityVariables {
  id: number;
  input: ActivityUpdateInput;
}

export function useUpdateActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: UpdateActivityVariables) =>
      updateActivity(id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData<Activity[]>(todayActivitiesQueryKey, (current) =>
        current?.map((row) => (row.id === updated.id ? updated : row)),
      );
      void queryClient.invalidateQueries({
        queryKey: todayActivitiesQueryKey,
      });
    },
  });
}

export function useDeleteActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteActivity(id),
    onSuccess: (_result, id) => {
      queryClient.setQueryData<Activity[]>(todayActivitiesQueryKey, (current) =>
        current?.filter((row) => row.id !== id),
      );
      void queryClient.invalidateQueries({
        queryKey: todayActivitiesQueryKey,
      });
    },
  });
}
