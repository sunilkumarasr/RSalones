import React, { useEffect, useState, useCallback } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  Image,
  StatusBar,
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  BackHandler,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../styles/colors';
import StorageService from '../utils/StorageService';
import StorageKeys from '../utils/StorageKeys';
import { BASE_URL, ENDPOINTS } from '../api/api';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';

// Screens
import ClinicScreen from './Fragments/ClinicScreen';
import AtSalonScreen from './Fragments/AtSalonScreen';
import AtHomeScreen from './Fragments/SpaScreen';
import HairExtensionsScreen from '../screens/Fragments/HairExtensionsScreen';
import ProductsScreen from '../screens/Fragments/ProductsScreen';

export type BottomTabParamList = {
  Saloon: undefined;
  Spa: undefined;
  Clinics: undefined;
  Hair: undefined;
  Products: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

type Props = {
  navigation: any;
};

const BottomTabs: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  const [name, setName] = useState<string | null>(null);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [LocationName, setLocationName] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);

  // User name
  const getUserName = useCallback(async () => {
    const savedName = await StorageService.getItem(StorageKeys.UserName);
    setName(savedName);
  }, []);

  // Token
  const getUserToken = useCallback(async () => {
    const saved = await StorageService.getItem(StorageKeys.UserTokenAccess);
    setUserToken(saved);
  }, []);

  // Location
  const getLocation = useCallback(async () => {
    const savedLoc = await StorageService.getItem(StorageKeys.LocationName);
    setLocationName(savedLoc);
  }, []);

  // Cart Count
  const fetchCartItems = useCallback(async () => {
    if (!userToken) return;
    try {
      const res = await axios.get(
        `${BASE_URL}/${ENDPOINTS.GET_CART_ITEMS_LIST}/`,
        {
          headers: { Authorization: `Bearer ${userToken}` },
        },
      );
      const items = res.data || [];
      setCartCount(items.length || 0);
    } catch (error) {
      console.error('Failed to fetch cart items:', error);
    }
  }, [userToken]);

  // Exit App Alert
  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        Alert.alert('Exit', 'Do you want to exit the app?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'YES', onPress: () => BackHandler.exitApp() },
        ]);
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );

      return () => backHandler.remove();
    }, []),
  );

  useEffect(() => {
    StatusBar.setHidden(false);
  }, []);

  useEffect(() => {
    StorageService.setItem(StorageKeys.UserLogin, 'yes');
  }, []);

  useFocusEffect(
    useCallback(() => {
      getUserName();
      getUserToken();
      getLocation();
      fetchCartItems();
    }, [getUserName, getUserToken, getLocation, fetchCartItems]),
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgcolor }}
    edges={['top']}>
      {/* STATUS BAR */}
      <StatusBar backgroundColor={colors.bgcolor} barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.headerContainer}>
        <TouchableOpacity>
          <Image
            source={require('../assets/images/applogoround.png')}
            style={styles.LogoIcon}
          />
        </TouchableOpacity>

        <View style={styles.nameLocationContainer}>
          <Text style={styles.userName}>{name ? `${name},` : ''}</Text>

          <TouchableOpacity
            style={styles.locationRow}
            onPress={() =>
              navigation.navigate('MapLocationScreen', { statusCheck: '1' })
            }
          >
            <Text style={styles.locationText} numberOfLines={1}>
              {LocationName}
            </Text>
            <Image
              source={require('../assets/images/bottomarrow.png')}
              style={styles.locationArrow}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('CartScreen')}
          style={styles.cartContainer}
        >
          <Image
            source={require('../assets/images/cart.png')}
            style={styles.cartIcon}
          />
          {cartCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('MyProfile')}>
          <Image
            source={require('../assets/images/userProfile.png')}
            style={styles.profileIcon}
          />
        </TouchableOpacity>
      </View>

      {/* BOTTOM TABS */}
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused }) => {
            let icon;
            if (route.name === 'Saloon') {
              icon = focused
                ? require('../assets/images/selectsalon.png')
                : require('../assets/images/salon.png');
            } else if (route.name === 'Spa') {
              icon = focused
                ? require('../assets/images/selectspa.png')
                : require('../assets/images/unselectspa.png');
            } else if (route.name === 'Clinics') {
              icon = focused
                ? require('../assets/images/selectclinics.png')
                : require('../assets/images/unselectclinice.png');
            } else if (route.name === 'Hair') {
              icon = focused
                ? require('../assets/images/selecthairextenstion.png')
                : require('../assets/images/hairextenstion.png');
            } else {
              icon = focused
                ? require('../assets/images/selectedshopping.png')
                : require('../assets/images/shopping.png');
            }

            return (
              <Image
                source={icon}
                style={{
                  width: focused ? 25 : 22,
                  height: focused ? 25 : 22,
                }}
              />
            );
          },
          tabBarLabelStyle: { fontSize: 11 },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.gray,
          tabBarStyle: {
            height: 56 + insets.bottom,
            paddingBottom: insets.bottom,
            paddingTop: 4,
          },
        })}
      >
        <Tab.Screen name="Saloon" component={AtSalonScreen} />
        <Tab.Screen name="Spa" component={AtHomeScreen} />
        <Tab.Screen name="Clinics" component={ClinicScreen} />
        <Tab.Screen name="Hair" component={HairExtensionsScreen} />
        <Tab.Screen name="Products" component={ProductsScreen} />
      </Tab.Navigator>
    </SafeAreaView>
  );
};

export default BottomTabs;

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  LogoIcon: { width: 40, height: 40 },
  profileIcon: { width: 30, height: 30, borderRadius: 18, marginLeft: 15 },
  nameLocationContainer: { flex: 1, marginHorizontal: 10 },
  userName: { fontSize: 13, color: colors.gray },
  locationRow: { flexDirection: 'row', alignItems: 'center' },
  locationText: { fontSize: 14, fontWeight: '500', flexShrink: 1 },
  locationArrow: { width: 10, height: 15, marginLeft: 5 },
  cartContainer: { position: 'relative' },
  cartIcon: { width: 25, height: 25 },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.green,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
});
