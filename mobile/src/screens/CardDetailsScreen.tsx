import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Button, Divider, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialIcons';

interface CardDetailsScreenProps {
  navigation: any;
  route: any;
}

const CardDetailsScreen: React.FC<CardDetailsScreenProps> = ({ navigation, route }) => {
  const { card } = route.params;

  const featuresList = [
    { icon: 'credit-card', label: 'No Foreign Transaction Fees' },
    { icon: 'security', label: 'Fraud Protection' },
    { icon: 'flight', label: 'Travel Insurance' },
    { icon: 'local-dining', label: 'Dining Rewards' },
    { icon: 'phone', label: '24/7 Customer Service' },
  ];

  const rewardDetails = [
    { category: 'Travel', rate: '3x points', color: '#4CAF50' },
    { category: 'Dining', rate: '3x points', color: '#FF9800' },
    { category: 'Gas Stations', rate: '2x points', color: '#2196F3' },
    { category: 'Everything Else', rate: '1x point', color: '#9E9E9E' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.mainCard}>
          <Card.Content>
            <View style={styles.header}>
              <Text variant="headlineMedium" style={styles.cardName}>
                {card.name}
              </Text>
              <Text variant="titleMedium" style={styles.issuer}>
                by {card.issuer}
              </Text>
              <View style={styles.matchBadge}>
                <Text variant="labelLarge" style={styles.matchText}>
                  {card.matchScore}% Match for You
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Key Details
            </Text>
            <View style={styles.detailsList}>
              <View style={styles.detailRow}>
                <Icon name="account-balance-wallet" size={24} color="#4A90E2" />
                <View style={styles.detailContent}>
                  <Text variant="bodyLarge" style={styles.detailLabel}>Annual Fee</Text>
                  <Text variant="titleMedium" style={styles.detailValue}>
                    ${card.annualFee}
                  </Text>
                </View>
              </View>
              <Divider style={styles.divider} />
              
              <View style={styles.detailRow}>
                <Icon name="star" size={24} color="#4A90E2" />
                <View style={styles.detailContent}>
                  <Text variant="bodyLarge" style={styles.detailLabel}>Reward Rate</Text>
                  <Text variant="titleMedium" style={styles.detailValue}>
                    {card.rewardRate}
                  </Text>
                </View>
              </View>
              <Divider style={styles.divider} />
              
              {card.signupBonus !== 'None' && (
                <>
                  <View style={styles.detailRow}>
                    <Icon name="card-giftcard" size={24} color="#4A90E2" />
                    <View style={styles.detailContent}>
                      <Text variant="bodyLarge" style={styles.detailLabel}>Signup Bonus</Text>
                      <Text variant="titleMedium" style={styles.detailValue}>
                        {card.signupBonus}
                      </Text>
                    </View>
                  </View>
                  <Divider style={styles.divider} />
                </>
              )}
              
              <View style={styles.detailRow}>
                <Icon name="assessment" size={24} color="#4A90E2" />
                <View style={styles.detailContent}>
                  <Text variant="bodyLarge" style={styles.detailLabel}>Credit Score Required</Text>
                  <Text variant="titleMedium" style={styles.detailValue}>
                    {card.creditScoreRequired.charAt(0).toUpperCase() + card.creditScoreRequired.slice(1)}
                  </Text>
                </View>
              </View>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Rewards Breakdown
            </Text>
            <View style={styles.rewardsList}>
              {rewardDetails.map((reward, index) => (
                <View key={index} style={styles.rewardRow}>
                  <View style={[styles.rewardDot, { backgroundColor: reward.color }]} />
                  <Text variant="bodyLarge" style={styles.rewardCategory}>
                    {reward.category}
                  </Text>
                  <Text variant="titleMedium" style={[styles.rewardRate, { color: reward.color }]}>
                    {reward.rate}
                  </Text>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Benefits & Features
            </Text>
            <View style={styles.featuresList}>
              {featuresList.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <Icon name={feature.icon as any} size={20} color="#4A90E2" />
                  <Text variant="bodyLarge" style={styles.featureLabel}>
                    {feature.label}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.benefitsChips}>
              {card.benefits.map((benefit: string, index: number) => (
                <Chip key={index} style={styles.benefitChip}>
                  {benefit}
                </Chip>
              ))}
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Fees & Terms
            </Text>
            <View style={styles.feesList}>
              <View style={styles.feeRow}>
                <Text variant="bodyLarge">Purchase APR</Text>
                <Text variant="bodyLarge" style={styles.feeValue}>16.24% - 23.24%</Text>
              </View>
              <View style={styles.feeRow}>
                <Text variant="bodyLarge">Balance Transfer Fee</Text>
                <Text variant="bodyLarge" style={styles.feeValue}>3% or $5</Text>
              </View>
              <View style={styles.feeRow}>
                <Text variant="bodyLarge">Cash Advance Fee</Text>
                <Text variant="bodyLarge" style={styles.feeValue}>5% or $10</Text>
              </View>
              <View style={styles.feeRow}>
                <Text variant="bodyLarge">Late Payment Fee</Text>
                <Text variant="bodyLarge" style={styles.feeValue}>Up to $40</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <View style={styles.actionButtons}>
          <Button
            mode="contained"
            onPress={() => {
              // Handle apply now
              console.log('Apply for card:', card.name);
            }}
            style={styles.applyButton}
            labelStyle={styles.applyButtonLabel}
          >
            Apply Now
          </Button>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            Back to Recommendations
          </Button>
        </View>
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
    padding: 16,
  },
  mainCard: {
    marginBottom: 16,
    elevation: 4,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  cardName: {
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
  },
  issuer: {
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  matchBadge: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 12,
  },
  matchText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  sectionCard: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  detailsList: {
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  detailContent: {
    flex: 1,
    marginLeft: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    color: '#666',
  },
  detailValue: {
    color: '#333',
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 4,
  },
  rewardsList: {
    marginBottom: 8,
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rewardDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  rewardCategory: {
    flex: 1,
    color: '#333',
  },
  rewardRate: {
    fontWeight: 'bold',
  },
  featuresList: {
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureLabel: {
    marginLeft: 12,
    color: '#333',
  },
  benefitsChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  benefitChip: {
    backgroundColor: '#e3f2fd',
  },
  feesList: {
    marginBottom: 8,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  feeValue: {
    fontWeight: 'bold',
    color: '#333',
  },
  actionButtons: {
    marginTop: 16,
    marginBottom: 20,
    gap: 12,
  },
  applyButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 8,
  },
  applyButtonLabel: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  backButton: {
    borderColor: '#4A90E2',
    paddingVertical: 8,
  },
});

export default CardDetailsScreen;