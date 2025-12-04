/**
 * Resources Screen
 * 
 * Find mental health services near the user
 * - Location/postcode search
 * - Filter by service type
 * - Show on map or list
 */

import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  getPlaceDetails,
  searchByPostcode,
  searchNearbyMentalHealthServices,
} from '@/services/places';
import { Resource, ResourceType } from '@/types';

const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  gp: 'GP',
  psychologist: 'Psychologist',
  psychiatrist: 'Psychiatrist',
  headspace: 'Headspace',
  hospital_ed: 'Hospital ED',
  crisis_service: 'Crisis Service',
  counsellor: 'Counsellor',
  community_health: 'Community Health',
};

const RESOURCE_TYPE_ICONS: Record<ResourceType, string> = {
  gp: 'medical',
  psychologist: 'person',
  psychiatrist: 'medkit',
  headspace: 'happy',
  hospital_ed: 'business',
  crisis_service: 'alert-circle',
  counsellor: 'chatbubbles',
  community_health: 'people',
};

type FilterType = 'all' | ResourceType;

export default function ResourcesScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  
  const [postcode, setPostcode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resources, setResources] = useState<Resource[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showBulkBillingOnly, setShowBulkBillingOnly] = useState(false);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setLocationPermission(status === 'granted');
  };

  const fetchResourcesForLocation = useCallback(async (latitude: number, longitude: number) => {
    setIsLoading(true);
    setHasSearched(true);
    try {
      const results = await searchNearbyMentalHealthServices(latitude, longitude);
      setResources(results);
      setCurrentLocation({ latitude, longitude });
      
      // Fetch details for first few results (phone numbers, websites)
      const detailedResources = await Promise.all(
        results.slice(0, 10).map(async (resource) => {
          const details = await getPlaceDetails(resource.id);
          return details ? { ...resource, ...details } : resource;
        })
      );
      
      // Merge detailed results with the rest
      setResources([
        ...detailedResources,
        ...results.slice(10),
      ]);
    } catch (error) {
      console.error('Error fetching resources:', error);
      Alert.alert('Error', 'Failed to find services. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleUseLocation = async () => {
    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setLocationPermission(true);
        const location = await Location.getCurrentPositionAsync({});
        const [address] = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        if (address?.postalCode) {
          setPostcode(address.postalCode);
        }
        
        // Fetch resources for current location
        await fetchResourcesForLocation(
          location.coords.latitude,
          location.coords.longitude
        );
      } else {
        Alert.alert(
          'Location Permission',
          'Please enable location access in Settings to find services near you.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert('Error', 'Could not get your location. Try entering a postcode instead.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (postcode.length < 4) {
      Alert.alert('Invalid Postcode', 'Please enter a valid 4-digit Australian postcode.');
      return;
    }
    
    setIsLoading(true);
    try {
      const location = await searchByPostcode(postcode);
      if (location) {
        await fetchResourcesForLocation(location.latitude, location.longitude);
      } else {
        Alert.alert('Not Found', 'Could not find that postcode. Please check and try again.');
      }
    } catch (error) {
      console.error('Search error:', error);
      Alert.alert('Error', 'Failed to search. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
  };

  const handleDirections = (address: string) => {
    const encodedAddress = encodeURIComponent(address);
    Linking.openURL(`https://maps.google.com/maps?daddr=${encodedAddress}`);
  };

  const filteredResources = resources.filter(resource => {
    if (activeFilter !== 'all' && resource.type !== activeFilter) {
      return false;
    }
    if (showBulkBillingOnly && !resource.bulkBilling) {
      return false;
    }
    return true;
  });

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'gp', label: 'GPs' },
    { key: 'psychologist', label: 'Psychology' },
    { key: 'psychiatrist', label: 'Psychiatry' },
    { key: 'headspace', label: 'Headspace' },
    { key: 'hospital_ed', label: 'Hospital' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Find Help Near You
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Locate mental health services in your area
          </Text>
        </View>

        {/* Search */}
        <View style={styles.searchSection}>
          <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="location" size={20} color={colors.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Enter postcode"
              placeholderTextColor={colors.textMuted}
              value={postcode}
              onChangeText={setPostcode}
              keyboardType="number-pad"
              maxLength={4}
              returnKeyType="search"
              onSubmitEditing={handleSearch}
            />
            {postcode.length > 0 && (
              <Pressable onPress={() => setPostcode('')} hitSlop={8}>
                <Ionicons name="close-circle" size={20} color={colors.textMuted} />
              </Pressable>
            )}
          </View>
          
          <View style={styles.searchButtons}>
            <Button
              title="Search"
              onPress={handleSearch}
              size="md"
              disabled={postcode.length < 4}
              loading={isLoading}
              style={{ flex: 1 }}
            />
            <Button
              title="Use Location"
              variant="outline"
              onPress={handleUseLocation}
              size="md"
              icon={<Ionicons name="navigate" size={18} color={colors.primary} />}
              style={{ flex: 1 }}
            />
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filtersSection}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScroll}
          >
            {filters.map(filter => (
              <Pressable
                key={filter.key}
                style={[
                  styles.filterChip,
                  { 
                    backgroundColor: activeFilter === filter.key ? colors.primary : colors.card,
                    borderColor: activeFilter === filter.key ? colors.primary : colors.border,
                  }
                ]}
                onPress={() => setActiveFilter(filter.key)}
              >
                <Text style={[
                  styles.filterText,
                  { color: activeFilter === filter.key ? '#FFFFFF' : colors.text }
                ]}>
                  {filter.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          
          <Pressable
            style={styles.bulkBillingToggle}
            onPress={() => setShowBulkBillingOnly(!showBulkBillingOnly)}
          >
            <Ionicons 
              name={showBulkBillingOnly ? 'checkbox' : 'square-outline'} 
              size={22} 
              color={showBulkBillingOnly ? colors.primary : colors.textMuted} 
            />
            <Text style={[styles.bulkBillingText, { color: colors.text }]}>
              Bulk Billing Only
            </Text>
          </Pressable>
        </View>

        {/* Results */}
        <View style={styles.resultsSection}>
          {hasSearched && (
            <Text style={[styles.resultsCount, { color: colors.textSecondary }]}>
              {filteredResources.length} services found
            </Text>
          )}
          
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                Searching for mental health services...
              </Text>
            </View>
          ) : !hasSearched ? (
            <View style={styles.emptyState}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="search" size={32} color={colors.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Find Services Near You
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Enter your postcode or use your current location to find mental health services in your area.
              </Text>
            </View>
          ) : filteredResources.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.warningLight }]}>
                <Ionicons name="alert-circle" size={32} color={colors.warning} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No Services Found
              </Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {showBulkBillingOnly 
                  ? 'Try disabling the "Bulk Billing Only" filter or searching a different area.'
                  : 'Try searching a different postcode or expanding your search radius.'}
              </Text>
            </View>
          ) : (
            <View style={styles.resultsList}>
              {filteredResources.map(resource => (
                <Card key={resource.id} style={styles.resourceCard}>
                  <View style={styles.resourceHeader}>
                    <View style={[
                      styles.resourceIcon,
                      { backgroundColor: colors.primaryLight }
                    ]}>
                      <Ionicons 
                        name={RESOURCE_TYPE_ICONS[resource.type] as any} 
                        size={20} 
                        color={colors.primary} 
                      />
                    </View>
                    <View style={styles.resourceInfo}>
                      <Text style={[styles.resourceName, { color: colors.text }]}>
                        {resource.name}
                      </Text>
                      <Text style={[styles.resourceType, { color: colors.textSecondary }]}>
                        {RESOURCE_TYPE_LABELS[resource.type]}
                      </Text>
                    </View>
                    {resource.distance && (
                      <Text style={[styles.resourceDistance, { color: colors.textMuted }]}>
                        {resource.distance} km
                      </Text>
                    )}
                  </View>
                  
                  <Text style={[styles.resourceAddress, { color: colors.textSecondary }]}>
                    {resource.address}
                  </Text>
                  
                  <View style={styles.resourceTags}>
                    {resource.bulkBilling && (
                      <View style={[styles.tag, { backgroundColor: colors.successLight }]}>
                        <Text style={[styles.tagText, { color: colors.success }]}>
                          Bulk Billing
                        </Text>
                      </View>
                    )}
                    {resource.telehealth && (
                      <View style={[styles.tag, { backgroundColor: colors.primaryLight }]}>
                        <Text style={[styles.tagText, { color: colors.primary }]}>
                          Telehealth
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  <View style={styles.resourceActions}>
                    {resource.phone && (
                      <Button
                        title="Call"
                        variant="outline"
                        size="sm"
                        icon={<Ionicons name="call" size={16} color={colors.primary} />}
                        onPress={() => handleCall(resource.phone!)}
                      />
                    )}
                    <Button
                      title="Directions"
                      variant="outline"
                      size="sm"
                      icon={<Ionicons name="navigate" size={16} color={colors.primary} />}
                      onPress={() => handleDirections(resource.address!)}
                    />
                  </View>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  header: {
    marginBottom: Spacing.xl,
    marginTop: Spacing.md,
  },
  title: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
  },
  subtitle: {
    fontSize: Typography.sizes.base,
    marginTop: Spacing.xs,
  },
  searchSection: {
    marginBottom: Spacing.lg,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    height: 52,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.sizes.base,
  },
  searchButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  filtersSection: {
    marginBottom: Spacing.lg,
  },
  filtersScroll: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  filterChip: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  filterText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  bulkBillingToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.base,
  },
  bulkBillingText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  resultsSection: {
    flex: 1,
  },
  resultsCount: {
    fontSize: Typography.sizes.sm,
    marginBottom: Spacing.base,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['3xl'],
    gap: Spacing.base,
  },
  loadingText: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['3xl'],
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
    lineHeight: Typography.sizes.sm * Typography.lineHeights.relaxed,
  },
  resultsList: {
    gap: Spacing.base,
  },
  resourceCard: {
    padding: Spacing.base,
  },
  resourceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  resourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resourceInfo: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  resourceName: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
  },
  resourceType: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  resourceDistance: {
    fontSize: Typography.sizes.sm,
  },
  resourceAddress: {
    fontSize: Typography.sizes.sm,
    marginBottom: Spacing.sm,
  },
  resourceTags: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.base,
  },
  tagText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.medium,
  },
  resourceActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
});

