import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  Alert,
  Image,
  TouchableOpacity,
  Modal,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import colors from '../../styles/colors';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types/types';
import { RouteProp } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';

type LocationSelectNavigationProp = StackNavigationProp<
  RootStackParamList,
  'MapLocationScreen'
>;

type LocationSelectRouteProp = RouteProp<
  RootStackParamList,
  'MapLocationScreen'
>;

type Props = {
  navigation: LocationSelectNavigationProp;
  route: LocationSelectRouteProp;
};

interface Location {
  latitude: number;
  longitude: number;
}

//address
interface AddressComponent {
  long_name: string;
  short_name: string;
  types: string[];
}

interface GeocodeResult {
  address_components: AddressComponent[];
}

// Helper to extract real numbers from Google lat/lng formats
const parseLatLng = (value: any): number => {
  if (typeof value === 'number') return value;
  if (value?.low) return value.low;
  return 0;
};

const MapLocationScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { statusCheck } = route.params;
  const [location, setLocation] = useState<Location | null>(null);
  const [marker, setMarker] = useState<Location | null>(null);
  const [isModalBottomVisible, setModalBottomVisible] = useState(false);
  const [selectedLocationText, setSelectedLocationText] = useState('');

  const mapRef = useRef<MapView>(null);
  const googlePlacesRef = useRef<any>(null);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        getCurrentLocation();
      } else {
        Alert.alert('Permission Denied', 'Location permission is required.');
      }
    } else {
      getCurrentLocation();
    }
  };

  const getCurrentLocation = async () => {
    Geolocation.getCurrentPosition(
      async info => {
        const coords = {
          latitude: info.coords.latitude,
          longitude: info.coords.longitude,
        };

        setLocation(coords);
        setMarker(coords);

        // geocode → address
        const address = await getAddressFromCoords(
          coords.latitude,
          coords.longitude,
        );
        setSelectedLocationText(address);

        mapRef.current?.animateToRegion(
          { ...coords, latitudeDelta: 0.001, longitudeDelta: 0.002 },
          800,
        );
      },
      error => Alert.alert('Error', error.message),
      { enableHighAccuracy: false, timeout: 60000, maximumAge: 1000 },
    );
  };

  const handleMarkerDrag = async (e: any) => {
    const newCoords = e.nativeEvent.coordinate;
    setMarker(newCoords);
    setLocation(newCoords);

    // geocode → address
    const address = await getAddressFromCoords(
      newCoords.latitude,
      newCoords.longitude,
    );
    setSelectedLocationText(address);

    mapRef.current?.animateToRegion(
      { ...newCoords, latitudeDelta: 0.001, longitudeDelta: 0.002 },
      500,
    );
  };
  const handleSearchSelect = async (data: any, details: any = null) => {
    if (!details) {
      Alert.alert('No location details', data.description || data.name);
      return;
    }

    const lat = parseLatLng(details.geometry.location.lat);
    const lng = parseLatLng(details.geometry.location.lng);

    const coords = { latitude: lat, longitude: lng };

    // Update marker and map
    setMarker(coords);
    setLocation(coords);

    // geocode → address
    const address = await getAddressFromCoords(
      coords.latitude,
      coords.longitude,
    );
    setSelectedLocationText(address);

    mapRef.current?.animateToRegion(
      { ...coords, latitudeDelta: 0.001, longitudeDelta: 0.002 },
      800,
    );

    // Set the address text in input
    googlePlacesRef.current?.setAddressText(data.description || data.name);

    setModalBottomVisible(false);
  };

  // Helper function — ADD THIS
  const getAddressPart = (components: any[], type: string) => {
    const comp = components.find(c => c.types.includes(type));
    return comp ? comp.long_name : null;
  };
  const handleSaveLocation = async () => {
    if (!marker) {
      Alert.alert('No location selected', 'Please select a location first.');
      return;
    }

    try {
      if (!marker) throw new Error('Marker not set');

      // Reverse geocode using Google Maps API
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${marker.latitude},${marker.longitude}&key=AIzaSyC9_MGTLBQfZY83LYomqLlUVYV1BVX9nTk`,
      );

      const data = (await response.json()) as {
        results: {
          formatted_address: string;
          address_components: AddressComponent[];
        }[];
        status: string;
      };

      if (data.status !== 'OK' || !data.results.length) {
        throw new Error('Address not found');
      }

      const result = data.results[0];
      const components = result.address_components;

      // Extract area and city
      const area =
        getAddressPart(components, 'sublocality') ||
        getAddressPart(components, 'sublocality_level_1') ||
        getAddressPart(components, 'neighborhood') ||
        '';

      const city =
        getAddressPart(components, 'locality') ||
        getAddressPart(components, 'administrative_area_level_2') ||
        '';

      const locationName = [city, area].filter(Boolean).join(', ');

      // Save to storage
      await StorageService.setItem(StorageKeys.LocationName, locationName);
      await StorageService.setItem(
        StorageKeys.C_Latitude,
        marker.latitude.toFixed(6),
      );
      await StorageService.setItem(
        StorageKeys.C_Longitude,
        marker.longitude.toFixed(6),
      );

      // Navigate
      navigation.reset({
        index: 0,
        routes: [{ name: 'BottomTabs' }],
      });
    } catch (error: any) {
      console.error(error);
      Alert.alert('Error', error.message || 'Failed to get address');
    }
  };

  //address convert
  const getAddressFromCoords = async (
    latitude: number,
    longitude: number,
  ): Promise<string> => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=AIzaSyC9_MGTLBQfZY83LYomqLlUVYV1BVX9nTk`,
      );

      const data = (await response.json()) as {
        status: string;
        results: GeocodeResult[];
      };

      if (data.status !== 'OK' || !data.results.length) {
        return 'Address not found';
      }

      const components = data.results[0].address_components;

      let area = '';
      let city = '';

      components.forEach((comp: AddressComponent) => {
        if (
          comp.types.includes('sublocality') ||
          comp.types.includes('neighborhood')
        ) {
          area = comp.long_name;
        }
        if (comp.types.includes('locality')) {
          city = comp.long_name;
        }
      });

      // fallback if Google doesn't return "locality"
      if (!city) {
        const alt = components.find((c: AddressComponent) =>
          c.types.includes('administrative_area_level_2'),
        );
        city = alt?.long_name || '';
      }

      return [area, city].filter(Boolean).join(', ');
    } catch (error) {
      console.error('Reverse Geocoding Error:', error);
      return 'Address not available';
    }
  };

  //Exit popup
  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        if (statusCheck === '1') {
          navigation.goBack();
        } else {
          Alert.alert('Exit', 'Do you want to exit the app?', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'YES',
              onPress: async () => {
                await StorageService.setItem(
                  StorageKeys.userLoginLocationCheck,
                  'NotSelect',
                );
                BackHandler.exitApp();
              },
            },
          ]);
          return true;
        }
        return true; // Prevent default behavior
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );

      return () => backHandler.remove(); // Cleanup
    }, [navigation, statusCheck]),
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.container}>
        {/* Back Button Absolute */}
        {statusCheck === '1' && (
          <View style={styles.backButtonContainer}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Image
                source={require('../../assets/images/backarrow.png')}
                style={{
                  height: 20,
                  width: 25,
                  tintColor: colors.txtHeader,
                  alignSelf: 'center',
                }}
              />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.topMap}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            showsUserLocation={true}
            showsMyLocationButton={false}
            region={
              location
                ? {
                    ...location,
                    latitudeDelta: 0.001,
                    longitudeDelta: 0.002,
                  }
                : undefined
            }
            onPress={async e => {
              const coords = e.nativeEvent.coordinate;
              setMarker(coords);
              setLocation(coords);

              // geocode → address
              const address = await getAddressFromCoords(
                coords.latitude,
                coords.longitude,
              );
              setSelectedLocationText(address);
            }}
          >
            {marker && (
              <Marker
                coordinate={marker}
                draggable
                onDragEnd={handleMarkerDrag}
                title="Marker Title"
                description="Additional information here"
              >
                <Image
                  source={require('../../assets/images/location_marker.png')}
                  style={{ width: 50, height: 50, tintColor: colors.primary }}
                  resizeMode="contain"
                />
              </Marker>
            )}
          </MapView>
        </View>

        <TouchableOpacity
          style={[styles.locationButton, { bottom: 210 + insets.bottom }]}
          onPress={getCurrentLocation}
        >
          <Image
            source={require('../../assets/images/gps.png')}
            style={{ width: 20, height: 20, tintColor: 'gray' }}
          />
          <Text style={styles.locationButtonText}>Use Current Location</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.locationBox,
            { paddingBottom: insets.bottom + 10 }, // ✅ CORRECT
          ]}
        >
          <View style={styles.dragIndicator} />

          {/* selected location */}
          <View style={styles.selectLocationBox}>
            <Image
              source={require('../../assets/images/location_marker.png')}
              style={{ width: 20, height: 20, tintColor: colors.primary }}
            />
            <Text style={styles.selectLocationText}>
              {selectedLocationText}
            </Text>
          </View>

          {/* search */}
          <TouchableOpacity
            style={styles.searchBox}
            onPress={() => setModalBottomVisible(true)}
          >
            <Image
              source={require('../../assets/images/search.png')}
              style={{ width: 20, height: 20, tintColor: colors.gray }}
            />
            <Text style={styles.searchBoxText}>
              Search for area, street, or city...
            </Text>
          </TouchableOpacity>

          {/* save Location */}
          <TouchableOpacity
            style={styles.saveLocation}
            onPress={handleSaveLocation}
          >
            <Text style={styles.saveLocationText}>Save Location</Text>
          </TouchableOpacity>
        </View>

        <Modal
          animationType="slide"
          transparent={true}
          visible={isModalBottomVisible}
          onRequestClose={() => setModalBottomVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={styles.modalBackground}
              activeOpacity={1}
              onPressOut={() => setModalBottomVisible(false)}
            />
            <View style={styles.modalContent}>
              <Text
                style={{ fontSize: 18, fontWeight: '600', marginBottom: 15 }}
              >
                Select a location
              </Text>

              <GooglePlacesAutocomplete
                ref={googlePlacesRef}
                placeholder="Search for area, street, or city..."
                fetchDetails={true}
                onPress={handleSearchSelect}
                query={{
                  key: 'AIzaSyC9_MGTLBQfZY83LYomqLlUVYV1BVX9nTk',
                  language: 'en',
                }}
                debounce={200}
                keyboardShouldPersistTaps="handled"
                renderLeftButton={() => (
                  <View
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      paddingLeft: 10,
                    }}
                  >
                    <Image
                      source={require('../../assets/images/search.png')} // replace with your search icon
                      style={{
                        width: 20,
                        height: 20,
                        tintColor: colors.primary,
                      }}
                    />
                  </View>
                )}
                styles={{
                  container: {
                    flex: 0,
                  },
                  textInputContainer: {
                    flexDirection: 'row',
                    backgroundColor: colors.white,
                    borderRadius: 25,
                    paddingHorizontal: 10,
                    alignItems: 'center',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 3,
                    elevation: 3,
                  },
                  textInput: {
                    flex: 1,
                    height: 45,
                    fontSize: 16,
                    borderRadius: 25,
                    backgroundColor: colors.white,
                    paddingHorizontal: 15,
                    color: colors.black,
                  },
                  listView: {
                    backgroundColor: colors.white,
                    borderRadius: 15,
                    marginTop: 10,
                    elevation: 3,
                  },
                }}
              />
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgcolor },
  backButtonContainer: {
    width: 45,
    height: 45,
    justifyContent: 'center',
    position: 'absolute',
    top: 20, // adjust for safe area
    left: 20,
    zIndex: 999,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 25,
    elevation: 3,
  },
  map: { flex: 1 },
  topMap: {
    flex: 1,
    width: '100%',
    height: 250,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  locationButton: {
    flexDirection: 'row',
    position: 'absolute',
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    elevation: 3,
  },
  locationButtonText: {
    marginStart: 10,
    color: colors.gray,
    fontWeight: '400',
    fontSize: 13,
  },
  locationBox: {
    width: '100%',
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    backgroundColor: colors.white,
    padding: 15,
    borderRadius: 25,
    elevation: 2,
  },
  dragIndicator: {
    width: 50,
    height: 4,
    backgroundColor: colors.lightgraytoo,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 10,
  },
  selectLocationBox: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 10,
    height: 45,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.lightgraytoo,
    borderRadius: 10,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  selectLocationText: {
    flex: 1,
    color: colors.gray,
    fontWeight: '400',
    marginLeft: 10,
    marginEnd: 10,
    fontSize: 14,
  },
  searchBox: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 10,
    height: 45,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.lightgraytoo,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBoxText: {
    color: colors.gray,
    fontWeight: '400',
    marginLeft: 10,
    fontSize: 14,
  },
  saveLocation: {
    marginHorizontal: 20,
    height: 45,
    backgroundColor: colors.primary,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },

  saveLocationText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end', // push content to bottom
    backgroundColor: 'rgba(0,0,0,0.5)', // dim background
  },
  modalBackground: {
    flex: 1,
  },
  modalContent: {
    height: '50%', // half screen
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
});

export default MapLocationScreen;
