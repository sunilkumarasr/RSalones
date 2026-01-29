import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types/types';
import colors from '../../styles/colors';
import LinearGradient from 'react-native-linear-gradient';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import axios from 'axios';
import { BASE_URL, ENDPOINTS } from '../../api/api';
import CustomAlert from '../../components/CustomAlert';
import Snackbar from 'react-native-snackbar';

type OTPScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'OTPScreen'
>;

type Props = {
  navigation: OTPScreenNavigationProp;
};

const OTPScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState<string | null>(null);
  const [lastName, setLastName] = useState<string | null>(null);
  const [phone, setMobile] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef<TextInput[]>([]);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  // show custom alert
  const showError = (msg: string) => {
    setAlertMessage(msg);
    setAlertVisible(true);
  };

  //saved data get
  useEffect(() => {
    const getUserData = async () => {
      try {
        const [savedName, savedLastName, savedPhone, saveEmail, savePassword] =
          await Promise.all([
            StorageService.getItem(StorageKeys.UserName),
            StorageService.getItem(StorageKeys.UserLastName),
            StorageService.getItem(StorageKeys.UserMobile),
            StorageService.getItem(StorageKeys.UserEmail),
            StorageService.getItem(StorageKeys.UserPassword),
          ]);

        if (savedName) setName(savedName);
        if (savedLastName) setLastName(savedLastName);
        if (savedPhone) setMobile(savedPhone);
        if (saveEmail) setEmail(saveEmail);
        if (savePassword) setPassword(savePassword);
      } catch (error) {
        console.error('Error fetching user data from storage:', error);
      }
    };

    getUserData();
  }, []);

  //auto send OTP
  // ✅ Define sendOtp BEFORE useEffect
  const sendOtp = useCallback(async () => {
    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('phone_number', phone);

      const response = await axios.post(
        `${BASE_URL}/${ENDPOINTS.SEND_OTP}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );

      if (response.status === 200 || response.status === 201) {
        const data = response.data;
        if ((data?.status ?? '') === 'success') {
          console.log('✅ OTP sent successfully');
        } else {
          console.log('❌ Failed to send OTP');
        }
      } else {
        console.log('❌ Failed to send OTP');
      }
    } catch (error) {
      console.error('OTP error:', error);
    } finally {
      setLoading(false);
    }
  }, [phone]); // dependencies
  // ✅ Now useEffect comes AFTER
  useEffect(() => {
    sendOtp();
  }, [sendOtp]);

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text.slice(-1); // take only last digit
    setOtp(newOtp);

    // Focus next input if digit entered
    if (text && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }

    // If last input filled, optionally trigger submit here
  };

  const handleVerify = async () => {
    const enteredOtp = otp.join('').trim();

    if (!enteredOtp) {
      showError('Please enter the OTP.');
      return;
    }

    if (enteredOtp.length < 6) {
      showError('Incomplete OTP Please enter all 6 digits.');
      return;
    }

    setLoading(true);

    try {
      // Prepare form data
      const formData = new FormData();
      formData.append('phone_number', phone);
      formData.append('otp', enteredOtp);

      // API request
      const response = await axios.post(
        `${BASE_URL}/${ENDPOINTS.VERIFY_OTP}`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      if (response.status >= 200 && response.status < 300) {
        const data = response.data;

        if ((data?.status ?? '') === 'success') {
          // ✅ Correct OTP
          await RegisterApi();
        } else {
          // ❌ Invalid OTP
          showError('Invalid OTP. Please try again.');
          setOtp(['', '', '', '', '', '']);
          inputRefs.current[0]?.focus();
        }
      } else {
        showError('OTP verification failed. Please try again.');
      }
    } catch (error: any) {
      // ❌ Invalid OTP
      showError('Invalid OTP. Please try again.');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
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

  // Registration API
  const RegisterApi = async () => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('phone_number', phone);
      formData.append('password', password);
      formData.append('email', email);
      formData.append('first_name', name);
      formData.append('last_name', lastName);

      const response = await axios.post(
        `${BASE_URL}/${ENDPOINTS.CUSTOMER_REGISTRATION}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );

      if (response.status === 200 || response.status === 201) {
        navigation.navigate('LoginScreen');

        Snackbar.show({
          text: 'Account Verified successfully. Please Login!',
          duration: Snackbar.LENGTH_SHORT,
          backgroundColor: colors.green,
          textColor: '#fff',
        });
      } else {
        showError('Registration failed. Please try again.');
      }
    } catch (error: any) {
      console.error('Registration error:', error);

      if (error.response?.data) {
        const serverMessage =
          error.response.data.message || JSON.stringify(error.response.data);
        showError(`Error: ${serverMessage}`);
      } else {
        showError('Network error. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      <View style={styles.container}>
        <View style={styles.content}>
          {/* Back Button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Image
              source={require('../../assets/images/backarrow.png')}
              style={styles.back}
            />
          </TouchableOpacity>

          {/* Logo */}
          <Image
            source={require('../../assets/images/applogo.png')}
            style={styles.logo}
          />

          {/* Title */}
          <Text style={styles.title}>Enter the OTP sent to</Text>
          <Text style={styles.phoneNumber}>{phone}</Text>

          {/* OTP Input Boxes */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                style={styles.otpInput}
                maxLength={1}
                keyboardType="number-pad"
                value={digit}
                onChangeText={text => handleChange(text, index)}
                onKeyPress={e => handleKeyPress(e, index)}
                ref={ref => {
                  if (ref) inputRefs.current[index] = ref;
                }}
              />
            ))}
          </View>

          {/* Resend Code */}
          <Text style={styles.resendText}>
            Didn’t receive code?{' '}
            <Text
              style={styles.resendLink}
              onPress={async () => {
                await sendOtp(); // call API
                Snackbar.show({
                  text: 'OTP resent successfully',
                  duration: Snackbar.LENGTH_SHORT,
                  backgroundColor: colors.green,
                  textColor: '#fff',
                });
              }}
            >
              Resend Code
            </Text>
          </Text>
        </View>

        {/* Verify Button at Bottom */}
        <TouchableOpacity
          onPress={handleVerify}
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
      </View>

      {/* Custom alert */}
      <CustomAlert
        visible={alertVisible}
        message={alertMessage}
        onClose={() => setAlertVisible(false)}
      />
    </SafeAreaView>
  );
};

export default OTPScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.white },
  container: { flex: 1, padding: 20, justifyContent: 'space-between' },
  content: { flexGrow: 1 },
  backButton: {
    padding: 8,
  },
  back: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  logo: {
    height: 100,
    width: 100,
    marginTop: 25,
    marginBottom: 10,
    alignSelf: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '400',
    marginBottom: 1,
    marginTop: 10,
    color: colors.gray,
  },
  phoneNumber: { fontSize: 20, fontWeight: '400', marginBottom: 15 },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: colors.lightgraytoo,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 20,
  },
  resendText: { fontSize: 14, color: colors.gray, marginBottom: 30 },
  resendLink: { color: colors.primary, fontWeight: '600' },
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
  modal: { justifyContent: 'flex-end', margin: 0 },
  modalContent: {
    backgroundColor: colors.white,
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
});
