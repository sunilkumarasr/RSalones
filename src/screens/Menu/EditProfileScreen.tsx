import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  StatusBar,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Keyboard,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import colors from '../../styles/colors';
import CustomAlert from '../../components/CustomAlert';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import { BASE_URL, ENDPOINTS } from '../../api/api';
import Snackbar from 'react-native-snackbar';

const EditProfileScreen = ({ navigation }: any) => {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [mobile, setMobile] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [loading, setLoading] = useState(false);

  // Add this above return
  const genders = ['Male', 'Female'];

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  // show custom alert
  const showError = (msg: string) => {
    setAlertMessage(msg);
    setAlertVisible(true);
  };

  // 🔑 Fetch User Token
  useEffect(() => {
    const getUserTokenAccess = async () => {
      const savedTokenAccess = await StorageService.getItem(
        StorageKeys.UserTokenAccess,
      );
      setUserToken(savedTokenAccess);
    };
    getUserTokenAccess();
  }, []);
  //mobile
  useEffect(() => {
    const getUserMobile = async () => {
      const savedMobile = await StorageService.getItem(StorageKeys.UserMobile);
      setMobile(savedMobile);
    };
    getUserMobile();
  }, []);
  //email
  useEffect(() => {
    const getUserEmail = async () => {
      const savedEmail = await StorageService.getItem(StorageKeys.UserEmail);
      setEmail(savedEmail);
    };
    getUserEmail();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!userToken) return; // wait until token is available

      try {
        // Fetch user info
        const url = `${BASE_URL}/${ENDPOINTS.GET_PROFILE}`;

        const response = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${userToken}`,
            'Content-Type': 'application/json',
          },
        });

        const data = response.data;

        setFirstName(data.first_name || '');
        setLastName(data.last_name || '');
        setGender(data.gender || '');
        setAge(data.age ? String(data.age) : '');
        setAddressLine1(data.address_line1 || '');
        setAddressLine2(data.address_line2 || '');
        setCity(data.city || '');
        setStateName(data.state || '');
        setPostalCode(data.postal_code || '');
        setCountry(data.country || '');
      } catch (error) {
        console.error('Error fetching user info:', error);
        showError('Failed to load user data.');
      }
    };

    fetchData();
  }, [userToken]);

  const UpdateProfile = async () => {
    
    Keyboard.dismiss();

    // Basic validation
    if (!firstName.trim()) return showError('Please enter first name');
    if (!lastName.trim()) return showError('Please enter last name');
    if (!gender.trim()) return showError('Please select gender');
    if (!age.trim() || isNaN(Number(age)) || Number(age) <= 0)
      return showError('Please enter a valid age');
    if (!addressLine1.trim()) return showError('Please enter address line 1');
    if (!city.trim()) return showError('Please enter city');
    if (!stateName.trim()) return showError('Please enter state');
    if (!postalCode.trim()) return showError('Please enter postal code');
    if (!country.trim()) return showError('Please enter country');

    try {

      setLoading(true);

      const payload = {
        first_name: firstName,
        last_name: lastName,
        gender: gender,
        age: Number(age),
        address_line1: addressLine1,
        address_line2: addressLine2,
        city: city,
        state: stateName,
        postal_code: postalCode,
        country: country,
        latitude: null,
        longitude: null,
        google_map_url: null,
      };

      const url = `${BASE_URL}/${ENDPOINTS.UPDATE_PROFILE}`;

      const response = await axios.patch(url, payload, {
        headers: {
          Authorization: `Bearer ${userToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 200) {
        setLoading(false);
        Snackbar.show({
          text: 'Profile updated successfully',
          duration: Snackbar.LENGTH_SHORT,
          backgroundColor: colors.green,
        });

        navigation.navigate('BottomTabs');
      } else {
        showError('Update failed');
        setLoading(false);
      }
    } catch (error: any) {
      setLoading(false);
      console.error('Update error:', error);
      showError('Network error. Try again.');
    }
    finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar
        translucent={false}
        backgroundColor={colors.white}
        barStyle="dark-content"
      />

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
            Edit Profile
          </Text>
        </View>
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* <View style={styles.avatarContainer}>
            <View style={styles.avatarCircle}>
              <Image
                source={require('../assets/images/editprofileuser.png')}
                style={styles.avatarCamera}
              />
            </View>
            <TouchableOpacity style={styles.addButton}>
              <Image
                source={require('../assets/images/edit.png')}
                style={styles.addCamera}
              />
            </TouchableOpacity>
          </View> */}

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
                value={mobile ?? ''}
                editable={false}
              />
            </View>

            {/* Email */}
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Email Address"
                value={email ?? ''}
                editable={false}
              />
            </View>

            {/* Other Fields */}
            <Text style={styles.label}>Gender</Text>
            <View
              style={{ flexDirection: 'row', marginTop: 5, marginBottom: 10 }}
            >
              {genders.map(g => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setGender(g)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    alignContent: 'space-between',
                    marginRight: 20,
                  }}
                >
                  <View
                    style={{
                      height: 20,
                      width: 20,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: colors.gray,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {gender === g && (
                      <View
                        style={{
                          height: 12,
                          width: 12,
                          borderRadius: 6,
                          backgroundColor: colors.primary,
                        }}
                      />
                    )}
                  </View>
                  <Text style={{ marginLeft: 8 }}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Age</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Age"
                keyboardType="number-pad"
                value={age}
                onChangeText={setAge}
                maxLength={2}
              />
            </View>

            <Text style={styles.label}>Address Line 1</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Address Line 1"
                value={addressLine1}
                onChangeText={setAddressLine1}
              />
            </View>

            <Text style={styles.label}>Address Line 2</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Address Line 2"
                value={addressLine2}
                onChangeText={setAddressLine2}
              />
            </View>

            <Text style={styles.label}>City</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={city}
                onChangeText={setCity}
              />
            </View>

            <Text style={styles.label}>State</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={stateName}
                onChangeText={setStateName}
              />
            </View>

            <Text style={styles.label}>Postal Code</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                value={postalCode}
                onChangeText={setPostalCode}
                maxLength={6}
              />
            </View>

            <Text style={styles.label}>Country</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={country}
                onChangeText={setCountry}
              />
            </View>

            {/* Save Button */}
            <TouchableOpacity
              onPress={UpdateProfile}
              disabled={loading}
              activeOpacity={0.8}
              style={styles.buttonWrapper} // wrapper for proper sizing
            >
              <View style={styles.button}>
                {loading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.buttonText}>Update</Text>
                )}
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Custom Alert */}
      {alertVisible && (
        <CustomAlert
          message={alertMessage}
          onClose={() => setAlertVisible(false)}
          visible={alertVisible}
        />
      )}
    </SafeAreaView>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
  avatarContainer: { alignItems: 'center', marginBottom: 30 },
  avatarCircle: {
    backgroundColor: colors.primaryLight,
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    position: 'absolute',
    bottom: 8,
    right: '35%',
    backgroundColor: colors.lightgray,
    borderRadius: 15,
    padding: 3,
  },
  avatarCamera: { height: 80, width: 80, tintColor: colors.primary },
  addCamera: { height: 15, width: 15, tintColor: colors.primary },
  form: { width: '100%' },
  label: { fontSize: 14, marginTop: 5, color: colors.gray },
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
  input: { flex: 1, fontSize: 16, paddingVertical: 10 },
  buttonWrapper: {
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
});
