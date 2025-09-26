// import React, { useContext } from 'react';
// import { ActivityIndicator, View } from 'react-native';
// import { NavigationContainer } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { AuthContext } from '../context/AuthContext';
// import { ProtectedRoute } from '../components/ProtectedRoute';
// import LoginScreen from '../screens/LoginScreen';
// import ProfileScreen from '../screens/ProfileScreen';
// import HomeScreen from '../screens/HomeScreen';
// import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// export type RootStackParamList = {
//   Login: undefined;
//   Home: undefined;
//   Profile: undefined;
// };

// const Stack = createNativeStackNavigator<RootStackParamList>();

// export default function AppNavigator() {
//   const { userToken, isLoading } = useContext(AuthContext);

//   if (isLoading) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//         <ActivityIndicator size="large" />
//       </View>
//     );
//   }

//   return (
//     <NavigationContainer>
//       <Stack.Navigator>
//         {userToken ? (
//           <>
//             <Stack.Screen name="Home" options={{ headerShown: false }}>
//               {props => (
//                 <ProtectedRoute {...props}>
//                 {/* <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}> */}
//                   <HomeScreen /> ̰
//                  {/* </SafeAreaView>  */}
//                 </ProtectedRoute>
//               )}
//             </Stack.Screen>

//             <Stack.Screen name="Profile" options={{ headerShown: false }}>
//               {props => (
//                 <ProtectedRoute {...props}>
//                   <ProfileScreen />
//                 </ProtectedRoute>
//               )}
//             </Stack.Screen>
//           </>
//         ) : (
//           <Stack.Screen name="Login" options={{ headerShown: false }}>
//             {props => <LoginScreen />}
//           </Stack.Screen>
//         )}
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }

// AppNavigator.tsx
import React, { useContext } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthContext } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppDrawer from '../components/AppDrawer';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Profile: undefined;
  Drawer: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { userToken, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {/* <SafeAreaView style={{ flex: 1 }}> */}
        <Stack.Navigator>
          {userToken ? (
            <Stack.Screen name="Drawer" component={AppDrawer} options={{ headerShown: false }} />
          ) : (
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          )}
        </Stack.Navigator>
      {/* </SafeAreaView> */}
    </NavigationContainer>
  );
}
