import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialIcons';

interface WelcomeScreenProps {
  navigation: any;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#4A90E2', '#7B68EE']}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Icon name="credit-card" size={80} color="#fff" />
            <Text variant="headlineLarge" style={styles.title}>
              Smart Credit Cards
            </Text>
            <Text variant="titleMedium" style={styles.subtitle}>
              Find the perfect credit card for your lifestyle
            </Text>
          </View>

          <View style={styles.features}>
            <Card style={styles.featureCard}>
              <Card.Content style={styles.featureContent}>
                <Icon name="search" size={40} color="#4A90E2" />
                <Text variant="titleMedium" style={styles.featureTitle}>
                  Smart Recommendations
                </Text>
                <Text variant="bodyMedium" style={styles.featureText}>
                  Get personalized credit card recommendations based on your spending habits and credit profile
                </Text>
              </Card.Content>
            </Card>

            <Card style={styles.featureCard}>
              <Card.Content style={styles.featureContent}>
                <Icon name="compare-arrows" size={40} color="#4A90E2" />
                <Text variant="titleMedium" style={styles.featureTitle}>
                  Compare Benefits
                </Text>
                <Text variant="bodyMedium" style={styles.featureText}>
                  Side-by-side comparison of rewards, fees, and benefits to make the best choice
                </Text>
              </Card.Content>
            </Card>

            <Card style={styles.featureCard}>
              <Card.Content style={styles.featureContent}>
                <Icon name="security" size={40} color="#4A90E2" />
                <Text variant="titleMedium" style={styles.featureTitle}>
                  Secure & Private
                </Text>
                <Text variant="bodyMedium" style={styles.featureText}>
                  Your financial information is protected with bank-level security
                </Text>
              </Card.Content>
            </Card>
          </View>

          <View style={styles.buttonContainer}>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('ProfileSetup')}
              style={styles.getStartedButton}
              labelStyle={styles.buttonLabel}
            >
              Get Started
            </Button>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('Recommendations')}
              style={styles.skipButton}
              labelStyle={styles.skipButtonLabel}
            >
              Skip to Recommendations
            </Button>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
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
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    color: '#fff',
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
  },
  subtitle: {
    color: '#fff',
    marginTop: 10,
    textAlign: 'center',
    opacity: 0.9,
  },
  features: {
    marginBottom: 40,
  },
  featureCard: {
    marginBottom: 16,
    elevation: 4,
  },
  featureContent: {
    alignItems: 'center',
    padding: 20,
  },
  featureTitle: {
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
    color: '#333',
    fontWeight: 'bold',
  },
  featureText: {
    textAlign: 'center',
    color: '#666',
    lineHeight: 20,
  },
  buttonContainer: {
    marginTop: 20,
    gap: 12,
  },
  getStartedButton: {
    backgroundColor: '#fff',
    paddingVertical: 8,
  },
  buttonLabel: {
    color: '#4A90E2',
    fontWeight: 'bold',
    fontSize: 16,
  },
  skipButton: {
    borderColor: '#fff',
    paddingVertical: 8,
  },
  skipButtonLabel: {
    color: '#fff',
    fontSize: 14,
  },
});

export default WelcomeScreen;