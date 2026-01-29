import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Image,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../../styles/colors';
import axios from 'axios';
import { BusinessListing } from '../../models/BusinessListing';
import { Dimensions } from 'react-native';
import { BASE_URL, ENDPOINTS } from '../../api/api';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import HomeBanners from '../../components/HomeBanners';

type Props = {
  navigation: any;
};

const AtSalonScreen: React.FC<Props> = ({ navigation }) => {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [userLat, setLat] = useState<string | null>(null);
  const [userLong, setLong] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  // near Salone Card Design
  const screenWidth = Dimensions.get('window').width;
  const cardWidth = (screenWidth - 45) / 2;
  const [nearbySalons, setNearbySalons] = useState<BusinessListing[]>([]);

  //lat
  useEffect(() => {
    const loadLocation = async () => {
      const token = await StorageService.getItem(StorageKeys.UserTokenAccess);
      const lat = await StorageService.getItem(StorageKeys.C_Latitude);
      const lng = await StorageService.getItem(StorageKeys.C_Longitude);

      setUserToken(token);
      setLat(lat);
      setLong(lng);
    };
    loadLocation();
  }, []);

  //salone list
  const fetchData = useCallback(async () => {

    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/near-by-saloons/`, {
        params: {
          category_id: 1,
          lat: userLat,
          lng: userLong,
        },
        headers: {
          Accept: 'application/json',
        },
      });

      console.log('API Response:', res.data);

      const filtered = res.data.results.filter(
        (item: any) => item.bus_category === 1,
      );

      const mapped = filtered.map((item: any) => new BusinessListing(item));

      setNearbySalons(mapped);
    } catch (e) {
      if (axios.isAxiosError(e)) {
        //   console.log('Axios error:', {
        //     message: e.message,
        //     status: e.response?.status,
        //     data: e.response?.data,
        //   });
        //   Alert.alert('Error', e.response?.data?.message || e.message);
        // } else if (e instanceof Error) {
        //   Alert.alert('Error', e.message);
        // } else {
        //   Alert.alert('Error', 'Unknown error occurred');
      }
    } finally {
      setLoading(false);
    }
  }, [userLat, userLong]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  if (loading) {
    return (
      <View style={styles.serviceCenter}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgcolor }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 0 }}
      >
        {/* Search Bar */}
        <TouchableOpacity
          style={styles.seachCard}
          onPress={() => navigation.navigate('SearchSalonScreen')}
        >
          <Image
            source={require('../../assets/images/search.png')}
            style={styles.searchIcon}
          />
          <Text
            style={{
              marginLeft: 5,
              flex: 1,
              fontSize: 15,
            }}
          >
            Search
          </Text>
        </TouchableOpacity>

        {/* My Bookings */}
        <TouchableOpacity
          style={styles.bookingCard}
          onPress={() => navigation.navigate('BookingScreen')}
        >
          <Image
            source={require('../../assets/images/selectbooking.png')}
            style={styles.bookingIcon}
          />
          <Text
            style={{
              marginLeft: 5,
              flex: 1,
              fontSize: 15,
              color: colors.primary,
            }}
          >
            My Bookings
          </Text>
          <Image
            source={require('../../assets/images/rightarrow.png')}
            style={{ width: 15, height: 15, marginEnd: 10 }}
          />
        </TouchableOpacity>

        {/* Home Banners */}
        <HomeBanners categoryId="1" />

        {/* Nearby Salons */}
        <View
          style={{
            marginTop: 20,
            paddingHorizontal: 15,
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          {/* Left line */}
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: '#ccc',
            }}
          />

          {/* Title */}
          <Text
            style={{
              fontSize: 15,
              fontWeight: '500',
              color: '#333',
              marginHorizontal: 10,
            }}
          >
            Nearby Saloons
          </Text>

          {/* Right line */}
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: '#ccc',
            }}
          />
        </View>

        <FlatList
          data={nearbySalons}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={{
            justifyContent: 'space-between',
            marginBottom: 15,
          }}
          contentContainerStyle={{
            paddingHorizontal: 15,
            paddingTop: 10,
            paddingBottom: 10, // ✅ Add controlled bottom padding
          }}
          ListFooterComponent={<View style={{ height: 20 }} />}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', marginTop: 20, color: 'gray' }}>
              No nearby salons available
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={{
                width: cardWidth,
                borderRadius: 10,
                elevation: 1,
                overflow: 'hidden',
                backgroundColor: 'lightgray',
              }}
              onPress={() =>
                navigation.navigate('SaloonesDetailsScreen', {
                  SaloonID: item.id,
                  categoryId: '1',
                })
              }
            >
              <Image
                source={{
                  uri: item.business_gallery?.[0]?.image
                    ? ENDPOINTS.ImageURL + item.business_gallery[0].image
                    : 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500',
                }}
                style={{ width: '100%', aspectRatio: 16 / 9 }}
                resizeMode="cover"
              />

              {/* Add container below the image for title and address */}
              <View style={{ padding: 10, backgroundColor: colors.white }}>
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '500',
                    color: colors.black,
                  }}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {item.title}
                </Text>

                <Text style={styles.gender}>{item.gender}</Text>

                <View
                  style={{
                    marginTop: 4,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Image
                    source={require('../../assets/images/addressic.png')}
                    style={styles.imgcard}
                  />
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '400',
                      color: colors.txtHeader,
                      flexShrink: 1, // ✅ allow text to shrink if needed
                      flexGrow: 1,
                      flexBasis: 0,
                    }}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {item.address_line1}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      </ScrollView>
    </View>
  );
};

export default AtSalonScreen;

const styles = StyleSheet.create({
  serviceCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bgcolor,
  },
  seachCard: {
    height: 45,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
    marginBottom: 15,
    marginTop: 10,
    backgroundColor: colors.white,
    borderRadius: 10,
    elevation: 1, // Android shadow
  },
  searchIcon: {
    height: 20,
    width: 20,
    marginLeft: 15,
    tintColor: colors.lightgray,
  },
  bookingCard: {
    height: 45,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
    marginBottom: 15,
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  bookingIcon: {
    height: 20,
    width: 20,
    marginLeft: 15,
    tintColor: colors.primary,
  },
  gender: {
    alignSelf: 'flex-start',
    fontSize: 14,
    fontWeight: '300',
    color: colors.txtHeader,
    marginTop: 1,
    marginBottom: 1,
  },
  imgcard: {
    height: 15,
    width: 15,
    marginEnd: 5,
    tintColor: colors.txtHeader,
  },

  titleOverlay: {
    position: 'absolute',
    bottom: 35,
    left: 10,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  addressOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    fontSize: 12,
    color: '#fff',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  loaderContainer: {
    flex: 1,
    marginTop: 50,
  },
});
