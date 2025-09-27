import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { firebaseAuthService } from './src/services/firebaseAuthService';

// Import screens
import LoadingScreen from './src/screens/LoadingScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ProfileSetupScreen from './src/screens/ProfileSetupScreen';
import RecommendationsScreen from './src/screens/RecommendationsScreen';
import CardDetailsScreen from './src/screens/CardDetailsScreen';
import ComparisonScreen from './src/screens/ComparisonScreen';

const Stack = createStackNavigator();

export default function App() {
  useEffect(() => {
    firebaseAuthService.initialize();
  }, []);

  return (
    <SafeAreaProvider>
      <PaperProvider>
        <NavigationContainer>
          <Stack.Navigator 
            initialRouteName="Loading"
            screenOptions={{
              headerStyle: {
                backgroundColor: '#4A90E2',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            <Stack.Screen 
              name="Loading" 
              component={LoadingScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Welcome" 
              component={WelcomeScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Login" 
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Register" 
              component={RegisterScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="ProfileSetup" 
              component={ProfileSetupScreen}
              options={{ title: 'Profile Setup' }}
            />
            <Stack.Screen 
              name="Recommendations" 
              component={RecommendationsScreen}
              options={{ title: 'Recommended Cards' }}
            />
            <Stack.Screen 
              name="CardDetails" 
              component={CardDetailsScreen}
              options={{ title: 'Card Details' }}
            />
            <Stack.Screen 
              name="Comparison" 
              component={ComparisonScreen}
              options={{ title: 'Compare Cards' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}