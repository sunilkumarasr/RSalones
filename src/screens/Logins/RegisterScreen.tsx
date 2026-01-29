import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  StatusBar,
  TextInput,
  ScrollView,
  Keyboard,
  ActivityIndicator,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/colors';
import CustomAlert from '../../components/CustomAlert';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';

const RegisterScreen = ({ navigation }: any) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // alert states
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  // show custom alert
  const showError = (msg: string) => {
    setAlertMessage(msg);
    setAlertVisible(true);
  };

  // email validation
  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.toLowerCase());
  };

  const handleRegister = async () => {
    Keyboard.dismiss();

    // validation
    if (!firstName.trim()) return showError('Please enter your first name.');
    if (!lastName.trim()) return showError('Please enter your last name.');
    if (!mobile || mobile.trim().length !== 10)
      return showError('Please enter a valid 10-digit mobile number.');
    if (!email || !validateEmail(email))
      return showError('Please enter a valid email address.');
    if (!password || password.length < 6)
      return showError('Password must be at least 6 characters.');

    //set fields
    await StorageService.setItem(StorageKeys.UserName, firstName);
    await StorageService.setItem(StorageKeys.UserLastName, lastName);
    await StorageService.setItem(StorageKeys.UserMobile, mobile);
    await StorageService.setItem(StorageKeys.UserEmail, email);
    await StorageService.setItem(StorageKeys.UserPassword, password);

    navigation.navigate('OTPScreen');
  };

  //password view
  const eyeIcon = require('../../assets/images/open_eye.png'); // 👈 eye image
  const eyeOffIcon = require('../../assets/images/close_eye.png'); // 👈 eye-off image
  const togglePasswordVisibility = () => {
    setIsPasswordVisible(prev => !prev);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar
        translucent={false}
        backgroundColor={colors.white}
        barStyle="dark-content"
      />

      {/* Back button */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ marginStart: 15, marginBottom: 15, marginTop: 15 }}
      >
        <Image
          source={require('../../assets/images/backarrow.png')}
          style={{ height: 20, width: 25, tintColor: colors.txtHeader }}
        />
      </TouchableOpacity>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={styles.container}>
              <View style={{ paddingHorizontal: 20 }}>
                <View style={styles.avatarContainer}>
                  <View style={styles.avatarCircle}>
                    <Image
                      source={require('../../assets/images/applogo.png')}
                      style={styles.avatarCamera}
                    />
                  </View>
                </View>

                <View style={styles.form}>
                  {/* First Name */}
                  <Text style={styles.label}>First Name</Text>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      placeholder="First Name"
                      value={firstName}
                      onChangeText={setFirstName}
                    />
                  </View>

                  {/* Last Name */}
                  <Text style={styles.label}>Last Name</Text>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      placeholder="Last Name"
                      value={lastName}
                      onChangeText={setLastName}
                    />
                  </View>

                  {/* Mobile */}
                  <Text style={styles.label}>Mobile Number</Text>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      placeholder="Mobile Number"
                      keyboardType="phone-pad"
                      maxLength={10}
                      value={mobile}
                      onChangeText={text =>
                        setMobile(text.replace(/[^0-9]/g, ''))
                      }
                    />
                  </View>

                  {/* Email */}
                  <Text style={styles.label}>Email Address</Text>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      placeholder="Email Address"
                      keyboardType="email-address"
                      value={email}
                      onChangeText={setEmail}
                    />
                  </View>

                  {/* Password */}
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

                  {/* Register Button */}

                  <TouchableOpacity
                    onPress={handleRegister}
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

                  {/* Already have account */}
                  <TouchableOpacity
                    style={{ alignItems: 'center', marginTop: 15 }}
                    onPress={() => navigation.goBack()}
                  >
                    <Text style={styles.Login}>
                      Already have an account?{' '}
                      <Text style={styles.link}>Login</Text>
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      {/* Custom alert */}
      <CustomAlert
        visible={alertVisible}
        message={alertMessage}
        onClose={() => setAlertVisible(false)}
      />
    </SafeAreaView>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarCircle: {
    backgroundColor: colors.primaryLight,
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCamera: {
    height: 100,
    width: 100,
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    marginTop: 5,
    color: colors.gray,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.lightgraytoo,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 5,
    width: '100%',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 10,
  },

  Login: {
    color: colors.gray,
    fontWeight: '400',
    fontSize: 14,
  },
  link: {
    color: colors.primary,
    fontWeight: '500',
    fontSize: 16,
  },
  iconContainer: {
    paddingHorizontal: 8,
  },
  icon: {
    width: 22,
    height: 22,
  },
  buttonWrapper: {
    borderRadius: 8,
    backgroundColor: colors.primary,
    overflow: 'hidden', // CRUCIAL for iOS gradient
    marginTop: 15,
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
});
