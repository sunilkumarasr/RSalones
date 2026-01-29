import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  ListRenderItem,
  StatusBar,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Colors from '../styles/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/native';
import { BASE_URL, ENDPOINTS } from '../api/api';
import axios from 'axios';
import { BusinessListing } from '../models/BusinessListing';
import { RatingSaloneList } from '../models/RatingSaloneList';
import { BusinessGalleryItem } from '../models/BusinessGalleryItem';
import { SeviceListing } from '../models/SeviceListing';
import AutoScrollImagesSalone from '../components/AutoScrollImagesSalone';
import StorageService from '../utils/StorageService';
import StorageKeys from '../utils/StorageKeys';
import { TimingItem } from '../models/TimingItem';

type Props = {
  navigation: any;
  route: RouteProp<
    { params: { SaloonID: string; categoryId: string } },
    'params'
  >;
};

const SaloonesDetailsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { SaloonID, categoryId } = route.params;
  const [userToken, setUserToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('Services');
  const [salonsDetails, setSalonsDetails] = useState<BusinessListing | null>(
    null,
  );
  const [showNoData, setShowNoData] = useState(0); // New state
  const [salonsServices, setsalonsServices] = useState<SeviceListing[]>([]);
  const [salonsGallery, setSalonsGallery] = useState<BusinessGalleryItem[]>([]);
  const [salonsRating, setSalonsRating] = useState<RatingSaloneList[]>([]);
  const [visibleTime, setVisibleTime] = useState(false);
  const [timings, setTimings] = useState<TimingItem[]>([]);
  const [todayTiming, setTodayTiming] = useState('00:00 AM - 00:00 PM');
  const [loading, setLoading] = useState(true);

  //Token
  useEffect(() => {
    const getUserTokenAccess = async () => {
      const savedTokenAccess = await StorageService.getItem(
        StorageKeys.UserTokenAccess,
      );
      setUserToken(savedTokenAccess);
    };
    getUserTokenAccess();
  }, []);

  //Salone details
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(
          `${BASE_URL}/${ENDPOINTS.SALONE_DETAILS}${SaloonID}`,
        );
        console.log('API raw data:', res.data);

        if (!res.data) {
          setShowNoData(1); // No data received
        } else {
          const mapped = new BusinessListing(res.data);
          setSalonsDetails(mapped);
          setShowNoData(2);
        }
      } catch (e) {
        console.error('Failed to fetch:', e);
        setShowNoData(1);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [SaloonID]);

  //service
  useEffect(() => {
    if (!userToken) return;
    const fetchData = async () => {
      try {
        const url = `${BASE_URL}/${ENDPOINTS.SALONE_SERVICE}/${SaloonID}/${
          ENDPOINTS.SALONE_SERVICE_END + categoryId
        }`;

        console.log('Fetching:', url);

        const res = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${userToken}`,
            'Content-Type': 'application/json',
          },
        });

        console.log('API raw data:', res.data);

        // Handle multiple response formats safely
        const rawData = Array.isArray(res.data)
          ? res.data
          : res.data.results || res.data.data || [];

        const mapped = rawData.map(
          (it: any) =>
            new SeviceListing(
              it.buss_service__id,
              it.buss_service__service_name,
              it.buss_service__image,
            ),
        );

        setsalonsServices(mapped);
      } catch (e: any) {
        console.error('Failed to fetch:', e);
        Alert.alert('Error', `Failed to fetch services.\n${e?.message || ''}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [SaloonID, userToken, categoryId]);

  //Gallery
  useEffect(() => {
    if (!userToken || !SaloonID) return;

    const fetchData = async () => {
      try {
        const url = `${BASE_URL}/${ENDPOINTS.SALONE_GALLERY}/${SaloonID}/`;
        console.log('Fetching:', url);

        const res = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${userToken}`,
            'Content-Type': 'application/json',
          },
        });

        console.log('API raw data:', res.data);

        const rawData: BusinessGalleryItem[] = Array.isArray(res.data)
          ? res.data
          : res.data.results || res.data.data || [];

        setSalonsGallery(rawData);
      } catch (e: any) {
        console.error('Failed to fetch:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [SaloonID, userToken]);

  //Reviews
  useEffect(() => {
    const fetchReviews = async () => {
      if (!userToken) return;

      try {
        const url = `${BASE_URL}/${ENDPOINTS.SALOONES_REVIEW_LIST}${SaloonID}/`;
        console.log('Fetching reviews from:', url);

        const res = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${userToken}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        });
        console.log('Reviews API response:', res.data);

        setSalonsRating(Array.isArray(res.data) ? res.data : []);
      } catch (e: any) {
        console.error(
          'Failed to fetch reviews:',
          e.response?.status,
          e.response?.data,
        );
      }
    };

    fetchReviews();
  }, [userToken, SaloonID]);

  //Time list
  useEffect(() => {
    const fetchTimings = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/${ENDPOINTS.SALOONES_BUSINESS_TIME}/${SaloonID}/`,
        );
        const data: TimingItem[] = await response.json();
        setTimings(data);

        // Get today's day
        const today = new Date()
          .toLocaleString('en-US', { weekday: 'short' })
          .toLowerCase(); // 'mon', 'tue' etc.
        const todayItem = data.find(item => item.day === today);

        if (todayItem && !todayItem.is_closed) {
          setTodayTiming(
            `${todayItem.open_time_data.time} - ${todayItem.close_time_data.time}`,
          );
        } else {
          setTodayTiming('Closed');
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchTimings();
  }, [SaloonID]);

  // loading finishes
  if (loading) {
    return (
      <View style={styles.serviceCenter}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  // service FlatLists
  const renderService: ListRenderItem<(typeof salonsServices)[0]> = ({
    item,
    index,
  }) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('ServiceScreen', {
          salonsDetails,
          selectedServiceIndex: index,
          categoryId,
        })
      }
      style={styles.cardService}
    >
      <View style={styles.cardCerviceContentService}>
        <Image
          source={{
            uri: item.buss_service__image
              ? ENDPOINTS.ImageURL + '/media/' + item.buss_service__image
              : 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500',
          }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.buss_service__service_name}
        </Text>
      </View>
    </TouchableOpacity>
  );

  //gallery
  const saloneGallery: ListRenderItem<BusinessGalleryItem> = ({
    item,
    index,
  }) => {
    const imageUrl = item?.image ? ENDPOINTS.ImageURL + item.image : null;
    if (!imageUrl) return null;

    const handlePress = () => {
      const imageArray =
        salonsGallery.map(g => ENDPOINTS.ImageURL + g.image) || [];

      navigation.navigate('ZoomImageGallery', {
        images: imageArray,
        startIndex: index,
      });
    };

    return (
      <TouchableOpacity style={styles.cardGalleryImage} onPress={handlePress}>
        <Image
          source={{ uri: imageUrl }}
          style={{ width: '100%', height: '100%', resizeMode: 'cover' }}
        />
      </TouchableOpacity>
    );
  };

  //Rating
  //Starts set
  const renderStars = (rating: number) => {
    const totalStars = 5;
    return (
      <View style={{ flexDirection: 'row' }}>
        {Array.from({ length: totalStars }).map((_, index) => (
          <Text
            key={index}
            style={{
              fontSize: 16,
              color: index < rating ? '#FFC107' : '#D3D3D3',
            }}
          >
            ★
          </Text>
        ))}
      </View>
    );
  };

  const saloneRatingsList: ListRenderItem<RatingSaloneList> = ({ item }) => {
    return (
      <View
        style={{
          backgroundColor: Colors.white,
          borderRadius: 10,
          padding: 12,
          marginBottom: 10,
          elevation: 2,
        }}
      >
        <Text style={{ fontSize: 15, color: Colors.black }}>
          {item.customer_name}
        </Text>

        {/* Stars + Rating */}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {renderStars(item.rating)}
          <Text style={{ marginLeft: 6, fontSize: 13, color: Colors.gray }}>
            ({item.rating}/5)
          </Text>
        </View>

        {/* Comment */}
        <Text style={{ marginTop: 6, color: Colors.gray }}>{item.comment}</Text>
      </View>
    );
  };

  // tab fields
  const getTabContent = () => {
    switch (activeTab) {
      case 'Services':
        if (salonsServices.length === 0) {
          return (
            <View style={styles.serviceCenter}>
              <Image
                source={require('../assets/images/no_data.png')}
                style={{
                  height: 100,
                  width: 100,
                  marginTop: 50,
                  marginBottom: 15,
                }}
              />
              <Text
                style={{
                  color: Colors.lightgraytoo,
                }}
              >
                No services found for this salone.
              </Text>
            </View>
          );
        }

        return (
          <FlatList
            data={salonsServices}
            keyExtractor={item => item.buss_service__id.toString()}
            renderItem={renderService}
            numColumns={3}
            columnWrapperStyle={styles.gridWrapperService}
            contentContainerStyle={styles.tabContent}
          />
        );
      case 'Gallery':
        if ((salonsGallery.length ?? 0) === 0) {
          return (
            <View style={styles.serviceCenter}>
              <Image
                source={require('../assets/images/no_gallerys.png')}
                style={{
                  height: 100,
                  width: 100,
                  marginTop: 50,
                  marginBottom: 15,
                }}
              />
              <Text
                style={{
                  color: Colors.lightgraytoo,
                }}
              >
                No gallery images for this salone.
              </Text>
            </View>
          );
        }

        return (
          <FlatList
            data={salonsGallery ?? []}
            keyExtractor={item => item.id.toString()}
            renderItem={saloneGallery}
            numColumns={3}
            columnWrapperStyle={styles.gridWrapper}
            contentContainerStyle={styles.tabContent}
          />
        );
      case 'About':
        return (
          <Text
            style={{
              marginHorizontal: 10,
              marginTop: 10,
              color: 'gray',
              fontSize: 14,
            }}
          >
            {salonsDetails?.description}
          </Text>
        );
      case 'Reviews':
        if (!salonsRating || salonsRating.length === 0) {
          return (
            <View style={styles.serviceCenter}>
              <Image
                source={require('../assets/images/no_reviews.png')}
                style={{
                  height: 100,
                  width: 100,
                  marginTop: 50,
                  marginBottom: 15,
                }}
              />
              <Text style={{ color: Colors.lightgraytoo }}>
                No reviews for this salone.
              </Text>
            </View>
          );
        }

        return (
          <FlatList
            key="reviews-list" // ⭐ IMPORTANT
            data={salonsRating}
            keyExtractor={item => item.id.toString()}
            renderItem={saloneRatingsList}
            contentContainerStyle={{
              paddingHorizontal: 12,
              paddingBottom: 20,
            }}
            showsVerticalScrollIndicator={false}
          />
        );

      default:
        return null;
    }
  };

  // After loading finishes
  function renderNoData() {
    return (
      <View style={styles.serviceCenter}>
        <Image
          source={require('../assets/images/empty_data.png')}
          style={styles.NoDataimgcard}
        />
        <Text style={{ fontSize: 18, color: Colors.lightgray }}>
          No data available
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('BottomTabs')}>
          <LinearGradient
            colors={[
              Colors.gridsidecolor,
              Colors.primary,
              Colors.gridsidecolor,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Go to Dashboard</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }

  if (showNoData === 1) {
    return renderNoData();
  } else if (showNoData === 2) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
        {/* Transparent Status Bar */}
        <StatusBar
          translucent
          backgroundColor="transparent"
          barStyle="dark-content"
        />
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Image
              source={require('../assets/images/backarrow.png')}
              style={{
                height: 15,
                width: 15,
              }}
            />
          </TouchableOpacity>
          {/* <View style={styles.topRightIcons}>
          <TouchableOpacity style={styles.iconBtn}>
            <Image
              source={require('../assets/images/wishlist.png')}
              style={styles.imgcard}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Image
              source={require('../assets/images/share.png')}
              style={styles.imgcard}
            />
          </TouchableOpacity>
        </View> */}
        </View>

        <ScrollView>
          <View style={styles.container}>
            {/* Top Image */}
            {salonsDetails && salonsGallery.length > 0 ? (
              <AutoScrollImagesSalone
                images={salonsGallery}
                interval={3000}
                height={220}
              />
            ) : (
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=500',
                }}
                style={styles.headerImage}
                resizeMode="cover"
              />
            )}

            {/* Info Section */}
            <View style={styles.infoContainer}>
              <Text style={styles.title}>{salonsDetails?.title}</Text>

              <Text style={styles.gender}>{salonsDetails?.gender}</Text>

              <View style={styles.row}>
                <Text style={styles.rating}>⭐ 4.9 (286)</Text>

                <View style={styles.rightRow}>
                  <TouchableOpacity onPress={() => setVisibleTime(true)}>
                    <View style={styles.rightRow}>
                      <Image
                        source={require('../assets/images/timeic.png')}
                        style={styles.imgcard}
                      />
                      <Text style={styles.time}>{todayTiming}</Text>
                    </View>
                  </TouchableOpacity>

                  <Text style={styles.priceRange}> ₹100 - ₹1000</Text>
                </View>
              </View>

              <View style={styles.adressview}>
                <Image
                  source={require('../assets/images/addressic.png')}
                  style={styles.imgcard}
                />
                <Text style={styles.address} numberOfLines={2}>
                  {salonsDetails?.address_line1 + ', ' + salonsDetails?.city}
                </Text>
              </View>
            </View>
            {/* Tabs */}
            <View style={styles.tabs}>
              {['Services', 'Gallery', 'About', 'Reviews'].map(tab => (
                <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)}>
                  <Text
                    style={[styles.tab, activeTab === tab && styles.activeTab]}
                  >
                    {tab}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {/* Tab Content */}
            <View style={{ flex: 1 }}>{getTabContent()}</View>
          </View>
        </ScrollView>

        <Modal
          visible={visibleTime}
          transparent
          animationType="slide"
          onRequestClose={() => setVisibleTime(false)}
        >
          <View style={styles.overlay}>
            <View style={styles.bottomSheet}>
              <Text style={styles.timetitle}>Business Timings</Text>

              {loading ? (
                <ActivityIndicator size="large" />
              ) : (
                <FlatList
                  data={timings}
                  keyExtractor={item => item.id.toString()}
                  renderItem={({ item }) => {
                    const today = new Date()
                      .toLocaleString('en-US', { weekday: 'short' })
                      .toLowerCase();
                    const isToday = item.day === today;

                    return (
                      <View
                        style={[
                          styles.timerow,
                          isToday && {
                            backgroundColor: Colors.lightblue,
                            borderRadius: 8,
                            padding: 8,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.day,
                            isToday && { color: Colors.black, fontWeight: '400' },
                          ]}
                        >
                          {item.day.toUpperCase()}
                        </Text>

                        <Text
                          style={[
                            styles.timeText,
                            isToday && { color: Colors.black, fontWeight: '400' },
                          ]}
                        >
                          {item.is_closed
                            ? 'Closed'
                            : `${item.open_time_data.time} - ${item.close_time_data.time}`}
                        </Text>
                      </View>
                    );
                  }}
                />
              )}

              <TouchableOpacity onPress={() => setVisibleTime(false)}>
                <Text style={styles.close}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }
};

export default SaloonesDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  serviceCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  header: {
    position: 'absolute',
    top: 60, // adjust based on StatusBar
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  headerImage: {
    width: '100%',
    height: 220, // or remove and use aspectRatio
    borderRadius: 10,
  },
  backButton: {
    height: 35,
    width: 35,
    position: 'absolute',
    left: 15,
    backgroundColor: Colors.white,
    borderRadius: 50,
    padding: 8,
    elevation: 2,
  },
  topRightIcons: {
    position: 'absolute',
    flexDirection: 'row',
    right: 15,
    top: 15,
    marginTop: 18,
  },
  iconBtn: {
    height: 35,
    width: 35,
    backgroundColor: Colors.white,
    borderRadius: 50,
    padding: 8,
    marginLeft: 8,
    elevation: 2,
  },
  infoContainer: { padding: 15 },
  title: { fontSize: 18, fontWeight: 'bold', color: Colors.black },
  gender: {
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: Colors.input_box_color_edge,
    fontSize: 15,
    fontWeight: '500',
    color: Colors.white,
    borderRadius: 10,
    padding: 8,
  },
  adressview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },

  address: { marginLeft: 10, fontSize: 14, color: Colors.gray, marginTop: 3 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // ⭐ instead of space-around
    marginTop: 10,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 13,
    color: Colors.black,
  },
  comment: {
    fontSize: 14,
    color: Colors.black,
  },
  time: {
    marginLeft: 4,
    fontSize: 12,
    color: Colors.black,
  },
  priceRange: { marginLeft: 8, fontSize: 12, color: Colors.black },

  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: Colors.bgcolor,
  },
  tab: { fontSize: 14, color: Colors.gray },
  activeTab: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.primary,
    borderBottomWidth: 2,
    borderColor: Colors.primary,
    paddingBottom: 4,
  },
  tabContent: {
    paddingHorizontal: 10,
    paddingBottom: 20,
  },
  gridWrapper: {
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  gridWrapperService: {
    justifyContent: 'flex-start',
  },
  cardService: {
    flex: 1 / 3, // this ensures equal width columns
    margin: 5,
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 15,
    overflow: 'hidden',
  },
  cardCerviceContentService: {
    alignItems: 'center',
  },
  card: {
    flex: 1 / 3,
    margin: 5,
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 10,
    overflow: 'hidden',
  },
  cardCerviceContent: {
    alignItems: 'center',
  },
  cardImage: {
    width: '100%',
    aspectRatio: 10 / 9,
  },
  cardTitle: {
    width: '100%',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 5,
    color: Colors.black,
  },
  cardGalleryImage: {
    flex: 1 / 3, // ✅ ensures each image takes 1/3 width of row
    aspectRatio: 1, // ✅ keeps square shape automatically
    marginHorizontal: 5,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#f2f2f2',
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  addBtn: {
    backgroundColor: Colors.primary,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    padding: 2,
  },
  plus: {
    fontSize: 15,
    color: Colors.white,
    fontWeight: 'bold',
    alignSelf: 'center',
    marginLeft: 5,
    marginRight: 5,
  },
  portfolioImg: {
    width: '47%',
    height: 120,
    borderRadius: 10,
    marginBottom: 15,
  },
  imgcard: {
    height: 15,
    width: 15,
  },
  NoDataimgcard: {
    height: 150,
    width: 150,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 8,
    marginTop: 8,
    width: '90%',
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: '60%',
  },
  timetitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  timerow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderColor: '#ddd',
  },
  day: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  timeText: {
    fontSize: 14,
    color: '#555',
  },
  close: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    marginBottom: 8,
    marginTop: 8,
    textAlign: 'center',
    paddingVertical: 14,
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
