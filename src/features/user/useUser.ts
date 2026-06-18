import { useCallback } from "react";
import { userApi } from "./userApi";
import { useApi } from "../../shared/hooks/useApi";
import type {
  CreateUserRequest,
  ReplaceUserRequest,
  UserResponse,
} from "./userTypes";

export function useUser() {
  const fetchUsers = useCallback(() => userApi.getAll(), []);
  const usersState = useApi<UserResponse[]>(fetchUsers);

  async function createUser(payload: CreateUserRequest) {
    const createdUser = await userApi.create(payload);

    usersState.setData((currentUsers) => {
      if (!currentUsers) {
        return [createdUser];
      }

      return [createdUser, ...currentUsers];
    });

    return createdUser;
  }

  async function replaceUser(
    employeeCode: string,
    payload: ReplaceUserRequest,
  ) {
    const updatedUser = await userApi.replace(employeeCode, payload);

    usersState.setData((currentUsers) => {
      if (!currentUsers) {
        return [updatedUser];
      }

      return currentUsers.map((user) =>
        user.employeeCode === employeeCode ? updatedUser : user,
      );
    });

    return updatedUser;
  }

  async function deleteUser(employeeCode: string) {
    await userApi.remove(employeeCode);

    usersState.setData((currentUsers) => {
      if (!currentUsers) {
        return [];
      }

      return currentUsers.filter((user) => user.employeeCode !== employeeCode);
    });
  }

  return {
    users: usersState.data || [],
    loading: usersState.loading,
    error: usersState.error,
    refetch: usersState.refetch,
    createUser,
    replaceUser,
    deleteUser,
  };
}
