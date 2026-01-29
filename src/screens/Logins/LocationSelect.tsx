import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Alert,
  Linking,
  StatusBar,
  Image,
  BackHandler,
  Animated,
  LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Geolocation from '@react-native-community/geolocation';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import Colors from '../../styles/colors';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import Modal from 'react-native-modal';
import RNPickerSelect from 'react-native-picker-select';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types/types';
import { RouteProp } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import Slider from '@react-native-community/slider';

type LocationSelectNavigationProp = StackNavigationProp<
  RootStackParamList,
  'LocationSelect'
>;

type LocationSelectRouteProp = RouteProp<RootStackParamList, 'LocationSelect'>;

type Props = {
  navigation: LocationSelectNavigationProp;
  route: LocationSelectRouteProp;
};

const LocationSelect: React.FC<Props> = ({ navigation, route }) => {
  const { statusCheck } = route.params;
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState('');
  const [distance, setDistance] = useState<number>(5); // default value
  const sliderWidth = useRef(0); // Width of slider
  const animatedValue = useRef(new Animated.Value(5)).current;
  const [isBottomLocationPopUpVisible, setBottomLocationPopUpVisible] =
    useState(false);

  const handleSlide = (value: number) => {
    setDistance(value);

    Animated.timing(animatedValue, {
      toValue: value,
      duration: 0,
      useNativeDriver: false,
    }).start();
  };

  const getThumbPosition = () => {
    const min = 1;
    const max = 15;

    if (sliderWidth.current === 0) return 0;

    const ratio = (distance - min) / (max - min);
    return ratio * sliderWidth.current;
  };

  // Request location permission
  const requestLocationPermission = async () => {
    const permission =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
        : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

    try {
      const result = await request(permission);
      if (result === RESULTS.GRANTED) {
        getCurrentLocation();
      } else if (result === RESULTS.BLOCKED) {
        Alert.alert(
          'Permission Denied',
          'Location permission is blocked. Please enable it from settings.',
        );
        setAddress('Location permission denied');
      } else {
        setAddress('Location permission denied');
      }
    } catch (err) {
      console.log('Permission error:', err);
      setAddress('Permission request failed');
    }
  };

  // Get current GPS location
  const getCurrentLocation = () => {
    setLoading(true);
    Geolocation.getCurrentPosition(
      async position => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocoding via Nominatim
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`,
            {
              headers: {
                'User-Agent': 'RSaloons/1.0 (sunilkumar.ece016@gmail.com)',
                Accept: 'application/json',
              },
            },
          );
          const data = await response.json();
          if (data && data.display_name) {
            setAddress(data.display_name);

            // Save location to storage
            await StorageService.setItem(
              StorageKeys.LocationName,
              data.display_name,
            );
            await StorageService.setItem(
              StorageKeys.C_Latitude,
              latitude.toFixed(6),
            );
            await StorageService.setItem(
              StorageKeys.C_Longitude,
              longitude.toFixed(6),
            );

            // Navigate to BottomTabs
            navigation.reset({
              index: 0,
              routes: [{ name: 'BottomTabs' }],
            });
          } else {
            setAddress('Address not found');
          }
        } catch (e) {
          console.log('Reverse geocoding failed:', e);
          setAddress('Unable to fetch address');
          Alert.alert('Error', 'Unable to get coordinates');
        }
        setLoading(false);
      },
      error => {
        console.log('GPS Error:', error);
        if (error.code === 1) setAddress('Permission denied');
        else if (error.code === 2) {
          setAddress('Location service disabled');
          Alert.alert(
            'Location Disabled',
            'Please enable GPS to get your location.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: openLocationSettings },
            ],
          );
        } else if (error.code === 3) {
          setAddress('GPS timeout');
          Alert.alert(
            'Timeout',
            'Unable to get location within 60 seconds. Would you like to try again?',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Retry', onPress: () => getCurrentLocation() },
            ],
          );
        } else setAddress('Unable to get GPS');
        setLoading(false);
      },
      { enableHighAccuracy: false, timeout: 60000, maximumAge: 10000 },
    );
  };

  const openLocationSettings = () => {
    if (Platform.OS === 'android')
      Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS');
    else Linking.openURL('app-settings:');
  };

  // Handle manual location selection
  const handleSelection = async (value: string | null) => {
    if (!value) return;

    setBottomLocationPopUpVisible(false);

    try {
      const query = `${value}, India`; // append country for better accuracy
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query,
        )}&format=json&limit=1`,
        {
          headers: {
            'User-Agent': 'RSaloons/1.0 (sunilkumar.ece016@gmail.com)',
          },
        },
      );

      const data = await response.json();

      if (data && data.length > 0) {
        const { lat, lon } = data[0];

        await StorageService.setItem(StorageKeys.LocationName, value);
        await StorageService.setItem(StorageKeys.C_Latitude, lat);
        await StorageService.setItem(StorageKeys.C_Longitude, lon);
        await StorageService.setItem(
          StorageKeys.userLoginLocationCheck,
          'Select',
        );

        navigation.reset({
          index: 0,
          routes: [{ name: 'BottomTabs' }],
        });
      } else {
        Alert.alert(
          'Error',
          'Unable to get coordinates. Try specifying City, State',
        );
      }
    } catch (error) {
      console.error('Forward geocoding failed:', error);
      Alert.alert('Error', 'Unable to get coordinates. Check your network.');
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
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.white} barStyle="dark-content" />
      {statusCheck === '1' && (
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ marginBottom: 15 }}
        >
          <Image
            source={require('../../assets/images/backarrow.png')}
            style={{ height: 20, width: 25, tintColor: Colors.txtHeader }}
          />
        </TouchableOpacity>
      )}

      <View style={styles.ViewDesign}>
        <Text style={styles.title}>USE YOUR LOCATION</Text>

        <Image
          source={require('../../assets/images/locationic.png')}
          style={styles.logo}
        />

        <Text style={styles.label}>Distance: {distance} KM</Text>

        {/* Slider */}
        <View
          style={{ width: '100%', marginTop: 40, marginBottom: 20 }} // extra spacing
          onLayout={(event: LayoutChangeEvent) =>
            (sliderWidth.current = event.nativeEvent.layout.width)
          }
        >
          {/* Floating Label */}
          <Animated.View
            style={[
              styles.bubble,
              {
                left: getThumbPosition() - 20,
                top: -30, // always above slider
              },
            ]}
          >
            <Text style={styles.bubbleText}>{distance} km</Text>
          </Animated.View>

          {/* Slider */}
          <Slider
            style={{ width: '100%', height: 40 }}
            minimumValue={1}
            maximumValue={15}
            step={1}
            value={distance}
            onValueChange={handleSlide}
            minimumTrackTintColor="#207ABF"
            maximumTrackTintColor="#d3d3d3"
            thumbTintColor="#207ABF"
          />
        </View>

        <View style={styles.addressBox}>
          {loading ? (
            <ActivityIndicator size="large" color={Colors.primary} />
          ) : address ? (
            <>
              <Text style={styles.addressLabel}>Your Current Location</Text>
              <Text style={styles.addressText}>{address}</Text>
            </>
          ) : (
            <Text style={styles.addressLabel}>No location selected</Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={requestLocationPermission}
        >
          <Text style={styles.btnText}>Get Your Location</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setBottomLocationPopUpVisible(true)}>
          <Text style={styles.manualLocation}>Select manually</Text>
        </TouchableOpacity>
      </View>
      {/* Bottom Popup Modal */}
      <Modal
        isVisible={isBottomLocationPopUpVisible}
        style={styles.modal}
        onBackdropPress={() => setBottomLocationPopUpVisible(false)}
        onBackButtonPress={() => setBottomLocationPopUpVisible(false)}
      >
        <View style={styles.modalContent}>
          <Text style={{ fontSize: 15, fontWeight: '400', marginBottom: 10 }}>
            Choose Your Location
          </Text>

          <RNPickerSelect
            onValueChange={handleSelection}
            placeholder={{ label: 'Select your location...', value: null }}
            items={[
              { label: 'Hyderabad', value: 'Hyderabad' },
              { label: 'Telangana', value: 'Telangana' },
            ]}
            style={pickerSelectStyles}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default LocationSelect;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.white,
  },
  ViewDesign: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: Colors.txtHeader,
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  logo: { width: 140, height: 140, marginBottom: 20, resizeMode: 'contain' },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  bubble: {
    position: 'absolute',
    top: -28,
    backgroundColor: '#207ABF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  bubbleText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },

  addressBox: {
    width: '100%',
    minHeight: 130,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  addressLabel: {
    fontSize: 16,
    color: Colors.txtHeader,
    fontWeight: '600',
    marginBottom: 5,
    textAlign: 'center',
  },
  addressText: {
    fontSize: 14,
    color: Colors.lightgray,
    lineHeight: 20,
    textAlign: 'center',
  },
  btnPrimary: {
    backgroundColor: Colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  manualLocation: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '500',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  modal: { justifyContent: 'flex-end', margin: 0 },
  modalContent: {
    backgroundColor: Colors.white,
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
});

const pickerSelectStyles = {
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    color: 'black',
    paddingRight: 30,
  },
  inputAndroid: {
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    color: 'black',
    paddingRight: 30,
  },
};
