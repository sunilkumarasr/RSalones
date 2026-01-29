import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/colors';
import { BASE_URL } from '../../api/api';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

const TABS = ['pending', 'confirmed', 'started', 'completed', 'cancelled'];

type Props = {
  navigation: any;
};

const BookingScreen: React.FC<Props> = ({ navigation }) => {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('pending');
  const [bookingList, setBookingList] = useState([]);

  //token
  const getUserToken = useCallback(async () => {
    const saved = await StorageService.getItem(StorageKeys.UserTokenAccess);
    setUserToken(saved);
  }, []);

  const fetchBookings = useCallback(async () => {
    if (!userToken) return;
    setLoading(true);
    try {
  
       const res = await axios.get(
        `${BASE_URL}/customer-orders/?confirmation_status=${selectedTab.toLowerCase()}&payment_status`,
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        },
      );


      setBookingList(res.data || []);
    } catch (err) {
      console.log('Booking fetch failed:', err);
    } finally {
      setLoading(false);
    }
  }, [userToken, selectedTab]);

  const filteredData = bookingList;

  const renderCard = ({ item }) => (
    <TouchableOpacity
      style={styles.cardContainer}
      onPress={() =>
        navigation.navigate('MySaloneOrderDetailsScreen', {
          orderId: item.order_id, // passing data
          orderData: item, // optional: send whole object
        })
      }
    >
      <View
        style={[styles.statusLabel, getStatusColor(item.confirmation_status)]}
      >
        <Text style={styles.statusText}>{item.confirmation_status.toUpperCase()}</Text>
      </View>

      <View style={styles.topRow}>
        <Image
          source={require('../../assets/images/applogo.png')}
          style={styles.logo}
        />

        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.appointmentId}># {item.order_id}</Text>
          <Text style={styles.title}>{item.business_name}</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Image
          source={require('../../assets/images/dateic.png')}
          style={styles.imgcard}
        />
        <Text style={styles.infoText}>{item.order_date}</Text>
      </View>

      <View style={styles.infoRow}>
        <Image
          source={require('../../assets/images/timeic.png')}
          style={styles.imgcard}
        />
        <Text style={styles.infoText}>{item.time_slot}</Text>
      </View>

      <View style={styles.infoRow}>
        <Image
          source={require('../../assets/images/serviceic.png')}
          style={styles.imgcard}
        />
        <Text style={styles.infoText}>Amount: ₹{item.order_amount}</Text>
      </View>
    </TouchableOpacity>
  );

  useEffect(() => {
    fetchBookings();
  }, [selectedTab, fetchBookings]);

  useFocusEffect(
    useCallback(() => {
      getUserToken();
      fetchBookings();
    }, [getUserToken, fetchBookings]),
  );

  if (loading) {
    return (
      <View style={styles.serviceCenter}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* 👇 Show the status bar */}
      <StatusBar
        translucent={false}
        backgroundColor={colors.white}
        barStyle="dark-content"
      />

      {/* 👇 back Button */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ marginStart: 15, marginTop: 15 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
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
            My Bookings
          </Text>
        </View>
      </TouchableOpacity>

      {/* Top Tabs */}
      <View style={styles.tabRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => setSelectedTab(tab)}
            style={[
              styles.tabButton,
              selectedTab === tab && styles.activeTabButton,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Card List */}
      <FlatList
        data={filteredData}
        renderItem={renderCard}
        keyExtractor={item => item.id}
        contentContainerStyle={{
          paddingBottom: 30,
          marginTop: 0, // ⬅️ From 15 to 0
          paddingTop: 10,
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No bookings found</Text>
        }
      />
    </SafeAreaView>
  );
};

// Helper: Status label background color
const getStatusColor = status => {
  switch (status?.toLowerCase()) {
    case 'pending':
      return { backgroundColor: colors.primaryLight };
    case 'confirmed':
      return { backgroundColor: '#e6f3ff' };
    case 'started':
      return { backgroundColor: colors.lightgreen };
    case 'completed':
      return { backgroundColor: '#90EE90' };
    case 'cancelled':
      return { backgroundColor: colors.gridsidecolor };
    default:
      return { backgroundColor: '#eee' };
  }
};

export default BookingScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  cardContainer: {
    margin: 10,
    padding: 15,
    backgroundColor: colors.white,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
  },
  serviceCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bgcolor,
  },
  cartContainer: {
    position: 'relative',
  },
  cartIcon: {
    height: 25,
    width: 25,
    tintColor: colors.txtHeader,
  },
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
  statusLabel: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 10,
  },
  statusText: {
    fontWeight: 'bold',
    fontSize: 12,
    color: '#333',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  logo: {
    height: 60,
    width: 60,
    borderRadius: 8,
    backgroundColor: '#e6f0ff',
  },
  appointmentId: {
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: '#888',
  },
  imgcard: {
    height: 20,
    width: 20,
    marginRight: 10,
    tintColor: colors.primary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3,
  },
  infoText: {
    fontSize: 13,
    color: '#333',
  },
  linkText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  tabButton: {
    paddingVertical: 10,
  },
  activeTabButton: {
    borderBottomWidth: 3,
    borderBottomColor: colors.primary,
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  tabText: {
    fontSize: 13,
    color: '#777',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#999',
    fontSize: 16,
  },
});
