// import React, { ReactNode, useContext, useEffect } from 'react';
// import { View, ActivityIndicator } from 'react-native';
// import { AuthContext } from '../context/AuthContext';
// import { NativeStackScreenProps } from '@react-navigation/native-stack';
// import { RootStackParamList } from '../navigation/AppNavigator';
// import { Text } from 'react-native-gesture-handler';
// import { SafeAreaView } from 'react-native-safe-area-context';

// interface ProtectedRouteProps extends NativeStackScreenProps<RootStackParamList, any> {
//   children: ReactNode;
// }

// export const ProtectedRoute = ({ children, navigation }: ProtectedRouteProps) => {
//   const { userToken, isLoading } = useContext(AuthContext);

//   useEffect(() => {
//     if (!isLoading && !userToken) {
//       navigation.replace('Login');
//     }
//   }, [isLoading, userToken, navigation]);

//   if (isLoading || !userToken) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//         <ActivityIndicator size="large" />
//       </View>
//     );
//   }
//   console.log('ProtectedRoute children:', children);

//   return (<SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
//     <View style={{ flex: 1 }}>
//       {children}
//     </View>
//   </SafeAreaView>);
// };

// ProtectedRoute.tsx
import React, { useContext, useEffect, ReactNode } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

interface ProtectedRouteProps extends NativeStackScreenProps<RootStackParamList, any> {
  children: ReactNode;
}

export const ProtectedRoute = ({ children, navigation }: ProtectedRouteProps) => {
  const { userToken, isLoading } = useContext(AuthContext);

  useEffect(() => {
    if (!isLoading && !userToken) {
      navigation.replace('Login');
    }
  }, [isLoading, userToken, navigation]);

  if (isLoading || !userToken) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Wrap children in a View to prevent raw string errors
  return <View style={{ flex: 1 }}>{children}</View>;
};
