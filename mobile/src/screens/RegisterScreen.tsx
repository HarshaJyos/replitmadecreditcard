import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, TextInput, Button, Card } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { firebaseAuthService } from '../services/firebaseAuthService';

interface RegisterScreenProps {
  navigation: any;
}

const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!username.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      const result = await firebaseAuthService.signUpWithEmail(username.trim(), password);
      
      if (result.success) {
        Alert.alert(
          'Success!', 
          'Account created successfully. Welcome to Smart Credit Cards!',
          [
            {
              text: 'Get Started',
              onPress: () => {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'ProfileSetup' }],
                });
              }
            }
          ]
        );
      } else {
        Alert.alert('Registration Failed', result.error || 'Could not create account');
      }
    } catch (error) {
      Alert.alert('Error', 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    try {
      const result = await firebaseAuthService.signInWithGoogle();
      
      if (result.success) {
        Alert.alert(
          'Success!', 
          'Account created successfully with Google. Welcome to Smart Credit Cards!',
          [
            {
              text: 'Get Started',
              onPress: () => {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'ProfileSetup' }],
                });
              }
            }
          ]
        );
      } else {
        Alert.alert('Google Sign-Up Failed', result.error || 'Could not create account with Google');
      }
    } catch (error) {
      Alert.alert('Error', 'Google sign-up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#4A90E2', '#7B68EE']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text variant="headlineLarge" style={styles.title}>
              Create Account
            </Text>
            <Text variant="bodyLarge" style={styles.subtitle}>
              Join Smart Credit Cards today
            </Text>
          </View>

          <Card style={styles.formCard}>
            <Card.Content style={styles.form}>
              <TextInput
                mode="outlined"
                label="Username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
                disabled={loading}
              />
              
              <TextInput
                mode="outlined"
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={styles.input}
                disabled={loading}
              />

              <TextInput
                mode="outlined"
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                style={styles.input}
                disabled={loading}
              />

              <Button
                mode="contained"
                onPress={handleRegister}
                loading={loading}
                disabled={loading}
                style={styles.registerButton}
                labelStyle={styles.buttonLabel}
              >
                Create Account
              </Button>

              <Button
                mode="contained"
                onPress={handleGoogleSignUp}
                loading={loading}
                disabled={loading}
                style={styles.googleButton}
                labelStyle={styles.buttonLabel}
                icon="google"
              >
                Sign up with Google
              </Button>

              <View style={styles.loginContainer}>
                <Text variant="bodyMedium" style={styles.loginText}>
                  Already have an account?
                </Text>
                <Button
                  mode="text"
                  onPress={handleBackToLogin}
                  disabled={loading}
                  style={styles.loginButton}
                  labelStyle={styles.loginButtonLabel}
                >
                  Sign In
                </Button>
              </View>
            </Card.Content>
          </Card>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: '#fff',
    marginTop: 8,
    textAlign: 'center',
    opacity: 0.9,
  },
  formCard: {
    elevation: 4,
  },
  form: {
    padding: 20,
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  registerButton: {
    backgroundColor: '#4A90E2',
    marginTop: 8,
    paddingVertical: 4,
  },
  googleButton: {
    backgroundColor: '#db4437',
    marginTop: 12,
    paddingVertical: 4,
  },
  buttonLabel: {
    color: '#fff',
    fontWeight: 'bold',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  loginText: {
    color: '#666',
  },
  loginButton: {
    marginLeft: 8,
  },
  loginButtonLabel: {
    color: '#4A90E2',
    fontWeight: 'bold',
  },
});

export default RegisterScreen;