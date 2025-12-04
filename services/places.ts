/**
 * Google Places API Service
 * 
 * Fetches mental health services near a given location
 */

import { Resource, ResourceType } from '@/types';

const GOOGLE_MAPS_API_KEY = 'AIzaSyCALjsYhKvMubBnAyOY_CrFIyt6qVL6G_M';

// Keywords to search for mental health services
const MENTAL_HEALTH_KEYWORDS = [
  'mental health',
  'psychologist',
  'psychiatrist',
  'counsellor',
  'counselor',
  'therapist',
  'headspace',
  'mental health clinic',
];

interface PlaceResult {
  place_id: string;
  name: string;
  vicinity: string;
  formatted_address?: string;
  formatted_phone_number?: string;
  international_phone_number?: string;
  website?: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  types: string[];
  opening_hours?: {
    open_now: boolean;
  };
  rating?: number;
  user_ratings_total?: number;
}

interface PlacesResponse {
  results: PlaceResult[];
  status: string;
  next_page_token?: string;
}

interface PlaceDetailsResponse {
  result: PlaceResult & {
    formatted_phone_number?: string;
    website?: string;
  };
  status: string;
}

/**
 * Determine the resource type based on place name and types
 */
function determineResourceType(place: PlaceResult): ResourceType {
  const nameLower = place.name.toLowerCase();
  const types = place.types || [];
  
  if (nameLower.includes('headspace')) {
    return 'headspace';
  }
  if (nameLower.includes('hospital') || types.includes('hospital')) {
    return 'hospital_ed';
  }
  if (nameLower.includes('psychiatr')) {
    return 'psychiatrist';
  }
  if (nameLower.includes('psycholog')) {
    return 'psychologist';
  }
  if (nameLower.includes('counsel')) {
    return 'counsellor';
  }
  if (nameLower.includes('community health') || nameLower.includes('community mental')) {
    return 'community_health';
  }
  if (types.includes('doctor') || nameLower.includes('medical centre') || nameLower.includes('clinic')) {
    return 'gp';
  }
  
  // Default to psychologist for mental health services
  return 'psychologist';
}

/**
 * Calculate distance between two coordinates in kilometers
 */
function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Round to 1 decimal
}

/**
 * Search for mental health services near a location
 */
export async function searchNearbyMentalHealthServices(
  latitude: number,
  longitude: number,
  radiusMeters: number = 10000 // 10km default
): Promise<Resource[]> {
  const resources: Resource[] = [];
  const seenPlaceIds = new Set<string>();

  // Search for multiple keywords to get comprehensive results
  for (const keyword of MENTAL_HEALTH_KEYWORDS.slice(0, 3)) { // Limit to avoid rate limits
    try {
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=${radiusMeters}&keyword=${encodeURIComponent(keyword)}&key=${GOOGLE_MAPS_API_KEY}`;
      
      const response = await fetch(url);
      const data: PlacesResponse = await response.json();
      
      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        console.warn(`Places API error for "${keyword}":`, data.status);
        continue;
      }

      for (const place of data.results) {
        // Skip duplicates
        if (seenPlaceIds.has(place.place_id)) continue;
        seenPlaceIds.add(place.place_id);

        const distance = calculateDistance(
          latitude,
          longitude,
          place.geometry.location.lat,
          place.geometry.location.lng
        );

        const resource: Resource = {
          id: place.place_id,
          name: place.name,
          type: determineResourceType(place),
          address: place.vicinity || place.formatted_address || '',
          distance,
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng,
        };

        resources.push(resource);
      }
    } catch (error) {
      console.error(`Error searching for "${keyword}":`, error);
    }
  }

  // Sort by distance
  resources.sort((a, b) => (a.distance || 0) - (b.distance || 0));

  return resources;
}

/**
 * Get detailed information about a place (phone, website, etc.)
 */
export async function getPlaceDetails(placeId: string): Promise<Partial<Resource> | null> {
  try {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=formatted_phone_number,website,opening_hours&key=${GOOGLE_MAPS_API_KEY}`;
    
    const response = await fetch(url);
    const data: PlaceDetailsResponse = await response.json();

    if (data.status !== 'OK') {
      console.warn('Place Details API error:', data.status);
      return null;
    }

    return {
      phone: data.result.formatted_phone_number,
      website: data.result.website,
    };
  } catch (error) {
    console.error('Error fetching place details:', error);
    return null;
  }
}

/**
 * Search for places by text query (e.g., postcode)
 */
export async function searchByPostcode(
  postcode: string
): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const query = `${postcode}, Australia`;
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(query)}&key=${GOOGLE_MAPS_API_KEY}`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 'OK' || !data.results?.[0]) {
      console.warn('Geocoding error:', data.status);
      return null;
    }

    const location = data.results[0].geometry.location;
    return {
      latitude: location.lat,
      longitude: location.lng,
    };
  } catch (error) {
    console.error('Error geocoding postcode:', error);
    return null;
  }
}

