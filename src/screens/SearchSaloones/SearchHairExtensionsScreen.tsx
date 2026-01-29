import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/types'; // adjust path based on your project
import colors from '../../styles/colors';
import axios from 'axios';
import { BASE_URL, ENDPOINTS } from '../../api/api';
import { BusinessListing } from '../../models/BusinessListing';
import { Dimensions } from 'react-native';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'SaloonesDetailsScreen'
>;

const SearchHairExtensionsScreen = () => {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [userLat, setLat] = useState<string | null>(null);
  const [userLong, setLong] = useState<string | null>(null);

  // status bar
  useEffect(() => {
    // show status bar
    StatusBar.setHidden(false);
  }, []);

  // near Salone Card Design
  const screenWidth = Dimensions.get('window').width;
  const cardWidth = (screenWidth - 45) / 2;
  const navigation = useNavigation<NavigationProp>();

  const [searchText, setSearchText] = useState('');
  const [allSalons, setAllSalons] = useState<BusinessListing[]>([]);
  const [filteredSalons, setFilteredSalons] = useState<BusinessListing[]>([]);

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

  useEffect(() => {
    const fetchSalons = async () => {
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

      console.log('API Response:', res.data);

      //bus_category = 4
      const filtered = res.data.results.filter(
        (item: any) => item.bus_category === 4,
      );
      // Map filtered items to your BusinessListing model
      const mapped = filtered.map((item: any) => new BusinessListing(item));

      setAllSalons(mapped);
    };

    fetchSalons();
  }, [userLat, userLong]);

  useEffect(() => {
    if (!searchText) {
      // 👉 When there's no search text, show all salons
      setFilteredSalons(allSalons);
      return;
    }

    const filtered = allSalons.filter(item =>
      item.title?.toLowerCase().includes(searchText.toLowerCase()),
    );

    setFilteredSalons(filtered);
  }, [searchText, allSalons]);

  // 👇 after change show list Filter salons when searchText changes
  // useEffect(() => {
  //   if (!searchText) {
  //     setFilteredSalons([]); // Clear filtered list when search is empty
  //     return;
  //   }

  //   const filtered = allSalons.filter(item =>
  //     item.title?.toLowerCase().includes(searchText.toLowerCase()),
  //   );

  //   setFilteredSalons(filtered);
  // }, [searchText, allSalons]);

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgcolor }}>
        {/* 👇 Show the status bar */}
        <StatusBar
          translucent={false}
          backgroundColor={colors.bgcolor}
          barStyle="dark-content"
        />

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            marginStart: 15,
            marginBottom: 15,
            marginTop: 15,
            flexDirection: 'row',
          }}
        >
          <Image
            source={require('../../assets/images/backarrow.png')}
            style={{ height: 20, width: 25, tintColor: colors.txtHeader }}
          />
          <Text
            style={{
              color: colors.txtHeader,
              fontSize: 18,
              marginLeft: 8,
            }}
          >
            Hair Extensions
          </Text>
        </TouchableOpacity>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Search Bar */}
            <View style={styles.searchCard}>
              <Image
                source={require('../../assets/images/search.png')}
                style={styles.searchIcon}
              />
              <TextInput
                placeholder="Search"
                value={searchText}
                onChangeText={setSearchText}
                style={styles.textInput}
              />
            </View>

            {/* Nearby Salons */}
            <FlatList
              data={filteredSalons}
              keyExtractor={item => item.id.toString()}
              numColumns={2}
              columnWrapperStyle={{
                justifyContent: 'space-between',
                marginBottom: 15,
                marginTop: 15,
              }}
              contentContainerStyle={{ paddingHorizontal: 15, paddingTop: 10 }}
              ListEmptyComponent={
                <Text
                  style={{
                    textAlign: 'center',
                    marginTop: 20,
                    color: 'gray',
                    fontSize: 16,
                  }}
                >
                  No nearby salons available
                </Text>
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('SaloonesDetailsScreen', {
                      SaloonID: item.id.toString(),
                      categoryId: '4',
                    })
                  }
                >
                  <View
                    style={{
                      width: cardWidth,
                      borderRadius: 10,
                      overflow: 'hidden',
                      backgroundColor: '#f0f0f0',
                    }}
                  >
                    <Image
                      source={{
                        uri: item.business_gallery?.[0]?.image
                          ? ENDPOINTS.ImageURL + item.business_gallery[0].image
                          : 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500',
                      }}
                      style={{ width: '100%', height: 150 }}
                      resizeMode="cover"
                    />
                    <Text style={styles.titleOverlay}>{item.title}</Text>
                    <Text style={styles.addressOverlay}>
                      {item.address_line1}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

export default SearchHairExtensionsScreen;

const styles = StyleSheet.create({
  searchCard: {
    height: 45,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
    backgroundColor: colors.white,
    borderRadius: 10,
    elevation: 5,
    marginTop: 10,
    paddingHorizontal: 10,
  },
  searchIcon: {
    height: 20,
    width: 20,
    tintColor: colors.lightgray,
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 5,
  },
  titleOverlay: {
    position: 'absolute',
    bottom: 30,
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
