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
import { RouteProp } from '@react-navigation/native';
import colors from '../../styles/colors';
import LinearGradient from 'react-native-linear-gradient';
import CustomAlert from '../../components/CustomAlert';
import axios from 'axios';
import { BASE_URL, ENDPOINTS } from '../../api/api';
import Snackbar from 'react-native-snackbar';

//
type CreateNewPasswordNavigationProp = StackNavigationProp<
  RootStackParamList,
  'CreateNewPassword'
>;

type CreateNewPasswordRouteProp = RouteProp<
  RootStackParamList,
  'CreateNewPassword'
>;

type Props = {
  navigation: CreateNewPasswordNavigationProp;
  route: CreateNewPasswordRouteProp;
};

const CreateNewPassword: React.FC<Props> = ({ navigation, route }) => {
  const { reset_token } = route.params;
  const [password, setPassword] = useState('');
  const [cPassword, setCPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [iscPasswordVisible, setIscPasswordVisible] = useState(false);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  // show custom alert
  const showError = (msg: string) => {
    setAlertMessage(msg);
    setAlertVisible(true);
  };

  const handleContinue = async () => {
    Keyboard.dismiss();

    if (!password.trim() || !cPassword.trim()) {
      return showError('Please fill in all fields.');
    }

    // validation
    if (!password || password.trim().length < 6) {
      return showError('Password must be at least 6 characters.');
    }

    if (!cPassword || cPassword.trim().length < 6) {
      return showError('Confirm Password must be at least 6 characters.');
    }

    if (password !== cPassword) {
      return showError('Password and confirm password do not match.');
    }

    try {
      setLoading(true);

      // Prepare form data
      const formData = new FormData();
      formData.append('reset_token', reset_token);
      formData.append('new_password', password);

      // API request
      const response = await axios.post(
        `${BASE_URL}/${ENDPOINTS.CREATE_PASSWORD}`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      if (response.status === 200 || response.status === 201) {
        setLoading(false);
        Snackbar.show({
          text: 'successfully',
          duration: Snackbar.LENGTH_SHORT,
          backgroundColor: colors.green,
          textColor: '#fff',
        });
        navigation.navigate('LoginScreen');
      } else {
        showError('Create password failed. Please try again.');
      }
    } catch (error: any) {
      console.error('Create password error:', error);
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

  //password view
  const eyeIcon = require('../../assets/images/open_eye.png'); // 👈 eye image
  const eyeOffIcon = require('../../assets/images/close_eye.png'); // 👈 eye-off image
  const togglePasswordVisibility = () => {
    setIsPasswordVisible(prev => !prev);
  };

  const toggleCPasswordVisibility = () => {
    setIscPasswordVisible(prev => !prev);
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
            Create New Password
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

          {/*C Password Input */}
          <Text style={styles.label}>Confirm Password</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              secureTextEntry={!iscPasswordVisible}
              maxLength={8}
              value={cPassword}
              onChangeText={setCPassword}
              placeholderTextColor="#888"
            />

            <TouchableOpacity
              style={styles.iconContainer}
              onPress={toggleCPasswordVisibility}
              activeOpacity={0.7}
            >
              <Image
                source={iscPasswordVisible ? eyeOffIcon : eyeIcon}
                style={styles.icon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            onPress={handleContinue}
            disabled={loading}
            activeOpacity={0.8}
            style={styles.buttonWrapper}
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

export default CreateNewPassword;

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
  iconContainer: {
    paddingHorizontal: 8,
  },
  icon: {
    width: 22,
    height: 22,
  },
});
