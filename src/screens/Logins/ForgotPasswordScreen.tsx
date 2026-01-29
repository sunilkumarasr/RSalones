import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  Keyboard,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types/types';
import colors from '../../styles/colors';
import LinearGradient from 'react-native-linear-gradient';
import CustomAlert from '../../components/CustomAlert';
import axios from 'axios';
import { BASE_URL, ENDPOINTS } from '../../api/api';

type ForgotPasswordScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ForgotPasswordScreen'
>;

type Props = {
  navigation: ForgotPasswordScreenNavigationProp;
};

const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  // show custom alert
  const showError = (msg: string) => {
    setAlertMessage(msg);
    setAlertVisible(true);
  };

  const handleContinue = async () => {
    Keyboard.dismiss();

    if (!phone.trim()) {
      return showError('Please enter mobile number.');
    }

    // validation
    if (!phone || phone.trim().length !== 10)
      return showError('Please enter a valid 10-digit mobile number.');

    try {
      setLoading(true);

      // Prepare form data
      const formData = new FormData();
      formData.append('phone_number', phone);

      // API request
      const response = await axios.post(
        `${BASE_URL}/${ENDPOINTS.FORGOTPASSWORD_SEND_OTP}`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      if (response.status === 200 || response.status === 201) {
        setLoading(false);

        navigation.navigate('OTPForgotPasswordScreen', {
          phone: phone,
        });
      } else {
        showError('Please try again.');
      }
    } catch (error: any) {
      console.error('error:', error);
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

  return (
    <SafeAreaView style={styles.statusContainer}>
      <StatusBar backgroundColor="white" barStyle="dark-content" />

      {/* 🔹 Header */}
      <TouchableOpacity
        onPress={() => {
          navigation.goBack();
        }}
        style={{ marginStart: 15, marginTop: 15 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image
            source={require('../../assets/images/backarrow.png')}
            style={{ height: 20, width: 25, tintColor: colors.txtHeader }}
          />
          <Text
            style={{ color: colors.txtHeader, fontSize: 18, marginLeft: 8 }}
          >
            Forgot Password
          </Text>
        </View>
      </TouchableOpacity>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <Image
            source={require('../../assets/images/applogo.png')}
            style={styles.logo}
          />

          {/* Phone Input */}
          <Text style={styles.label}>Mobile Number</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.prefix}>+91</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Mobile Number"
              keyboardType="phone-pad"
              value={phone}
              maxLength={10}
              onChangeText={text => {
                const digitsOnly = text.replace(/[^0-9]/g, '');

                // prevent starting with 0
                if (digitsOnly.length === 1 && digitsOnly[0] === '0') return;

                setPhone(digitsOnly.slice(0, 10));
              }}
            />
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



        </ScrollView>

        {/* Custom Alert */}
        <CustomAlert
          visible={alertVisible}
          message={alertMessage}
          onClose={() => setAlertVisible(false)}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({
  statusContainer: {
    flex: 1,
    backgroundColor: colors.white,
  },
  container: {
    flex: 1,
    marginTop: -60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 30,
    borderRadius: 27,
    alignSelf: 'center',
    backgroundColor: colors.white,
    elevation: 5,
    shadowColor: colors.black,
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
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
  Clabel: {
    alignSelf: 'flex-start',
    fontSize: 17,
    marginStart: 25,
    marginBottom: 10,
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
    width: '50%',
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
  iconContainer: {
    paddingHorizontal: 8,
  },
  icon: {
    width: 22,
    height: 22,
  },
});
