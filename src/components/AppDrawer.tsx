// AppDrawer.tsx
import React, { useContext } from 'react';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';
import { ProtectedRoute } from '../components/ProtectedRoute';
import ProductsScreen from '../screens/ProductsScreen';
import WeatherScreen from '../screens/WeatherScreen';
import { AuthContext } from '../context/AuthContext';
import ExpenseTracker from '../screens/ExpenseTracker';
import News from '../screens/News';
import { Text, TouchableOpacity } from 'react-native';

const Drawer = createDrawerNavigator();

// Custom drawer with Logout option
function CustomDrawerContent(props: any) {
  const { logout } = useContext(AuthContext);

  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} />
      <DrawerItem
        label="Logout"
        onPress={() => logout()}
      />
    </DrawerContentScrollView>
  );
}

export default function AppDrawer() {

  return (
    <Drawer.Navigator
      initialRouteName="News"
      drawerContent={props => <CustomDrawerContent {...props} />}
      screenOptions={({ navigation }) => ({
        headerShown: true, // ✅ show header for drawer screens
        headerLeft: () => (
          <TouchableOpacity onPress={() => navigation.toggleDrawer()} style={{ marginLeft: 15 }}>
             <Text style={{ fontSize: 18 }}>☰</Text>
          </TouchableOpacity>
        ),
      })}
      >
      <Drawer.Screen name="Products" component={ProductsScreen} />
      <Drawer.Screen name="News">
        {props => (
          <ProtectedRoute {...props}>
            <News />
          </ProtectedRoute>
        )}
      </Drawer.Screen>
      <Drawer.Screen name="Weather">
        {props => (
          <ProtectedRoute {...props}>
            <WeatherScreen />
          </ProtectedRoute>
        )}
      </Drawer.Screen>
      <Drawer.Screen name="Expense Tracker">
        {props => (
          <ProtectedRoute {...props}>
            <ExpenseTracker />
          </ProtectedRoute>
        )}
      </Drawer.Screen>
    </Drawer.Navigator>
  );
}
