import React, { useState, useContext } from 'react';
import { View, TextInput, Button, StyleSheet, Text, Alert } from 'react-native';
import axiosInstance from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import EncryptedStorage from 'react-native-encrypted-storage';

interface LoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

export default function LoginScreen() {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState<string>('emilys');
  const [password, setPassword] = useState<string>('emilyspass');

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    try {
      const response = await axiosInstance.post<LoginResponse>(
        '/auth/login',
        {
          username:email,
          password,
        //   expiresInMins: 30,
        },
        { withCredentials: true } // ✅ needed for cookies
      );

      const { accessToken } = response.data;

      // Save token securely
      await EncryptedStorage.setItem('user_token', accessToken);

      // Call context login
      await login(accessToken);

      Alert.alert('Login Successful', `Welcome, ${response.data.firstName}!`);
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Login Failed', 'Invalid credentials or server error');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Secure Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  input: { borderWidth: 1, marginBottom: 15, padding: 10, borderRadius: 5 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
});
