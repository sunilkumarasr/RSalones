import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Image,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import colors from '../../styles/colors';
import axios from 'axios';
import { BusinessListing } from '../../models/BusinessListing';
import { Dimensions } from 'react-native';
import { BASE_URL, ENDPOINTS } from '../../api/api';
import HomeBanners from '../../components/HomeBanners';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';

type Props = {
  navigation: any;
};

const HairExtensionsScreen: React.FC<Props> = ({ navigation }) => {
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
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/near-by-saloons/`, {
          params: {
            category_id: 4,
            lat: userLat,
            lng: userLong,
          },
          headers: {
            Accept: 'application/json',
          },
        });
        console.log('API raw data:', res.data); // <-- ✅ add this

        //bus_category = 4
        const filtered = res.data.results.filter(
          (item: any) => item.bus_category === 4,
        );
        // Map filtered items to your BusinessListing model
        const mapped = filtered.map((item: any) => new BusinessListing(item));

        setNearbySalons(mapped);
      } catch (e) {
        console.error('Failed to fetch:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userLat, userLong]);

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
          onPress={() => navigation.navigate('SearchHairExtensionsScreen')}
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

        {/* Home Banners */}
        <HomeBanners categoryId="4" />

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
            Nearby Salons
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
              No nearby Hair Extensions available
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
                  categoryId: '4',
                })
              }
            >
              <Image
                source={{
                  uri: item.business_gallery?.[0]?.image
                    ? ENDPOINTS.ImageURL + item.business_gallery[0].image
                    : 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500',
                }}
                style={{ width: '100%', height: 120 }}
                resizeMode="stretch"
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

export default HairExtensionsScreen;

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
});
