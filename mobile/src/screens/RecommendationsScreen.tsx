import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Button, ActivityIndicator, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialIcons';
import { authService } from '../services/authService';
import { apiService } from '../services/api';

interface RecommendationsScreenProps {
  navigation: any;
  route?: any;
}

interface CreditCard {
  id: string;
  name: string;
  issuer: string;
  annualFee: number;
  rewardRate: string;
  signupBonus: string;
  category: string;
  creditScoreRequired: string;
  benefits: string[];
  matchScore: number;
}

const RecommendationsScreen: React.FC<RecommendationsScreenProps> = ({ navigation, route }) => {
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCards, setSelectedCards] = useState<string[]>([]);

  const profile = route?.params?.profile;

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        Alert.alert('Error', 'Please log in to view recommendations', [
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]);
        setLoading(false);
        return;
      }

      // Try to get existing recommendations first
      let result = await apiService.getRecommendations(currentUser.id);
      
      // If no existing recommendations, generate new ones
      if (!result.data || result.data.length === 0) {
        result = await apiService.generateRecommendations(currentUser.id);
      }
      
      if (result.error) {
        // Fall back to demo cards if user doesn't have profile yet
        const demoResult = await apiService.getDemoCards();
        if (demoResult.data) {
          setCards(demoResult.data.slice(0, 3)); // Show top 3 demo cards
        } else {
          Alert.alert('Error', 'Failed to fetch recommendations. Please ensure you have set up your profile.');
        }
      } else if (result.data) {
        // Transform recommendation data to card format
        const recommendationCards = result.data.map((rec: any) => ({
          ...rec.creditCard,
          matchScore: rec.matchScore,
        }));
        setCards(recommendationCards);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      Alert.alert('Error', 'Failed to fetch recommendations');
      setLoading(false);
    }
  };

  const toggleCardSelection = (cardId: string) => {
    setSelectedCards(prev => 
      prev.includes(cardId) 
        ? prev.filter(id => id !== cardId)
        : [...prev, cardId]
    );
  };

  const getMatchColor = (score: number) => {
    if (score >= 90) return '#4CAF50';
    if (score >= 80) return '#FF9800';
    return '#FF5722';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text variant="titleMedium" style={styles.loadingText}>
          Finding your perfect credit cards...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.title}>
            Recommended Cards
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            Based on your profile, here are your best matches
          </Text>
        </View>

        <View style={styles.cardList}>
          {cards.map((card) => (
            <Card
              key={card.id}
              style={[
                styles.cardItem,
                selectedCards.includes(card.id) && styles.selectedCard
              ]}
              onPress={() => navigation.navigate('CardDetails', { card })}
            >
              <Card.Content>
                <View style={styles.cardHeader}>
                  <View style={styles.cardInfo}>
                    <Text variant="titleLarge" style={styles.cardName}>
                      {card.name}
                    </Text>
                    <Text variant="bodyMedium" style={styles.issuer}>
                      {card.issuer}
                    </Text>
                  </View>
                  <View style={styles.matchBadge}>
                    <Text 
                      variant="labelMedium" 
                      style={[styles.matchScore, { color: getMatchColor(card.matchScore) }]}
                    >
                      {card.matchScore}% Match
                    </Text>
                  </View>
                </View>

                <View style={styles.cardDetails}>
                  <View style={styles.detailRow}>
                    <Icon name="account-balance-wallet" size={16} color="#666" />
                    <Text variant="bodyMedium" style={styles.detailText}>
                      Annual Fee: ${card.annualFee}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="star" size={16} color="#666" />
                    <Text variant="bodyMedium" style={styles.detailText}>
                      {card.rewardRate}
                    </Text>
                  </View>
                  {card.signupBonus !== 'None' && (
                    <View style={styles.detailRow}>
                      <Icon name="card-giftcard" size={16} color="#666" />
                      <Text variant="bodyMedium" style={styles.detailText}>
                        Signup Bonus: {card.signupBonus}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.benefits}>
                  {card.benefits.slice(0, 2).map((benefit, index) => (
                    <Chip key={index} compact style={styles.benefitChip}>
                      {benefit}
                    </Chip>
                  ))}
                </View>

                <View style={styles.cardActions}>
                  <Button
                    mode="outlined"
                    onPress={() => toggleCardSelection(card.id)}
                    style={styles.compareButton}
                    compact
                  >
                    {selectedCards.includes(card.id) ? 'Remove' : 'Compare'}
                  </Button>
                  <Button
                    mode="contained"
                    onPress={() => navigation.navigate('CardDetails', { card })}
                    style={styles.detailsButton}
                    compact
                  >
                    View Details
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>

        {selectedCards.length >= 2 && (
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Comparison', { 
              cards: cards.filter(card => selectedCards.includes(card.id)) 
            })}
            style={styles.compareAllButton}
            labelStyle={styles.compareAllLabel}
          >
            Compare Selected Cards ({selectedCards.length})
          </Button>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  content: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    color: '#333',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  cardList: {
    marginBottom: 20,
  },
  cardItem: {
    marginBottom: 16,
    elevation: 3,
  },
  selectedCard: {
    borderColor: '#4A90E2',
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    color: '#333',
    fontWeight: 'bold',
  },
  issuer: {
    color: '#666',
    marginTop: 4,
  },
  matchBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  matchScore: {
    fontWeight: 'bold',
  },
  cardDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    color: '#666',
    marginLeft: 8,
  },
  benefits: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 4,
  },
  benefitChip: {
    backgroundColor: '#e3f2fd',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  compareButton: {
    flex: 1,
    marginRight: 8,
  },
  detailsButton: {
    flex: 1,
    marginLeft: 8,
    backgroundColor: '#4A90E2',
  },
  compareAllButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 8,
    marginTop: 20,
  },
  compareAllLabel: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default RecommendationsScreen;