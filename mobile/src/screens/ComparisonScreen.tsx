import React from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Text, Card, Button, DataTable, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialIcons';

interface ComparisonScreenProps {
  navigation: any;
  route: any;
}

const { width } = Dimensions.get('window');

const ComparisonScreen: React.FC<ComparisonScreenProps> = ({ navigation, route }) => {
  const { cards } = route.params;

  const comparisonData = [
    {
      feature: 'Annual Fee',
      getValue: (card: any) => `$${card.annualFee}`,
      icon: 'account-balance-wallet',
    },
    {
      feature: 'Reward Rate',
      getValue: (card: any) => card.rewardRate,
      icon: 'star',
    },
    {
      feature: 'Signup Bonus',
      getValue: (card: any) => card.signupBonus,
      icon: 'card-giftcard',
    },
    {
      feature: 'Credit Score Required',
      getValue: (card: any) => card.creditScoreRequired.charAt(0).toUpperCase() + card.creditScoreRequired.slice(1),
      icon: 'assessment',
    },
    {
      feature: 'Match Score',
      getValue: (card: any) => `${card.matchScore}%`,
      icon: 'trending-up',
    },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 90) return '#4CAF50';
    if (score >= 80) return '#FF9800';
    return '#FF5722';
  };

  const getBestValue = (feature: string, cards: any[]) => {
    switch (feature) {
      case 'Annual Fee':
        return Math.min(...cards.map(card => card.annualFee));
      case 'Match Score':
        return Math.max(...cards.map(card => card.matchScore));
      default:
        return null;
    }
  };

  const isBestValue = (feature: string, value: any, cards: any[]) => {
    const bestValue = getBestValue(feature, cards);
    if (bestValue === null) return false;
    
    if (feature === 'Annual Fee') {
      return parseInt(value.replace('$', '')) === bestValue;
    }
    if (feature === 'Match Score') {
      return parseInt(value.replace('%', '')) === bestValue;
    }
    return false;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.title}>
            Card Comparison
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            Compare {cards.length} selected credit cards side by side
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
          <View style={styles.comparisonTable}>
            {/* Header Row */}
            <View style={styles.headerRow}>
              <View style={[styles.featureColumn, styles.headerCell]}>
                <Text variant="titleMedium" style={styles.headerText}>Features</Text>
              </View>
              {cards.map((card: any, index: number) => (
                <View key={card.id} style={[styles.cardColumn, styles.headerCell]}>
                  <Text variant="titleMedium" style={styles.headerText} numberOfLines={2}>
                    {card.name}
                  </Text>
                  <Text variant="bodySmall" style={styles.issuerText}>
                    {card.issuer}
                  </Text>
                </View>
              ))}
            </View>

            <Divider style={styles.divider} />

            {/* Comparison Rows */}
            {comparisonData.map((item, rowIndex) => (
              <View key={item.feature}>
                <View style={styles.comparisonRow}>
                  <View style={[styles.featureColumn, styles.featureCell]}>
                    <Icon name={item.icon as any} size={20} color="#4A90E2" />
                    <Text variant="bodyLarge" style={styles.featureText}>
                      {item.feature}
                    </Text>
                  </View>
                  {cards.map((card: any, cardIndex: number) => {
                    const value = item.getValue(card);
                    const isHighlight = isBestValue(item.feature, value, cards);
                    
                    return (
                      <View 
                        key={`${card.id}-${item.feature}`} 
                        style={[
                          styles.cardColumn, 
                          styles.valueCell,
                          isHighlight && styles.bestValueCell
                        ]}
                      >
                        <Text 
                          variant="bodyLarge" 
                          style={[
                            styles.valueText,
                            isHighlight && styles.bestValueText,
                            item.feature === 'Match Score' && { color: getScoreColor(card.matchScore) }
                          ]}
                        >
                          {value}
                        </Text>
                        {isHighlight && (
                          <Icon name="star" size={14} color="#4CAF50" style={styles.bestIcon} />
                        )}
                      </View>
                    );
                  })}
                </View>
                {rowIndex < comparisonData.length - 1 && <Divider style={styles.rowDivider} />}
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Benefits Comparison */}
        <Card style={styles.benefitsCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Key Benefits Comparison
            </Text>
            {cards.map((card: any, index: number) => (
              <View key={card.id} style={styles.benefitsSection}>
                <Text variant="titleMedium" style={styles.cardNameInBenefits}>
                  {card.name}
                </Text>
                <View style={styles.benefitsList}>
                  {card.benefits.map((benefit: string, benefitIndex: number) => (
                    <View key={benefitIndex} style={styles.benefitItem}>
                      <Icon name="check-circle" size={16} color="#4CAF50" />
                      <Text variant="bodyMedium" style={styles.benefitText}>
                        {benefit}
                      </Text>
                    </View>
                  ))}
                </View>
                {index < cards.length - 1 && <Divider style={styles.benefitDivider} />}
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Text variant="titleMedium" style={styles.actionTitle}>
            Ready to apply?
          </Text>
          {cards.map((card: any) => (
            <Button
              key={card.id}
              mode="contained"
              onPress={() => navigation.navigate('CardDetails', { card })}
              style={[styles.applyButton, { backgroundColor: getScoreColor(card.matchScore) }]}
              labelStyle={styles.applyButtonLabel}
            >
              Apply for {card.name}
            </Button>
          ))}
          <Button
            mode="outlined"
            onPress={() => navigation.navigate('Recommendations')}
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
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  horizontalScroll: {
    marginBottom: 20,
  },
  comparisonTable: {
    backgroundColor: '#fff',
    borderRadius: 8,
    elevation: 2,
    minWidth: width + 100, // Ensure horizontal scrolling
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#4A90E2',
  },
  headerCell: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  issuerText: {
    color: '#E3F2FD',
    marginTop: 4,
    textAlign: 'center',
  },
  comparisonRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
  },
  featureColumn: {
    width: 140,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  cardColumn: {
    width: 120,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  featureCell: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    marginLeft: 8,
    color: '#333',
    fontWeight: '500',
  },
  valueCell: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  valueText: {
    textAlign: 'center',
    color: '#333',
  },
  bestValueCell: {
    backgroundColor: '#E8F5E8',
  },
  bestValueText: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  bestIcon: {
    marginTop: 4,
  },
  divider: {
    backgroundColor: '#e0e0e0',
    height: 2,
  },
  rowDivider: {
    backgroundColor: '#f0f0f0',
    height: 1,
  },
  benefitsCard: {
    marginBottom: 20,
    elevation: 2,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  benefitsSection: {
    marginBottom: 16,
  },
  cardNameInBenefits: {
    color: '#4A90E2',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  benefitsList: {
    marginLeft: 8,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  benefitText: {
    marginLeft: 8,
    color: '#666',
    flex: 1,
  },
  benefitDivider: {
    marginTop: 8,
    backgroundColor: '#f0f0f0',
  },
  actionButtons: {
    marginTop: 16,
    marginBottom: 20,
    gap: 12,
  },
  actionTitle: {
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
    fontWeight: 'bold',
  },
  applyButton: {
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
    marginTop: 8,
  },
});

export default ComparisonScreen;