import React, { useContext } from 'react';
import { View, Button, StyleSheet, Text, FlatList, ActivityIndicator } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { useFetchUsers, User } from '../hooks/useFetchUsers';

export default function HomeScreen() {
  const { logout } = useContext(AuthContext);
  const { users, loading } = useFetchUsers();

  const renderUser = ({ item }: { item: User }) => (
    <View style={styles.userItem}>
      <Text>{item.firstName} {item.lastName}</Text>
      <Text>{item.email}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Home Screen!</Text>
      <Button title="Logout" onPress={logout} />

      <Text style={styles.subtitle}>Protected Users List:</Text>
      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={users}
          keyExtractor={item => item.id.toString()}
          renderItem={renderUser}
          contentContainerStyle={{ paddingVertical: 10 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  subtitle: { fontSize: 18, fontWeight: '600', marginVertical: 15 },
  userItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#ccc' },
});
