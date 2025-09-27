import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import screens
import WelcomeScreen from './src/screens/WelcomeScreen';
import ProfileSetupScreen from './src/screens/ProfileSetupScreen';
import RecommendationsScreen from './src/screens/RecommendationsScreen';
import CardDetailsScreen from './src/screens/CardDetailsScreen';
import ComparisonScreen from './src/screens/ComparisonScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <NavigationContainer>
          <Stack.Navigator 
            initialRouteName="Welcome"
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
              name="Welcome" 
              component={WelcomeScreen}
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
          <StatusBar style="auto" />
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}