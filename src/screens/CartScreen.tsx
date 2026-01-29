import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  Dimensions,
  TextInput,
  Linking,
  StatusBar,
  ActivityIndicator,
  Alert,
  BackHandler,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Colors from '../styles/colors';
import LinearGradient from 'react-native-linear-gradient';
import StorageService from '../utils/StorageService';
import StorageKeys from '../utils/StorageKeys';
import axios from 'axios';
import { BASE_URL, ENDPOINTS } from '../api/api';
import { TimeSlotsListing } from '../models/TimeSlotsListing';
import RazorpayCheckout from 'react-native-razorpay';

const { width } = Dimensions.get('window');

const CartScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const [userToken, setUserToken] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userMobile, setUserMobile] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [dates, setDates] = useState<
    { day: string; date: string; month: string; fullDate: Date }[]
  >([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false); // only for time slots
  const [timeSlots, setTimeSlots] = useState<TimeSlotsListing[]>([]);
  const [selectedTimes, setSelectedTimes] = useState<TimeSlotsListing[]>([]);
  const [isItemRemovedStatus, setIsItemRemovedStatus] = useState(false);

  const [services, setServices] = useState<any[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [homeBottomCategories, setHomeBottomCategories] = useState<any[]>([]);

  const [payTotalAmount, setPayTotalAmount] = useState(0);

  const [showNoData, setShowNoData] = useState(0); // New state

  // user Token with Data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const [token, name, mobile, email] = await Promise.all([
          StorageService.getItem(StorageKeys.UserTokenAccess),
          StorageService.getItem(StorageKeys.UserName),
          StorageService.getItem(StorageKeys.UserMobile),
          StorageService.getItem(StorageKeys.UserEmail),
        ]);

        setUserToken(token);
        setUserName(name);
        setUserMobile(mobile);
        setUserEmail(email);
      } catch (error) {
        console.error('Failed to get user data:', error);
      }
    };

    fetchUserData();
  }, []);

  //home bottom category and Cart Items
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // 1️⃣ Fetch bottom categories first
        const bottomRes = await axios.get(
          `${BASE_URL}/${ENDPOINTS.BOTTOM_CATEGORIES}`,
        );

        const bottomItems = bottomRes.data || [];
        const formattedCategories = bottomItems.map((item: any) => ({
          id: item.id,
          name: item.name,
          status: item.status,
          commission: item.commission,
          gst: item.gst,
          convenience_fee: item.convenience_fee,
        }));
        setHomeBottomCategories(formattedCategories);

        // 2️⃣ After categories are loaded, fetch cart items
        if (userToken) {
          const cartRes = await axios.get(
            `${BASE_URL}/${ENDPOINTS.GET_CART_ITEMS_LIST}/`,
            {
              headers: { Authorization: `Bearer ${userToken}` },
            },
          );

          const cartItems = cartRes.data || [];

          if (!Array.isArray(cartItems) || cartItems.length === 0) {
            console.log('Cart is empty');
            setShowNoData(1); // No data received
            return;
          }

          const formattedServices = cartItems.map((item: any) => ({
            id: item.id.toString(),
            title:
              item.sub_sub_sub_service_data?.service_name ||
              item.sub_sub_service_data?.service_name ||
              item.sub_service_data?.service_name ||
              item.service_data?.service_name ||
              'Service',
            category: item.listing_data?.title || 'Uncategorized',
            description: item.listing_data?.description || '',
            price: `₹ ${item.cost} ${item.cost_label || ''}`,
            business_listing: item.listing_data?.id || null,
            bus_category: item.listing_data?.bus_category || null,
          }));

          setShowNoData(2);
          setServices(formattedServices);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        setShowNoData(1);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [userToken]);

  // 3️⃣ Recalculate total when services update
  useEffect(() => {
    const total = services.reduce((sum, service) => {
      const priceNumber =
        parseFloat(service.price.replace(/[^0-9.]/g, '')) || 0;
      return sum + priceNumber;
    }, 0);

    setTotalAmount(Number(total.toFixed(2)));
  }, [services]);

  // 🔹 Generate 15 days starting from today
  useEffect(() => {
    const generateDates = () => {
      const tempDates = [];
      const today = new Date();

      for (let i = 0; i < 15; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);

        const day = date.toLocaleDateString('en-GB', { weekday: 'short' }); // e.g. Mon
        const dateNum = date.getDate().toString().padStart(2, '0');
        const month = date
          .toLocaleDateString('en-GB', { month: 'short' })
          .toUpperCase();

        tempDates.push({
          day,
          date: dateNum,
          month,
          fullDate: date,
        });
      }

      setDates(tempDates);
      setSelectedDate(tempDates[0].date);
    };

    generateDates();
  }, []);

  // time slots when date changes
  useEffect(() => {
    const fetchData = async () => {
      if (!selectedDate || dates.length === 0) return;

      try {
        setSlotsLoading(true);

        const selectedObj = dates.find(d => d.date === selectedDate);
        if (!selectedObj) return;

        const shortDay = selectedObj.day.toLowerCase(); // e.g. 'mon'

        //salone ID
        const listingId = services[0]?.business_listing;
        //select Date
        // ✅ Convert to DD-MM-YYYY
        const dateObj = selectedObj.fullDate;
        const day = String(dateObj.getDate()).padStart(2, '0');
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const year = dateObj.getFullYear();
        const formattedDate = `${day}-${month}-${year}`;

        const currentDate = getCurrentDateFormatted(); // e.g., "21-11-2025"
        const currentTime = getCurrentTimeFormatted();

        const url = `${BASE_URL}/${ENDPOINTS.SALONE_TIME_SLOTS}/${listingId}/${ENDPOINTS.SALONE_TIME_SLOTS_END}/${shortDay}/?date=${formattedDate}&current_date=${currentDate}&current_time=${currentTime}`;

        const res = await axios.get(url);

        const slots = Array.isArray(res.data)
          ? res.data
          : res.data.results || [];

        setTimeSlots(slots);
      } catch (error) {
        console.error('Failed to fetch time slots:', error);
      } finally {
        setSlotsLoading(false);
      }
    };

    fetchData();
  }, [selectedDate, dates, services]);

  //On back press
  useEffect(() => {
    const backAction = () => {
      if (isItemRemovedStatus) {
        navigation.navigate('BottomTabs'); // or navigation.replace('BottomTabs')
      } else {
        navigation.goBack();
      }
      return true; // prevent default behavior
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove(); // clean up
  }, [isItemRemovedStatus, navigation]);

  const getCurrentDateFormatted = () => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    return `${day}-${month}-${year}`;
  };
  const getCurrentTimeFormatted = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // 🔹 Format full date for header
  const formatFullDate = (dateObj: Date, isToday: boolean) => {
    const day = dateObj.getDate();
    const month = dateObj.toLocaleString('default', { month: 'short' });
    const weekday = dateObj.toLocaleString('default', { weekday: 'long' });
    const year = dateObj.getFullYear();
    return isToday
      ? `Today | ${day} ${month}, ${weekday}, ${year}`
      : `${weekday} | ${day} ${month}, ${year}`;
  };

  // 🔹 Toggle time slot selection
  const toggleTimeSelection = (slot: TimeSlotsListing) => {
    if (selectedTimes.some(s => s.id === slot.id)) {
      setSelectedTimes(selectedTimes.filter(s => s.id !== slot.id));
    } else if (selectedTimes.length < 1) {
      setSelectedTimes([...selectedTimes, slot]);
    }
  };

  //remove Item
  const handleItemRemove = async (id: string) => {
    if (!userToken) {
      Alert.alert('Error', 'User not logged in');
      return;
    }

    try {
      const url = `${BASE_URL}/delete-cart-items/${id}/`;

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${userToken}`, // ✅ Attach your token here
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        removeService(id); // Update local UI
        //status update
        setIsItemRemovedStatus(true);
        // Alert.alert('Success', 'Service removed from cart');
      } else {
        const errorText = await response.text();
        console.error('Delete failed:', errorText);
        Alert.alert('Error', 'Unable to delete item');
      }
    } catch (error) {
      console.error('Error deleting item:', error);
      Alert.alert('Error', 'Network error');
    }
  };

  // 🔹 Remove service from cart
  const removeService = (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
  };

  const OrderIDCreate = async () => {
    if (!userToken) {
      Alert.alert('Error', 'User not logged in');
      return;
    }

    if (services.length === 0) {
      Alert.alert('Cart is empty');
      return;
    }

    if (selectedTimes.length === 0) {
      Alert.alert('Select at least one time slot');
      return;
    }

    try {
      setLoading(true);

      // Extract first selected slot (you can modify for multiple if supported)
      const selectedSlot = selectedTimes[0];

      // Get selected date object
      const selectedObj = dates.find(d => d.date === selectedDate);
      if (!selectedObj) {
        Alert.alert('Error', 'Invalid date selection');
        return;
      }

      // Format day & date
      const order_day = selectedObj.day.toLowerCase(); // "mon"
      const order_date = `${selectedObj.date}-${String(
        selectedObj.fullDate.getMonth() + 1,
      ).padStart(2, '0')}-${selectedObj.fullDate.getFullYear()}`; // e.g. "10-11-2025"

      // Extract cart IDs (convert to integers)
      const cart_ids = services.map(s => parseInt(s.id, 10));

      // Example business ID (replace with dynamic ID if available)
      const business_listing = services[0]?.business_listing; // ✅ dynamic from cart item

      if (homeBottomCategories.length > 0) {
        const convenienceFee = parseFloat(
          homeBottomCategories[0].convenience_fee || '0',
        );
        const gstPercent = parseFloat(homeBottomCategories[0].gst || '0');

        const subtotal = totalAmount + convenienceFee;
        const gstAmount = (subtotal * gstPercent) / 100;

        const totalWithFees = subtotal + gstAmount;

        // Save to state for Razorpay & JSX
        const finalTotal = Number(totalWithFees.toFixed(2));
        setPayTotalAmount(finalTotal);

        const payload = {
          cart_ids,
          order_day,
          order_date,
          order_time_slot: selectedSlot.id,
          business_listing,
          // total_amount: Number(totalWithFees.toFixed(2)),
          total_amount: 1
        };

        //  Alert.alert('Payload', JSON.stringify(payload, null, 2));
        console.log('Creating order with:', payload);

        const response = await axios.post(
          `${BASE_URL}/create-order/`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${userToken}`,
              'Content-Type': 'application/json',
            },
          },
        );

        if (response.status === 201 || response.status === 200) {
          // Launch Razorpay payment
          const orderData = response.data;
          payWithRazorpay(orderData);
        } else {
          console.error('Unexpected response:', response);
          Alert.alert('Error', 'Unable to create order. Please try again.');
        }
      }
    } catch (error: any) {
      console.error('Order creation failed:', error.response?.data || error);
      Alert.alert(
        'Error',
        JSON.stringify(error.response?.data, null, 2) ||
          'Failed to create order',
      );
    } finally {
      setLoading(false);
    }
  };

  //razorpay
  const payWithRazorpay = (orderData: any) => {
    const { razorpay_order } = orderData;

    //amount
    const convenienceFee = parseFloat(
      homeBottomCategories[0].convenience_fee || '0',
    );
    const gstPercent = parseFloat(homeBottomCategories[0].gst || '0');
    const subtotal = totalAmount + convenienceFee;
    const gstAmount = (subtotal * gstPercent) / 100;
    const totalWithFees = subtotal + gstAmount;
    const finalTotal = Number(totalWithFees.toFixed(2));

    if (!razorpay_order || !razorpay_order.id) {
      Alert.alert('Error', 'Invalid Razorpay order ID');
      return;
    }

    const options = {
      description: 'Order Payment',
      image: 'https://sub.rsaloons.com/logo.png', // optional
      currency: 'INR',
      key: 'rzp_live_RmmUDbYmVwAWGk', // your Razorpay test/live key
      //  amount: Math.round(finalTotal * 100),
      amount: 100,
      order_id: razorpay_order.id, // razorpay_order_id from backend
      name: 'R Saloons',
      prefill: {
        email: userEmail || '',
        contact: userMobile || '',
        name: userName || '',
      },
      theme: { color: Colors.primary },
    };

    RazorpayCheckout.open(options)
      .then(paymentSuccess => {
        console.log('Payment Success:', paymentSuccess);
        //Alert.alert('Payment Success', JSON.stringify(paymentSuccess, null, 2));
        // Call backend to verify payment
        verifyPayment(paymentSuccess);
      })
      .catch(error => {
        console.log('Payment Failed:', error);
        Alert.alert('Payment Failed', 'Please try again');
      });
  };

  const verifyPayment = async (paymentSuccess: any) => {
    try {
      // Get selected date object
      const selectedObj = dates.find(d => d.date === selectedDate);
      if (!selectedObj) {
        Alert.alert('Error', 'Invalid date selection');
        return;
      }

      const cart_ids = services.map(s => parseInt(s.id, 10)); // [165,465]
      const order_day = selectedObj.day.toLowerCase(); // "mon"
      const order_date = `${selectedObj.date}-${String(
        selectedObj.fullDate.getMonth() + 1,
      ).padStart(2, '0')}-${selectedObj.fullDate.getFullYear()}`; // e.g. "10-11-2025"
      const selectedSlot = selectedTimes[0];
      const business_listing = services[0]?.business_listing;

      const payload = {
        razorpay_order_id: paymentSuccess.razorpay_order_id,
        razorpay_payment_id: paymentSuccess.razorpay_payment_id,
        razorpay_signature: paymentSuccess.razorpay_signature,
        cart_ids,
        order_day,
        order_date,
        order_time_slot: selectedSlot.id,
        business_listing,
      };

      console.log('Verifying payment with payload:', payload);

      const response = await axios.post(
        `${BASE_URL}/verify-payment/`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${userToken}`, // if required
            'Content-Type': 'application/json',
          },
        },
      );

      if (response.status === 200) {
        console.log('Payment verified:', response.data);
        navigation.navigate('OrderSuccessAnimationScreen', {
          order: response.data.order,
        });
      } else {
        console.error('Verification failed:', response.status, response.data);
        Alert.alert(
          'Verification Failed',
          response.data?.message || 'Unable to verify payment.',
        );
      }
    } catch (error: any) {
      console.error(
        'Payment verification failed:',
        error.response?.data || error,
      );
      Alert.alert(
        'Verification Error',
        error.response?.data?.message || 'Failed to verify payment',
      );
    }
  };

  // loading
  if (loading || !userToken) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const selectedFullDate =
    dates.find(d => d.date === selectedDate)?.fullDate || new Date();
  const isToday =
    new Date(selectedFullDate).toDateString() === new Date().toDateString();

  // After loading finishes
  function renderNoData() {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar
          translucent={false}
          backgroundColor={Colors.white}
          barStyle="dark-content"
        />

        {/* 🔹 Header */}
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('BottomTabs');
          }}
          style={{ marginStart: 15, marginBottom: 15, marginTop: 15 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              source={require('../assets/images/backarrow.png')}
              style={{ height: 20, width: 25, tintColor: Colors.txtHeader }}
            />
            <Text
              style={{ color: Colors.txtHeader, fontSize: 18, marginLeft: 8 }}
            >
              Cart
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.serviceCenter}>
          <View style={styles.emptyWrapper}>
            <View style={styles.emptyContainer}>
              <Image
                source={require('../assets/images/emptycart.png')}
                style={styles.emptyImage}
                resizeMode="contain"
              />
              <Text style={styles.emptyText}>Your cart is empty</Text>
              <Text style={styles.emptySubText}>
                Let’s fill it with something awesome!
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (showNoData === 1) {
    return renderNoData();
  } else if (showNoData === 2) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar
          translucent={false}
          backgroundColor={Colors.white}
          barStyle="dark-content"
        />

        {/* 🔹 Header */}
        <TouchableOpacity
          onPress={() => {
            if (isItemRemovedStatus) {
              navigation.navigate('BottomTabs');
            } else {
              navigation.goBack();
            }
          }}
          style={{ marginStart: 15, marginBottom: 15, marginTop: 15 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              source={require('../assets/images/backarrow.png')}
              style={{ height: 20, width: 25, tintColor: Colors.txtHeader }}
            />
            <Text
              style={{ color: Colors.txtHeader, fontSize: 18, marginLeft: 8 }}
            >
              Cart
            </Text>
          </View>
        </TouchableOpacity>

        {/* 🔹 Main Scroll */}
        <ScrollView
          contentContainerStyle={{
            paddingBottom: 140 + insets.bottom,
          }}
          showsVerticalScrollIndicator={false}
        >
          {loading || services === null ? (
            // Show loader while fetching data
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          ) : services.length > 0 ? (
            <>
              <Text style={styles.sectionTitle}>
                Select Date & Time of Appointment
              </Text>

              {/* 🔹 Selected Date View */}
              <View style={styles.todaydate}>
                <Text style={styles.today}>
                  {formatFullDate(selectedFullDate, isToday)}
                </Text>
              </View>

              {/* 🔹 Date List */}
              <FlatList
                data={dates}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ marginVertical: 10 }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.dateBox,
                      selectedDate === item.date && styles.dateBoxSelected,
                    ]}
                    onPress={() => setSelectedDate(item.date)}
                  >
                    <Text
                      style={[
                        styles.dateDay,
                        selectedDate === item.date && styles.dateTextSelected,
                      ]}
                    >
                      {item.day}
                    </Text>
                    <Text
                      style={[
                        styles.dateNumber,
                        selectedDate === item.date && styles.dateTextSelected,
                      ]}
                    >
                      {item.date}
                    </Text>
                    <Text
                      style={[
                        styles.dateMonth,
                        selectedDate === item.date && styles.dateTextSelected,
                      ]}
                    >
                      {item.month}
                    </Text>
                  </TouchableOpacity>
                )}
                keyExtractor={item => item.date}
              />

              <Text style={styles.subNote}>
                You can select only 1 time slots
              </Text>

              {/* 🔹 Time Slots */}
              {slotsLoading ? (
                <ActivityIndicator
                  color={Colors.primary}
                  size="large"
                  style={{ marginTop: 40 }}
                />
              ) : timeSlots.length === 0 ? (
                // 🔹 Show message when NO slots exist
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <Text style={{ color: Colors.gray, fontSize: 16 }}>
                    No Time Slots Available
                  </Text>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 10 }}
                >
                  <View style={{ flexDirection: 'row' }}>
                    {Array.from({
                      length: Math.ceil(timeSlots.length / 3),
                    }).map((_, colIndex) => {
                      const columnSlots = timeSlots.slice(
                        colIndex * 3,
                        colIndex * 3 + 3,
                      );
                      return (
                        <View key={colIndex} style={{ marginRight: 10 }}>
                          {columnSlots.map(slot => {
                            const isSelected = selectedTimes.some(
                              s => s.id === slot.id,
                            );
                            const isDisabled = slot.status === 0;

                            return (
                              <TouchableOpacity
                                key={slot.id}
                                disabled={isDisabled}
                                style={[
                                  styles.timeSlot,
                                  isSelected && styles.timeSlotSelected,
                                  isDisabled && styles.timeSlotDisabled,
                                ]}
                                onPress={() => toggleTimeSelection(slot)}
                              >
                                <Text
                                  style={[
                                    styles.timeText,
                                    isSelected && styles.timeTextSelected,
                                    isDisabled && styles.timeTextDisabled,
                                  ]}
                                >
                                  {slot.time}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      );
                    })}
                  </View>
                </ScrollView>
              )}

              {/* 🔹 Services List items */}
              {services.map(service => (
                <View key={service.id} style={styles.serviceBox}>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text style={styles.category}>{service.category}</Text>
                      <Text style={styles.title}>{service.title}</Text>
                      <Text style={styles.price}>{service.price}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleItemRemove(service.id)}
                    >
                      <Image
                        source={require('../assets/images/close.png')}
                        style={{
                          height: 20,
                          width: 20,
                          tintColor: Colors.gray,
                        }}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              {/* 🔹 Total */}
              <View
                style={{
                  borderWidth: 1,
                  borderColor: Colors.lightgray,
                  borderRadius: 10,
                  marginHorizontal: 15,
                  padding: 10,
                }}
              >
                <Text style={{ marginBottom: 10 }}>Payment Summary</Text>

                <View style={styles.totalRow}>
                  <Text style={{ fontSize: 13, color: Colors.gray }}>
                    Item Total({services.length})
                  </Text>
                  <Text style={{ fontSize: 13, color: Colors.gray }}>
                    {'₹' + totalAmount}
                  </Text>
                </View>

                <View style={styles.totalRow}>
                  <Text style={{ fontSize: 13, color: Colors.gray }}>
                    Convenience Fee
                  </Text>
                  <Text style={{ fontSize: 13, color: Colors.gray }}>
                    ₹{homeBottomCategories[0].convenience_fee}
                  </Text>
                </View>

                {/* <View style={styles.totalRow}>
                <Text style={{ color: Colors.gray }}>GST</Text>
                <Text style={{ color: Colors.gray }}>
                  {parseFloat(homeBottomCategories[0].gst).toFixed(0)}%
                </Text>
              </View> */}

                <View
                  style={{
                    backgroundColor: Colors.lightgray,
                    height: 1,
                    marginBottom: 15,
                    marginTop: 5,
                  }}
                />

                <View style={styles.totalRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.totalLabel}>Total Amount</Text>
                    <Text style={{ fontSize: 11 }}>
                      {' '}
                      (inc. platform fee + GST)
                    </Text>
                  </View>

                  <Text style={styles.totalValue}>
                    {'₹' +
                      // subtotal = totalAmount + platform fee
                      (
                        parseFloat(totalAmount.toString()) +
                        parseFloat(
                          homeBottomCategories[0].convenience_fee.toString(),
                        ) +
                        // GST on subtotal
                        ((parseFloat(totalAmount.toString()) +
                          parseFloat(
                            homeBottomCategories[0].convenience_fee.toString(),
                          )) *
                          parseFloat(homeBottomCategories[0].gst.toString())) /
                          100
                      ).toFixed(2)}
                  </Text>
                </View>
              </View>

              <Text style={styles.totalNote}>
                The total may vary after consultation depending on the length,
                density, product & stylist you choose.
              </Text>

              {/* 🔹 Input */}
              <TextInput
                placeholder="Eg: Stylist Name"
                style={styles.input}
                placeholderTextColor="gray"
              />
            </>
          ) : (
            <View style={styles.emptyWrapper}>
              <View style={styles.emptyContainer}>
                <Image
                  source={require('../assets/images/emptycart.png')}
                  style={styles.emptyImage}
                  resizeMode="contain"
                />
                <Text style={styles.emptyText}>Your cart is empty</Text>
                <Text style={styles.emptySubText}>
                  Let’s fill it with something awesome!
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* 🔹 Footer */}
        {services.length > 0 && (
          <View style={[styles.footer, { paddingBottom: 10 + insets.bottom }]}>
            {/* Book Order Button */}
            <TouchableOpacity activeOpacity={0.8} onPress={OrderIDCreate}>
              <LinearGradient
                colors={['#ff8f66', Colors.primary, '#ff8f66']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.payButton}
              >
                <Text style={styles.payText}>Checkout</Text>
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.footerNote}>
              By booking an appointment you agree to our{' '}
              <Text
                style={styles.link}
                onPress={() =>
                  Linking.openURL(
                    'https://sub.rsaloons.com/Terms&Conditions.html',
                  )
                }
              >
                Terms & Conditions
              </Text>{' '}
              and{' '}
              <Text
                style={styles.link}
                onPress={() =>
                  Linking.openURL('https://sub.rsaloons.com/PrivacyPolicy.html')
                }
              >
                Privacy Policy
              </Text>
            </Text>
          </View>
        )}
      </SafeAreaView>
    );
  }
};

export default CartScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },

  // 🔹 Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.white,
  },
  imag: {
    width: 22,
    height: 22,
    marginRight: 10,
    resizeMode: 'contain',
  },
  salonName: {
    fontSize: 16,
    color: Colors.black,
    lineHeight: 20,
  },
  supportText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
    marginLeft: 5,
  },

  // 🔹 Section Titles
  sectionTitle: {
    fontSize: 15,
    fontWeight: '400',
    marginTop: 15,
    marginHorizontal: 15,
    color: Colors.black,
  },
  todaydate: {
    height: 45,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 8,
    marginTop: 8,
    marginLeft: 10,
    marginRight: 10,
  },
  today: {
    color: Colors.gray,
    fontSize: 13,
  },

  // 🔹 Dates
  dateBox: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderColor: Colors.lightgray,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 15,
    alignItems: 'center',
    marginHorizontal: 5,
    marginLeft: 15,
  },
  dateBoxSelected: {
    backgroundColor: Colors.primary,
  },
  dateDay: { fontSize: 12, color: Colors.gray },
  dateNumber: { fontSize: 16, fontWeight: '700', color: Colors.gray },
  dateMonth: { fontSize: 12, color: Colors.gray },
  dateTextSelected: { color: Colors.white },

  subNote: {
    fontSize: 15,
    color: Colors.gray,
    marginVertical: 10,
    marginHorizontal: 15,
  },

  // 🔹 Time Slots
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: 15,
  },
  timeSlot: {
    width: width / 3.5,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.lightgray,
    marginBottom: 10,
    alignItems: 'center',
  },
  timeSlotSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  timeSlotDisabled: {
    backgroundColor: '#f2f2f2',
    borderColor: '#ddd',
  },
  timeText: { fontSize: 14, color: Colors.black },
  timeTextSelected: { color: Colors.white, fontWeight: '500' },

  timeTextDisabled: {
    color: '#999',
  },
  selectedContainerTime: {
    marginStart: 15,
    marginEnd: 15,
  },
  selectedLabelTime: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 5,
  },

  selectedItem: {
    fontSize: 13,
    color: Colors.gray,
  },

  // 🔹 Offer
  offercard: {
    borderColor: Colors.white,
    borderRadius: 10,
    backgroundColor: Colors.white,
    marginTop: 10,
    marginHorizontal: 15,
    elevation: 2,
  },
  inputcard: {
    marginTop: 10,
    marginHorizontal: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  imgcard: {
    height: 20,
    width: 20,
    marginRight: 10,
  },
  offerText: {
    flex: 1,
    padding: 5,
    fontSize: 16,
    fontWeight: '400',
    color: Colors.green,
    marginLeft: 5,
  },
  imagmove: {
    height: 20,
    width: 20,
    tintColor: '#888', // Optional: to match the arrow color
  },

  price: { fontSize: 15, fontWeight: '600', color: Colors.black },

  // 🔹 Services List
  serviceBox: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.lightgray,
    borderRadius: 10,
    padding: 15,
    marginVertical: 8,
    marginHorizontal: 15,
  },
  category: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '500',
    backgroundColor: Colors.bgcolor,
    borderColor: Colors.bgcolor,
    borderRadius: 10,
    padding: 10,
    alignSelf: 'flex-start',
  },
  title: {
    fontSize: 13,
    fontWeight: '400',
    marginTop: 3,
    marginBottom: 3,
    color: Colors.txtHeader,
  },
  description: {
    fontSize: 12,
    color: Colors.lightgray,
    marginTop: 2,
  },
  edit: {
    flex: 1,
    fontSize: 15,
  },
  // 🔹 Total
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.black,
  },
  totalNote: {
    fontSize: 12,
    color: Colors.gray,
    marginHorizontal: 15,
    marginTop: 5,
    lineHeight: 16,
  },

  // 🔹 Options
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
    marginTop: 15,
  },
  optionText: {
    fontSize: 14,
    marginLeft: 8,
    color: Colors.black,
  },

  // 🔹 Input
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginHorizontal: 15,
    marginVertical: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.black,
  },

  // 🔹 Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.lightgray,
  },
  payButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  payText: { color: Colors.white, fontSize: 16, fontWeight: '600' },
  footerNote: {
    fontSize: 11,
    color: Colors.gray,
    textAlign: 'center',
    marginTop: 12,
  },
  link: {
    textDecorationLine: 'underline',
  },
  serviceCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  emptyWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: Dimensions.get('window').height * 0.7, // ensures vertical centering inside ScrollView
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 14,
    color: Colors.lightgray,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.white, // or use 'rgba(255,255,255,0.9)' for overlay effect
    justifyContent: 'center',
    alignItems: 'center',
  },
});
