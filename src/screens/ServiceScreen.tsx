// ✅ ServiceScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  StatusBar,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/native';
import colors from '../styles/colors';
import { BASE_URL, ENDPOINTS } from '../api/api';
import axios from 'axios';
import { SeviceListing } from '../models/SeviceListing';
import { ServiceBasedSubItemsListing } from '../models/ServiceBasedItems/ServiceBasedSubItemsListing';
import StorageService from '../utils/StorageService';
import StorageKeys from '../utils/StorageKeys';
import Snackbar from 'react-native-snackbar';

type ServiceScreenRouteParams = {
  salonsDetails: any;
  selectedServiceIndex?: number;
  categoryId: string;
};

type Props = {
  navigation: any;
  route: RouteProp<{ params: ServiceScreenRouteParams }, 'params'>;
};

const ServiceScreen: React.FC<Props> = ({ route, navigation }) => {
  const { salonsDetails, selectedServiceIndex, categoryId } = route.params;
  const [userToken, setUserToken] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [cartSalooneID, setCartSalooneID] = useState<number[]>([]);
  const [cartUpdated, setCartUpdated] = useState(false);
  // 🎯 Auto-select in sidebar item
  const [selectedIndex, setSelectedIndex] = useState<number>(
    selectedServiceIndex ?? 0,
  );
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [salonsServices, setSalonsServices] = useState<SeviceListing[]>([]);
  const [salonsServicesID, setSalonsServicesID] = useState('');
  const [salonsServicesBasedSubItems, setSalonsServicesBasedSubItems] =
    useState<ServiceBasedSubItemsListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSubSubServices, setLoadingSubSubServices] = useState(false);
  const [subSubServicesData, setSubSubServicesData] = useState<{
    [key: string]: any[];
  }>({});

  const [subSubServicesselectedItem, setSubSubServicesSelectedItem] =
    useState<any>(null);
  const [subSubSubServicesselectedItem, setSubSubSubServicesSelectedItem] =
    useState<any>(null);
  const [subSubSubServicesPopUp, setSubSubSubServicesPopUp] = useState(false);
  const [subSubServiceId, setSubSubServiceId] = useState<number | null>(null);
  const [subServiceId, setSubServiceId] = useState<number | null>(null);
  const [subSubSubServicesData, setSubSubSubServicesData] = useState<any[]>([]);

  //Fetch User Token
  useEffect(() => {
    const getUserTokenAccess = async () => {
      const savedTokenAccess = await StorageService.getItem(
        StorageKeys.UserTokenAccess,
      );
      setUserToken(savedTokenAccess);
    };
    getUserTokenAccess();
  }, []);

  //Fetch Main Services
  useEffect(() => {
    const fetchData = async () => {
      if (!userToken) return;

      try {
        const url = `${BASE_URL}/${ENDPOINTS.SALONE_SERVICE}/${
          salonsDetails.id
        }/${ENDPOINTS.SALONE_SERVICE_END + categoryId}`;
        console.log('Fetching services:', url);

        const res = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${userToken}`,
            'Content-Type': 'application/json',
          },
        });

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

        setSalonsServices(mapped);
      } catch (e: any) {
        console.error('Failed to fetch services:', e);
        Alert.alert('Error', 'Failed to fetch services.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [salonsDetails.id, userToken, categoryId]);

  //Update Selected Service ID
  useEffect(() => {
    if (salonsServices[selectedIndex]) {
      setSalonsServicesID(salonsServices[selectedIndex].buss_service__id);
    }
  }, [selectedIndex, salonsServices]);

  //Sub Services (Based on Selected Service)
  useEffect(() => {
    const fetchSubItems = async () => {
      if (!userToken || !salonsDetails?.id || !salonsServicesID) return;

      try {
        const url = `${BASE_URL}/${ENDPOINTS.SALONE_SERVICE_SUB_ITEMS}/${
          salonsDetails.id
        }/${ENDPOINTS.SALONE_SERVICE_ITEMS_END}${salonsServicesID}${
          ENDPOINTS.SALONE_SERVICE_ITEMS_END2 + categoryId
        }`;

        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${userToken}` },
        });

        const services: ServiceBasedSubItemsListing[] = (res.data || []).map(
          (item: any) => new ServiceBasedSubItemsListing(item),
        );

        setSalonsServicesBasedSubItems(services);
      } catch (e: any) {
        console.error('Fetch sub services error:', e);
      }
    };

    fetchSubItems();
  }, [salonsDetails?.id, salonsServicesID, userToken, categoryId]);

  //Cart Count
  useEffect(() => {
    const fetchCartItems = async () => {
      if (!userToken) return;
      try {
        const res = await axios.get(
          `${BASE_URL}/${ENDPOINTS.GET_CART_ITEMS_LIST}/`,
          {
            headers: { Authorization: `Bearer ${userToken}` },
          },
        );
        const items = res.data || [];

        // saloone ID for Cart

        if (items.length > 0) {
          const cartSID = items[0].business_listing;
          setCartSalooneID(cartSID);
        }

        setCartCount(items.length || 0);
      } catch (error) {
        console.error('Failed to fetch cart items:', error);
      }
    };
    fetchCartItems();
  }, [userToken, cartUpdated]);

  //radio button 0 index auto selection
  useEffect(() => {
    if (subSubSubServicesPopUp && subSubSubServicesData.length > 0) {
      setSubSubSubServicesSelectedItem(subSubSubServicesData[0]);
    }
  }, [subSubSubServicesPopUp, subSubSubServicesData]);

  //Sub-Sub-Services
  const toggleCategory = async (categoryName: string, categoryId: number) => {
    if (expandedCategory === categoryName) {
      setExpandedCategory(null);
      return;
    }

    setExpandedCategory(categoryName);

    try {
      setLoadingSubSubServices(true);
      const url = `${BASE_URL}/listing/${salonsDetails.id}/sub-sub-services/?sub_service=${categoryId}&service=${salonsServicesID}&category=1`;
      console.log('Fetching sub-sub-services:', url);

      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      const data = Array.isArray(res.data) ? res.data : [];
      setSubSubServicesData(prev => ({ ...prev, [categoryName]: data }));
    } catch (error: any) {
      console.log('Sub-sub-service fetch error:', error.message || error);
      Alert.alert('Error', 'Failed to load sub-sub-services');
    } finally {
      setLoadingSubSubServices(false);
    }
  };

  //sub Sub Sub services Bottom
  const fetchSubSubSubServices = async (
    subSubServiceIdParam?: number,
    subServiceIdParam?: number,
  ) => {
    try {
      const subSubId = subSubServiceIdParam ?? subSubServiceId;
      const subId = subServiceIdParam ?? subServiceId;

      if (!salonsDetails?.id || !subSubId || !subId || !salonsServicesID) {
        console.warn('Missing IDs for sub-sub-sub services');
        return;
      }

      const url = `${BASE_URL}/listing/${salonsDetails.id}/sub-sub-sub-services/?sub_sub_service=${subSubId}&sub_service=${subId}&service=${salonsServicesID}&category=1`;

      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      setSubSubSubServicesData(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Failed to fetch sub-sub-sub services', error);
      Alert.alert('Error', 'Failed to load services.');
    }
  };

  //Loading State
  if (loading) {
    return (
      <View style={styles.serviceCenter}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  //No Services Available
  if (!loading && salonsServices.length === 0) {
    return (
      <SafeAreaView style={styles.serviceCenter}>
        <Text>No services available for this salon.</Text>
      </SafeAreaView>
    );
  }

  //Render UI
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      {/* Header */}
      <View style={styles.headerContainer}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButtonContainer}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              source={require('../assets/images/backarrow.png')}
              style={styles.backIcon}
            />
            <Text style={styles.headerTitle}>{salonsDetails.title}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('CartScreen')}
          style={styles.cartContainer}
        >
          <Image
            source={require('../assets/images/cart.png')}
            style={styles.cartIcon}
          />

          <View style={[styles.badge, { backgroundColor: colors.green }]}>
            <Text style={styles.badgeText}>{cartCount}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Sidebar & Main Content */}
      <View style={styles.row}>
        {/* Sidebar */}
        <View style={styles.sidebar}>
          <FlatList
            data={salonsServices}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => {
              const isSelected = index === selectedIndex;
              return (
                <TouchableOpacity onPress={() => setSelectedIndex(index)}>
                  <View
                    style={[
                      styles.itemContainer,
                      isSelected && styles.selectedItem,
                    ]}
                  >
                    <Image
                      source={{
                        uri: item.buss_service__image
                          ? ENDPOINTS.ImageURL +
                            '/media/' +
                            item.buss_service__image
                          : 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500',
                      }}
                      style={styles.image}
                    />
                    <Text style={styles.itemText} numberOfLines={3}>
                      {item.buss_service__service_name}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </View>

        {/* Main Services Section */}
        <ScrollView style={styles.mainContent}>
          {salonsServicesBasedSubItems.map(category => (
            <View
              key={category.buss_sub_service__service_name}
              style={styles.categoryContainer}
            >
              <TouchableOpacity
                onPress={() =>
                  toggleCategory(
                    category.buss_sub_service__service_name,
                    category.buss_sub_service__id,
                  )
                }
                style={styles.categoryHeader}
              >
                <Text style={styles.categoryTitle}>
                  {category.buss_sub_service__service_name}
                </Text>
                <Text style={styles.expandIcon}>
                  {expandedCategory === category.buss_sub_service__service_name
                    ? '▲'
                    : '▼'}
                </Text>
              </TouchableOpacity>

              {/* Expanded Content */}
              {/* this condition expended and close  */}
              {/* expandedCategory === category.buss_sub_service__service_name */}
              {expandedCategory === category.buss_sub_service__service_name && (
                <>
                  {loadingSubSubServices ? (
                    <Text style={{ marginLeft: 16, color: 'gray' }}>
                      Loading...
                    </Text>
                  ) : subSubServicesData[
                      category.buss_sub_service__service_name
                    ]?.length > 0 ? (
                    subSubServicesData[
                      category.buss_sub_service__service_name
                    ].map((item, index) => (
                      <View key={index} style={styles.treatmentItem}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.treatmentTitle}>
                            {item.service_name}
                          </Text>
                          <Text style={styles.treatmentDesc} numberOfLines={2}>
                            {item.description}
                          </Text>

                          {item.sub_sub_sub_status ? (
                            <Text
                              style={{
                                fontSize: 11,
                                color: colors.blue,
                                fontWeight: '400',
                                marginTop: 2,
                              }}
                            >
                              {'customisable'}
                            </Text>
                          ) : (
                            <Text style={styles.customText}>
                              {"₹"+item.cost + " " + item.cost_label}
                            </Text>
                          )}
                          {/* <Text style={styles.customText}>
                            {item.cost_label || 'No cost info'}
                          </Text> */}
                        </View>

                        <TouchableOpacity
                          onPress={async () => {
                            if (!userToken) {
                              return Alert.alert(
                                'Error',
                                'User not authenticated!',
                              );
                            }

                            const payload = {
                              business_listing: salonsDetails.id,
                              service: salonsServicesID,
                              sub_service: category.buss_sub_service__id,
                              sub_sub_service: item.id,
                              sub_sub_sub_service: null,
                              cost: item.cost,
                              cost_label: item.cost_label || 'per session',
                              gender: 'male',
                            };

                            try {
                              if (item.cart_status) {
                                // 🗑️ REMOVE from cart
                                await axios.delete(
                                  `${BASE_URL}/${ENDPOINTS.DELETE_CART_ITEMS}/${item.cart_item_id}/`,
                                  {
                                    headers: {
                                      Authorization: `Bearer ${userToken}`,
                                    },
                                  },
                                );

                                // Update local state
                                setSubSubServicesData(prev => ({
                                  ...prev,
                                  [category.buss_sub_service__service_name]:
                                    prev[
                                      category.buss_sub_service__service_name
                                    ].map(subItem =>
                                      subItem.id === item.id
                                        ? { ...subItem, cart_status: false }
                                        : subItem,
                                    ),
                                }));

                                setCartUpdated(prev => !prev);
                                Snackbar.show({
                                  text: 'Service removed from cart',
                                  duration: Snackbar.LENGTH_SHORT,
                                  backgroundColor: colors.red,
                                });
                              } else if (item.sub_sub_sub_status) {
                                // bottom Popup Show
                                //ids set
                                setSubSubServiceId(item.id);
                                setSubServiceId(category.buss_sub_service__id);

                                // fetch using IDs directly
                                fetchSubSubSubServices(
                                  item.id,
                                  category.buss_sub_service__id,
                                );

                                //title set
                                setSubSubServicesSelectedItem(item);

                                //popup Open
                                setSubSubSubServicesPopUp(true);
                                return;
                              } else {
                                if (
                                  cartSalooneID === salonsDetails.id ||
                                  cartCount === 0
                                ) {
                                  // ➕ ADD to cart
                                  const response = await axios.post(
                                    `${BASE_URL}/${ENDPOINTS.ADD_TO_CART}`,
                                    payload,
                                    {
                                      headers: {
                                        Authorization: `Bearer ${userToken}`,
                                        'Content-Type': 'application/json',
                                      },
                                    },
                                  );

                                  //add cart response set to local
                                  const newCartItemId =
                                    response.data.cart_item.id;

                                  // Update local state
                                  setSubSubServicesData(prev => ({
                                    ...prev,
                                    [category.buss_sub_service__service_name]:
                                      prev[
                                        category.buss_sub_service__service_name
                                      ].map(subItem =>
                                        subItem.id === item.id
                                          ? {
                                              ...subItem,
                                              cart_status: true,
                                              cart_item_id: newCartItemId,
                                            }
                                          : subItem,
                                      ),
                                  }));

                                  // ✅ Trigger cart refresh
                                  setCartSalooneID([Number(salonsDetails.id)]);
                                  setCartUpdated(prev => !prev);
                                  Snackbar.show({
                                    text: 'Service added to cart successfully!',
                                    duration: Snackbar.LENGTH_SHORT,
                                    backgroundColor: colors.green,
                                  });
                                } else {
                                  // salon not match
                                  Snackbar.show({
                                    text: 'Cannot add service: different salon in cart!',
                                    duration: Snackbar.LENGTH_SHORT,
                                    backgroundColor: colors.red,
                                  });
                                }
                              }
                            } catch (error) {
                              Alert.alert('Error', 'Failed to update cart.');
                            }
                          }}
                        >
                          <Text
                            style={[
                              styles.addButton,
                              {
                                backgroundColor: item.cart_status
                                  ? colors.primary
                                  : colors.white,
                                color: item.cart_status
                                  ? colors.white
                                  : colors.black,
                                borderColor: item.cart_status
                                  ? colors.primary
                                  : colors.black,
                                borderWidth: 1,
                              },
                            ]}
                          >
                            {item.cart_status
                              ? 'Added'
                              : item.sub_sub_sub_status
                              ? 'Add +'
                              : 'Add'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ))
                  ) : (
                    <Text style={{ marginLeft: 16, color: 'gray' }}>
                      No sub-sub-services found.
                    </Text>
                  )}
                </>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      <Modal
        visible={subSubSubServicesPopUp}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSubSubSubServicesPopUp(false)}
      >
        {/* Outer touchable area */}
        <TouchableWithoutFeedback
          onPress={() => setSubSubSubServicesPopUp(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: 'flex-end',
              backgroundColor: 'rgba(0,0,0,0.5)',
            }}
          >
            {/* Inner modal content – prevents tap propagation */}
            <TouchableWithoutFeedback>
              <View
                style={{
                  backgroundColor: 'white',
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  padding: 20,
                }}
              >
                {/* Drag handle */}
                <View
                  style={{
                    backgroundColor: colors.lightgray,
                    width: 40,
                    height: 3,
                    borderRadius: 25,
                    alignSelf: 'center',
                  }}
                />

                {/* Title */}
                <Text
                  style={{ fontSize: 14, marginTop: 10, alignSelf: 'center' }}
                >
                  {subSubServicesselectedItem?.service_name}
                </Text>

                {/* List */}
                <FlatList
                  data={subSubSubServicesData}
                  keyExtractor={item =>
                    item.buss_sub_sub_sub_service__id.toString()
                  }
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingVertical: 10,
                      }}
                      onPress={() => setSubSubSubServicesSelectedItem(item)}
                    >
                      {/* Radio Button */}
                      <View
                        style={{
                          height: 20,
                          width: 20,
                          borderRadius: 10,
                          borderWidth: 2,
                          borderColor: colors.primary,
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginRight: 10,
                        }}
                      >
                        {subSubSubServicesselectedItem?.buss_sub_sub_sub_service__id ===
                          item.buss_sub_sub_sub_service__id && (
                          <View
                            style={{
                              height: 10,
                              width: 10,
                              borderRadius: 5,
                              backgroundColor: colors.primary,
                            }}
                          />
                        )}
                      </View>

                      <View>
                        <Text style={{ fontSize: 16 }}>
                          {item.buss_sub_sub_sub_service__service_name}
                        </Text>
                        <Text style={{ color: 'gray', fontSize: 14 }}>
                          {"₹"+item.cost}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  )}
                />

                {/* Add button */}
                <TouchableOpacity
                  onPress={async () => {
                    if (!subSubSubServicesselectedItem) {
                      return Alert.alert('Error', 'Select a service first');
                    }

                    // ✅ Check if salon matches cart
                    if (
                      cartSalooneID === salonsDetails.id ||
                      cartCount === 0
                    ) {
                      try {
                        const payload = {
                          business_listing: salonsDetails.id,
                          service: salonsServicesID,
                          sub_service: subServiceId,
                          sub_sub_service: subSubServiceId,
                          sub_sub_sub_service:
                            subSubSubServicesselectedItem.buss_sub_sub_sub_service__id,
                          cost: subSubSubServicesselectedItem.cost,
                          cost_label:
                            subSubSubServicesselectedItem.cost_label ||
                            'per session',
                          gender: subSubSubServicesselectedItem.gender,
                        };

                        const url = `${BASE_URL}/add-to-cart/`;

                        const res = await axios.post(url, payload, {
                          headers: {
                            Authorization: `Bearer ${userToken}`,
                            'Content-Type': 'application/json',
                          },
                        });

                        // Add cart_item_id from response
                        const newCartItemId: number = res.data.cart_item.id;

                        // Update list Added text and store cart_item_id
                        setSubSubServicesData(prev => {
                          const updated: typeof prev = { ...prev };
                          for (let key in updated) {
                            updated[key] = updated[key].map(item =>
                              item.id === subSubServiceId
                                ? {
                                    ...item,
                                    cart_status: true,
                                    cart_item_id: newCartItemId,
                                  }
                                : item,
                            );
                          }
                          return updated;
                        });

                        // ✅ Close modal
                        setSubSubSubServicesPopUp(false);

                        // ✅ Trigger cart refresh
                        setCartSalooneID([Number(salonsDetails.id)]);
                        setCartUpdated(prev => !prev);

                         Snackbar.show({
                          text: 'Service added to cart successfully!',
                          duration: Snackbar.LENGTH_SHORT,
                          backgroundColor: colors.green,
                        });

                      } catch (error) {
                        console.error('Add to cart failed:', error);
                        Alert.alert('Error', 'Failed to add service to cart.');
                      }
                    } else {
                      // Different salon in cart
                      Snackbar.show({
                        text: 'Cannot add service: different salon in cart!',
                        duration: Snackbar.LENGTH_SHORT,
                        backgroundColor: colors.red,
                      });
                    }
                  }}
                  style={[styles.bottomPopUpButton, { marginTop: 10 }]}
                >
                  <Text
                    style={{
                      color: 'white',
                      fontWeight: '500',
                      textAlign: 'center',
                    }}
                  >
                    Add Service
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

export default ServiceScreen;

// 🧱 Styles
const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row' },
  serviceCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 15,
    marginBottom: 10,
  },
  cartContainer: { position: 'relative' },
  cartIcon: { height: 25, width: 25, tintColor: colors.txtHeader },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'red',
    borderRadius: 10,
    minWidth: 18,
    paddingHorizontal: 4,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  backButtonContainer: { flexDirection: 'row', alignItems: 'center' },
  backIcon: { height: 20, width: 25, tintColor: colors.txtHeader },
  sidebar: {
    width: 80,
    backgroundColor: colors.white,
    borderRightWidth: 3,
    borderRightColor: '#f8f7f8',
  },
  itemContainer: {
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 5,
  },
  selectedItem: {
    backgroundColor: colors.primaryLight,
    borderEndWidth: 3,
    borderEndColor: colors.primary,
  },
  image: { width: 45, height: 45, borderRadius: 25, marginBottom: 1 },
  itemText: { fontSize: 11, textAlign: 'center', fontWeight: '400' },
  mainContent: { flex: 1, padding: 20 },
  headerTitle: { color: '#000', fontSize: 18, marginLeft: 8 },
  categoryContainer: {
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  categoryTitle: { fontSize: 16, fontWeight: '500' },
  expandIcon: { fontSize: 16, color: '#999' },
  treatmentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 10,
  },
  treatmentTitle: { fontSize: 14, fontWeight: '600', color: colors.black },
  treatmentDesc: { fontSize: 10, color: '#aaa', marginTop: 2 },
  customText: {
    fontSize: 11,
    color: colors.black,
    fontWeight: '400',
    marginTop: 2,
  },
  addButton: {
    borderWidth: 1,
    borderRadius: 15,
    paddingVertical: 5,
    paddingHorizontal: 15,
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 14,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
  bottomPopUpButton: {
    backgroundColor: colors.primary,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
});
