import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import axiosInstance from '../api/axiosInstance';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

interface UserResponse {
    users: [User];
    total: number;
}

export const useFetchUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axiosInstance.get<{ users: User[] }>('/users');
        setUsers(response.data.users);
      } catch (error) {
        Alert.alert('Error', 'Failed to fetch users');
      } finally {
        setLoading(false);
      }
    };
    console.log("fetch users")
    fetchUsers();
  }, []);

  return { users, loading };
};
