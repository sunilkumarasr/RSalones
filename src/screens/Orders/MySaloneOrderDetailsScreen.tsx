import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import StarRating from '../../components/StarRating';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/colors';
import axios from 'axios';
import { BASE_URL, ENDPOINTS } from '../../api/api';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';

type Props = {
  navigation: any;
};

const MySaloneOrderDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { orderId, orderData } = route.params;

  const [userToken, setUserToken] = useState<string | null>(null);
  const [homeBottomCategories, setHomeBottomCategories] = useState<any[]>([]);
  const [bottomLoading, setBottomLoading] = useState(true);
  const [totalAmount, setTotalAmount] = useState(0);

  // review
  const [reviewStatus, setReviewStatus] = useState(false);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');

  // ---------------------------
  // LOAD USER TOKEN
  // ---------------------------
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = await StorageService.getItem(StorageKeys.UserTokenAccess);
        setUserToken(token);
      } catch (error) {
        console.error('Failed to get user token:', error);
      }
    };

    fetchUserData();
  }, []);

  // ---------------------------
  // Review List
  // ---------------------------
  const orderItemId = orderData.id.toString();

  useEffect(() => {
    const reviewData = async () => {
      try {
        const res = await axios.get(
          `${BASE_URL}/customer-review/?order_id=${orderItemId}`,
          {
            headers: {
              Authorization: `Bearer ${userToken}`,
            },
          },
        );

        if (res.data.length > 0) {
          setReviewStatus(true);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
      }
    };

    reviewData();
  }, [ orderItemId, userToken]);

  // ---------------------------
  // LOAD BOTTOM CATEGORY API
  // ---------------------------
  useEffect(() => {
    const loadData = async () => {
      try {
        setBottomLoading(true);

        const bottomRes = await axios.get(
          `${BASE_URL}/${ENDPOINTS.BOTTOM_CATEGORIES}`,
        );

        const bottomItems = bottomRes.data || [];

        const formattedCategories = bottomItems.map(item => ({
          id: item.id,
          name: item.name,
          status: item.status,
          commission: item.commission,
          gst: item.gst,
          convenience_fee: item.convenience_fee,
        }));

        setHomeBottomCategories(formattedCategories);
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setBottomLoading(false);
      }
    };

    loadData();
  }, [userToken]);

  // ---------------------------
  // CALCULATE TOTAL AFTER API
  // ---------------------------
  useEffect(() => {
    if (bottomLoading) return; // Wait for API
    if (!orderData || !orderData.order_items) return;

    let total = 0;
    orderData.order_items.forEach(item => {
      total += (item.cost || 0) * (item.quantity || 0);
    });

    setTotalAmount(total);
  }, [bottomLoading, orderData]);

  // ---------------------------
  // SAFE HANDLING FOR FEES
  // ---------------------------
  const convenienceFee =
    homeBottomCategories.length > 0
      ? parseFloat(homeBottomCategories[0].convenience_fee || 0)
      : 0;

  const gstPercent =
    homeBottomCategories.length > 0
      ? parseFloat(homeBottomCategories[0].gst || 0)
      : 0;

  const finalTotal =
    totalAmount +
    convenienceFee +
    ((totalAmount + convenienceFee) * gstPercent) / 100;

  const handleSubmitReview = async () => {
    if (!comment.trim()) {
      Alert.alert('Warning', 'Please enter a comment');
      return;
    }

    if (!rating || rating < 1) {
      Alert.alert('Warning', 'Please select a rating');
      return;
    }

    try {
      const payload = {
        business: orderData.order_items[0].business_listing,
        order: orderData.id,
        rating: rating,
        comment: comment.trim(),
      };
      console.log('Submitting review:', payload);

      const res = await axios.post(
        `${BASE_URL}/${ENDPOINTS.CUSTOMER_REVIEW}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
            'Content-Type': 'application/json',
          },
        },
      );

      Alert.alert('Success', 'Review submitted successfully');

      navigation.navigate('BottomTabs');

      // Optional: reset fields
      setRating(0);
      setComment('');
    } catch (e: any) {
      console.error('Review submit error:', e.response?.data || e.message);
      Alert.alert('Error', 'Failed to submit review');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar
        translucent={false}
        backgroundColor={colors.white}
        barStyle="dark-content"
      />

      {/* HEADER */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ marginStart: 15, marginBottom: 15, marginTop: 15 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image
            source={require('../../assets/images/backarrow.png')}
            style={{ height: 20, width: 25, tintColor: colors.txtHeader }}
          />
          <Text
            style={{ color: colors.txtHeader, fontSize: 18, marginLeft: 8 }}
          >
            {orderId}
          </Text>
        </View>
      </TouchableOpacity>

      {/* BODY */}
      <View style={styles.viewDesign}>
        {/* STATUS BADGE */}
        <View
          style={{
            alignSelf: 'flex-start',
            backgroundColor: colors.gridsidecolor,
            padding: 8,
            borderRadius: 10,
            marginBottom: 5,
          }}
        >
          <Text
            style={{
              marginLeft: 5,
              marginEnd: 5,
              color: colors.white,
              fontWeight: '500',
              fontSize: 16,
            }}
          >
            {orderData.confirmation_status.toUpperCase()}
          </Text>
        </View>

        {orderData.confirmation_status === 'confirmed' && (
          <Text
            style={{
              backgroundColor: colors.bgcolor,
              borderRadius: 10,
              borderColor: colors.bgcolor,
              marginTop: 10,
              color: colors.black,
              fontWeight: '500',
              padding: 10,
              fontSize: 16,
              alignSelf: 'flex-start',
            }}
          >
            OTP: {orderData.customer_otp}
          </Text>
        )}

        {/* MAIN SCROLL */}
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={{ marginTop: 10, fontWeight: '400', fontSize: 17 }}>
            Customer Details:
          </Text>

          {/* CUSTOMER BOX */}
          <View
            style={{
              marginTop: 5,
              backgroundColor: colors.bgcolor,
              padding: 10,
              borderRadius: 10,
            }}
          >
            <Text
              style={{ fontWeight: '400', fontSize: 17, color: colors.black }}
            >
              Name: {orderData.customer_name}
            </Text>

            <Text style={{ marginTop: 5, fontSize: 14, color: colors.gray }}>
              Date: {orderData.order_date}
            </Text>
            <Text style={{ marginTop: 5, fontSize: 14, color: colors.gray }}>
              Time: {orderData.time_slot}
            </Text>
          </View>

          <Text style={{ marginTop: 15, fontWeight: '400', fontSize: 17 }}>
            Order Items:
          </Text>

          {/* ORDER ITEMS LIST */}
          <View
            style={{
              marginTop: 5,
              backgroundColor: colors.white,
              borderColor: colors.lightgray,
              borderWidth: 0.5,
              padding: 10,
              borderRadius: 10,
            }}
          >
            {orderData.order_items.map((item, index) => (
              <View
                key={index}
                style={{
                  borderBottomWidth:
                    index !== orderData.order_items.length - 1 ? 1 : 0,
                }}
              >
                <Text style={styles.category}>{orderData.business_name}</Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: colors.black,
                  }}
                >
                  {item.service_data?.service_name}
                </Text>

                {item.sub_service_data?.service_name && (
                  <Text style={{ marginTop: 3, color: colors.gray }}>
                    {item.sub_service_data.service_name}
                  </Text>
                )}

                {item.sub_sub_service_data?.service_name && (
                  <Text style={{ marginTop: 3, color: colors.gray }}>
                    {item.sub_sub_service_data.service_name}
                  </Text>
                )}

                {item.sub_sub_sub_service_data?.service_name && (
                  <Text style={{ marginTop: 3, color: colors.gray }}>
                    {item.sub_sub_sub_service_data.service_name}
                  </Text>
                )}

                <Text
                  style={{ marginTop: 3, fontSize: 14, color: colors.black }}
                >
                  Cost: ₹{item.cost}
                </Text>

                <Text
                  style={{ marginTop: 3, fontSize: 14, color: colors.black }}
                >
                  Quantity: {item.quantity}
                </Text>

                <Text
                  style={{
                    marginTop: 3,
                    fontSize: 14,
                    color: colors.black,
                    marginBottom: 8,
                  }}
                >
                  Total: ₹{item.total_amount}
                </Text>
              </View>
            ))}
          </View>

          {/* PAYMENT SUMMARY */}
          <View
            style={{
              marginTop: 10,
              backgroundColor: colors.bgcolor,
              padding: 10,
              borderRadius: 10,
            }}
          >
            <Text style={{ marginBottom: 10 }}>Payment Summary</Text>

            {/* Item Total */}
            <View style={styles.totalRow}>
              <Text style={{ fontSize: 13, color: colors.gray }}>
                Item Total ({orderData.order_items.length})
              </Text>
              <Text style={{ fontSize: 13, color: colors.gray }}>
                ₹{totalAmount}
              </Text>
            </View>

            {/* Convenience Fee */}
            <View style={styles.totalRow}>
              <Text style={{ fontSize: 13, color: colors.gray }}>
                Convenience Fee
              </Text>
              <Text style={{ fontSize: 13, color: colors.gray }}>
                ₹{convenienceFee}
              </Text>
            </View>

            {/* Divider */}
            <View
              style={{
                backgroundColor: colors.lightgray,
                height: 1,
                marginBottom: 15,
                marginTop: 5,
              }}
            />

            {/* FINAL TOTAL */}
            <View style={styles.totalRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={{ fontSize: 11 }}> (inc. platform fee)+GST</Text>
              </View>

              <Text style={styles.totalValue}>₹{finalTotal.toFixed(2)}</Text>
            </View>
          </View>

          {/* REVIEW */}
          {orderData.confirmation_status === 'completed' && (
            <View style={styles.container}>
              <Text style={styles.ratingTitle}>Write your review</Text>
              <StarRating
                rating={rating}
                onChange={setRating}
                maxStars={5}
                starSize={40}
              />

              <Text style={styles.label}>Comment</Text>
              <TextInput
                style={[styles.input, { height: 80 }]}
                multiline
                placeholder="Write your review"
                value={comment}
                onChangeText={setComment}
              />

              <TouchableOpacity
                style={styles.button}
                onPress={handleSubmitReview}
              >
                <Text style={styles.buttonText}>Submit Review</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default MySaloneOrderDetailsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  viewDesign: {
    marginTop: 5,
    marginEnd: 15,
    marginStart: 15,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.black,
  },
  category: {
    fontSize: 15,
    color: colors.primary,
    fontWeight: '500',
    backgroundColor: colors.bgcolor,
    borderColor: colors.bgcolor,
    borderRadius: 10,
    padding: 10,
    alignSelf: 'flex-start',
  },
  container: {
    backgroundColor: colors.input_box_color,
    padding: 15,
    marginTop: 15,
    marginBottom: 20,
    borderRadius: 10,
  },
  ratingTitle: {
    alignSelf: 'center',
    fontSize: 17,
    fontWeight: '500',
    marginBottom: 10,
    color: colors.primary,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
    color: colors.black,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.gray,
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  button: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
