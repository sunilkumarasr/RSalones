import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  Linking,
  Keyboard,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Animated,
  Alert,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types/types';
import colors from '../../styles/colors';
import LinearGradient from 'react-native-linear-gradient';
import CustomAlert from '../../components/CustomAlert';
import axios from 'axios';
import { BASE_URL, ENDPOINTS } from '../../api/api';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import Modal from 'react-native-modal';
import RNPickerSelect from 'react-native-picker-select';

type LoginScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'LoginScreen'
>;

type Props = {
  navigation: LoginScreenNavigationProp;
};

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [isChecked, setIsChecked] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isBottomLocationPopUpVisible, setBottomLocationPopUpVisible] =
    useState(false);

  const slideAnim = useRef(new Animated.Value(300)).current; // starts below screen
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  // show custom alert
  const showError = (msg: string) => {
    setAlertMessage(msg);
    setAlertVisible(true);
  };

  const handleContinue = async () => {
    Keyboard.dismiss();

    // ✅ Check if Terms & Privacy is accepted
    if (!isChecked) {
      return showError('Please accept Terms & Conditions and Privacy Policy.');
    }

    // validation
    if (!phone || phone.trim().length !== 10)
      return showError('Please enter a valid 10-digit mobile number.');
    if (!password || password.length < 6)
      return showError('Password must be at least 6 characters.');

    try {
      setLoading(true);

      // Prepare form data
      const formData = new FormData();
      formData.append('phone_number', phone);
      formData.append('password', password);

      // API request
      const response = await axios.post(
        `${BASE_URL}/${ENDPOINTS.CUSTOMER_LOGIN}`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      if (response.status === 200 || response.status === 201) {
        const data = response.data;
        setLoading(false);

        if (data?.user?.role === 'customer') {
          await StorageService.setItem(
            StorageKeys.UserTokenRefresh,
            data?.refresh ?? '',
          );
          await StorageService.setItem(
            StorageKeys.UserTokenAccess,
            data?.access ?? '',
          );
          await StorageService.setItem(
            StorageKeys.UserId,
            data.user.id.toString(),
          );
          await StorageService.setItem(
            StorageKeys.UserName,
            data?.user?.full_name ?? '',
          );
          await StorageService.setItem(
            StorageKeys.UserMobile,
            data?.user?.phone_number ?? '',
          );
          await StorageService.setItem(
            StorageKeys.UserEmail,
            data?.user?.email ?? '',
          );
          await StorageService.setItem(
            StorageKeys.UserRole,
            data?.user?.role ?? '',
          );
          await StorageService.setItem(
            StorageKeys.UserPassword,
            password ?? '',
          );

          // ✅ Correct OTP → open modal
          // setBottomLocationPopUpVisible(true);
          navigation.navigate('MapLocationScreen', { statusCheck: '0' });
          
        } else {
          Alert.alert('Error', 'Invalid User Logins.');
        }
      } else {
        showError('Login failed. Please try again.');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      setLoading(false);
      if (error.response?.data) {
        const serverMessage =
          error.response.data.message || JSON.stringify(error.response.data);
        showError(` ${serverMessage}`);
      } else {
        showError('Network error. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleModal = () => {
    setBottomLocationPopUpVisible(!isBottomLocationPopUpVisible);
  };

  //password view
  const eyeIcon = require('../../assets/images/open_eye.png'); // 👈 eye image
  const eyeOffIcon = require('../../assets/images/close_eye.png'); // 👈 eye-off image
  const togglePasswordVisibility = () => {
    setIsPasswordVisible(prev => !prev);
  };

  // bottom Location Popup
  useEffect(() => {
    if (isBottomLocationPopUpVisible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isBottomLocationPopUpVisible, fadeAnim, slideAnim]);

  const handleSelection = async (value: string | null) => {
    if (value) {
      // Optional: animate out before closing
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 300,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(async () => {
        await StorageService.setItem(StorageKeys.LocationName, value);
        navigation.navigate('BottomTabs');
        toggleModal();
      });
    }
  };

  return (
    <View style={styles.safeArea}>

      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.container}
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={20} // pushes content above keyboard
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Banner */}
          <Image
            source={require('../../assets/images/loginbg.jpeg')}
            style={styles.bannerImage}
            resizeMode="cover"
          />

          {/* Logo */}
          <Image
            source={require('../../assets/images/applogo.png')}
            style={styles.logo}
          />

          {/* Tagline */}
          <Text style={styles.tagline}>The Trend begins here</Text>

          {/* Phone Input */}
          <Text style={styles.label}>Mobile Number</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.prefix}>+91</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Mobile Number"
              keyboardType="phone-pad"
              value={phone}
              autoFocus
              maxLength={10}
              onChangeText={text => {
                const digitsOnly = text.replace(/[^0-9]/g, '');

                // prevent starting with 0
                if (digitsOnly.length === 1 && digitsOnly[0] === '0') return;

                setPhone(digitsOnly.slice(0, 10));
              }}
            />
          </View>

          {/* Password Input */}
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Password"
              secureTextEntry={!isPasswordVisible}
              maxLength={8}
              value={password}
              onChangeText={setPassword}
              placeholderTextColor="#888"
              autoFocus
            />

            <TouchableOpacity
              style={styles.iconContainer}
              onPress={togglePasswordVisibility}
              activeOpacity={0.7}
            >
              <Image
                source={isPasswordVisible ? eyeOffIcon : eyeIcon}
                style={styles.icon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* forgot */}
          <View
            style={{
              width: '100%',
              flexDirection: 'row',
              justifyContent: 'flex-end',
            }}
          >
            <TouchableOpacity
              onPress={() => navigation.navigate('ForgotPasswordScreen')}
              style={styles.forgotView}
            >
              <Text style={styles.forgotline}>Forgot Password</Text>
            </TouchableOpacity>
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            onPress={handleContinue}
            disabled={loading}
            activeOpacity={0.8}
            style={styles.buttonWrapper} // wrapper for proper sizing
          >
            <View style={styles.button}>
              {loading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.buttonText}>Continue</Text>
              )}
            </View>
          </TouchableOpacity>

          {/* Create Account */}
          <TouchableOpacity
            onPress={() => navigation.navigate('RegisterScreen')}
          >
            <Text style={styles.createAccount}>Create new account</Text>
          </TouchableOpacity>

          {/* Terms & Policy with Checkbox */}
          <View style={styles.centerWrapper}>
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setIsChecked(!isChecked)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, isChecked && styles.checked]}>
                {isChecked && <Text style={styles.tick}>✓</Text>}
              </View>

              <Text style={styles.termsText}>
                By continuing you agree to our{' '}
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
                    Linking.openURL(
                      'https://sub.rsaloons.com/PrivacyPolicy.html',
                    )
                  }
                >
                  Privacy Policy
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Bottom Popup Modal */}
        <Modal isVisible={isBottomLocationPopUpVisible} style={styles.modal}>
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

        {/* Custom Alert */}
        <CustomAlert
          visible={alertVisible}
          message={alertMessage}
          onClose={() => setAlertVisible(false)}
        />
      </KeyboardAwareScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.white },
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingBottom: 25,
  },
  bannerImage: {
    flex: 1,
    width: '100%',
    height: 250,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 27,
    marginTop: -40,
    alignSelf: 'center',
    backgroundColor: colors.white,
    elevation: 5,
    shadowColor: colors.black,
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  tagline: {
    fontSize: 16,
    fontWeight: '600',
    marginVertical: 10,
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.lightgraytoo,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 5,
    marginBottom: 10,
    width: '90%',
  },
  forgotView: {
    marginEnd: 20,
    marginBottom: 5,
  },
  forgotline: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.primary,
  },
  label: {
    alignSelf: 'flex-start',
    fontSize: 14,
    marginStart: 25,
    marginBottom: 5,
    color: colors.gray,
  },
  prefix: {
    fontSize: 16,
    marginRight: 8,
    color: colors.primary,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 10,
  },
  buttonWrapper: {
    width: '90%',
    borderRadius: 8,
    backgroundColor: colors.primary,
    overflow: 'hidden', // CRUCIAL for iOS gradient
    marginTop: 8,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 40,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row', // optional if you have spinner + text
  },
  buttonText: {
    color: colors.white, // text color must contrast with gradient
    fontSize: 16,
    fontWeight: 'bold',
  },
  createAccount: {
    fontSize: 16,
    padding: 15,
    fontWeight: '400',
    color: colors.blue,
    textAlign: 'center',
  },

  link: {
    color: colors.blue,
    textDecorationLine: 'underline',
  },
  modalContent: {
    backgroundColor: colors.white,
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modal: { justifyContent: 'flex-end', margin: 0 },
  iconContainer: {
    paddingHorizontal: 8,
  },
  icon: {
    width: 22,
    height: 22,
  },
  centerWrapper: {
    alignItems: 'center',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '90%',
  },
  checkbox: {
    width: 18,
    height: 18,
    marginStart: 25,
    borderWidth: 1,
    borderColor: '#888',
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: {
    backgroundColor: colors.primary,
  },
  tick: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  termsText: {
    textAlign: 'center',
    flexShrink: 1,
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

export default LoginScreen;
