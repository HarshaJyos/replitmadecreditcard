import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Button, TextInput, SegmentedButtons } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialIcons';
import { authService } from '../services/authService';
import { apiService } from '../services/api';

interface ProfileSetupScreenProps {
  navigation: any;
}

const ProfileSetupScreen: React.FC<ProfileSetupScreenProps> = ({ navigation }) => {
  const [income, setIncome] = useState('');
  const [creditScore, setCreditScore] = useState('good');
  const [spendingCategory, setSpendingCategory] = useState('general');
  const [monthlySpending, setMonthlySpending] = useState('');
  const [loading, setLoading] = useState(false);

  const creditScoreOptions = [
    { value: 'excellent', label: 'Excellent (750+)' },
    { value: 'good', label: 'Good (670-749)' },
    { value: 'fair', label: 'Fair (580-669)' },
    { value: 'poor', label: 'Poor (<580)' },
  ];

  const spendingOptions = [
    { value: 'travel', label: 'Travel' },
    { value: 'dining', label: 'Dining' },
    { value: 'gas', label: 'Gas' },
    { value: 'groceries', label: 'Groceries' },
    { value: 'general', label: 'General' },
  ];

  const handleContinue = async () => {
    if (!income.trim() || !monthlySpending.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      Alert.alert('Error', 'Please log in first');
      navigation.navigate('Login');
      return;
    }

    setLoading(true);
    try {
      const profileData = {
        userId: currentUser.id,
        annualIncome: parseInt(income),
        creditScore,
        primarySpendingCategory: spendingCategory,
        monthlySpending: parseInt(monthlySpending),
      };
      
      const result = await apiService.createUserProfile(profileData);
      
      if (result.error) {
        Alert.alert('Error', result.error);
        return;
      }
      
      // Generate recommendations after creating profile
      const recommendationsResult = await apiService.generateRecommendations(currentUser.id);
      
      if (recommendationsResult.error) {
        Alert.alert('Warning', 'Profile saved but could not generate recommendations. You can try again from the recommendations screen.');
      }
      
      navigation.navigate('Recommendations');
    } catch (error) {
      console.error('Profile setup error:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Icon name="person" size={60} color="#4A90E2" />
          <Text variant="headlineMedium" style={styles.title}>
            Tell us about yourself
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            This helps us find the best credit cards for you
          </Text>
        </View>

        <View style={styles.form}>
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Annual Income
              </Text>
              <TextInput
                mode="outlined"
                placeholder="e.g., 75000"
                value={income}
                onChangeText={setIncome}
                keyboardType="numeric"
                left={<TextInput.Icon icon="currency-usd" />}
                style={styles.input}
              />
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Credit Score Range
              </Text>
              <View style={styles.segmentedContainer}>
                <SegmentedButtons
                  value={creditScore}
                  onValueChange={setCreditScore}
                  buttons={creditScoreOptions}
                />
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Primary Spending Category
              </Text>
              <View style={styles.segmentedContainer}>
                <SegmentedButtons
                  value={spendingCategory}
                  onValueChange={setSpendingCategory}
                  buttons={spendingOptions}
                />
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Monthly Credit Card Spending
              </Text>
              <TextInput
                mode="outlined"
                placeholder="e.g., 2500"
                value={monthlySpending}
                onChangeText={setMonthlySpending}
                keyboardType="numeric"
                left={<TextInput.Icon icon="currency-usd" />}
                style={styles.input}
              />
            </Card.Content>
          </Card>
        </View>

        <Button
          mode="contained"
          onPress={handleContinue}
          loading={loading}
          disabled={loading || !income || !monthlySpending}
          style={styles.continueButton}
          labelStyle={styles.buttonLabel}
        >
          Get My Recommendations
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    color: '#333',
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  form: {
    marginBottom: 30,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#fff',
  },
  segmentedContainer: {
    marginTop: 8,
  },
  continueButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 8,
    marginTop: 20,
  },
  buttonLabel: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default ProfileSetupScreen;