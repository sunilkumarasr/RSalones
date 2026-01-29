import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  StatusBar,
  Modal,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '../../styles/colors';
import Share from 'react-native-share';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';
import axios from 'axios';
import { BASE_URL, ENDPOINTS } from '../../api/api';
import Snackbar from 'react-native-snackbar';

const MyProfile = ({ navigation }: any) => {
  const [name, setName] = useState<string | null>(null);
  const [phone, setMobile] = useState<string | null>(null);
  const [isVisibleDeleteAccount, setIsVisibleDeleteAccount] = useState(false);
  const [isVisibleLogout, setIsVisibleLogout] = useState(false);
  const [loading, setLoading] = useState(true);

  //saved data get
  useEffect(() => {
    const getUserData = async () => {
      try {
        const [savedName, savedPhone] = await Promise.all([
          StorageService.getItem(StorageKeys.UserName),
          StorageService.getItem(StorageKeys.UserMobile),
        ]);

        if (savedName) setName(savedName);
        if (savedPhone) setMobile(savedPhone);
      } catch (error) {
        console.error('Error fetching user data from storage:', error);
      }
    };
    getUserData();
  }, []);

  const appShare = async () => {
    const shareOptions = {
      title: 'Share App',
      message: 'Check out this app!',
      url: 'https://play.google.com/store/apps/details?id=com.rsaloons.rsaloonspersonalcare', // or use a Play Store / App Store link
    };

    try {
      await Share.open(shareOptions);
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  // Delete Account
  const handleDeleteAccount = async () => {
    try {
      setIsVisibleDeleteAccount(false);
      setLoading(true);

      const userID = await StorageService.getItem(StorageKeys.UserId);
      const token = await StorageService.getItem(StorageKeys.UserTokenAccess);

      console.log('Deleting userID:', userID);
      console.log('Auth token:', token?.slice(0, 20) + '...');

      if (!userID) {
        Alert.alert('Error', 'User ID not found in storage.');
        return;
      }

      const response = await axios.delete(
        `${BASE_URL}/${ENDPOINTS.DELETE_ACCOUNT}/${userID}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log('Delete response:', response.status);

      if (response.status === 204 || response.status === 200) {
        Snackbar.show({
          text: 'Your account has been deleted successfully.',
          duration: Snackbar.LENGTH_SHORT,
          backgroundColor: colors.green,
          textColor: '#fff',
        });

        await StorageService.clearAll();
        navigation.reset({ index: 0, routes: [{ name: 'LoginScreen' }] });
      } else {
        Alert.alert('Error', 'Failed to delete account. Please try again.');
      }
    } catch (error: any) {
      console.error('Delete account error:', error.response?.data || error);

      Alert.alert(
        'Error',
        error.response?.data?.message ||
          'No customer account matches the given query. Please verify your ID or token.',
      );
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    setIsVisibleLogout(false);

    // 👉 Add your logout logic here
    console.log('User logged out');
    await StorageService.clearAll();

    // Example: Navigate to login screen
    navigation.reset({
      index: 0,
      routes: [{ name: 'LoginScreen' }],
    });
  };

  useEffect(() => {
    // show status bar
    StatusBar.setHidden(false);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      {/* 👇 Show the status bar */}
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
            style={{
              color: colors.txtHeader,
              fontSize: 18,
              marginLeft: 8,
            }}
          >
            My Account
          </Text>
        </View>
      </TouchableOpacity>

      <ScrollView>
        <View style={styles.container}>
          <View style={styles.profileSection}>
            {/* Main row container */}
            <View style={styles.mainRow}>
              <Image
                source={require('../../assets/images/userProfile.png')}
                style={{
                  height: 45,
                  width: 45,
                  marginEnd: 15,
                }}
              />
              {/* User Info */}
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{name}</Text>
                <Text style={styles.userPhone}>{phone}</Text>
              </View>

              {/* Edit Button */}
              <TouchableOpacity
                onPress={() => navigation.navigate('EditProfileScreen')}
              >
                <View style={{ flexDirection: 'row' }}>
                  <Image
                    source={require('../../assets/images/edit.png')}
                    style={{
                      width: 12,
                      height: 12,
                      tintColor: colors.primary,
                      alignSelf: 'center',
                      marginEnd: 5,
                    }}
                  />
                  <Text style={styles.editButtonText}>Edit</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          
          <View style={styles.inputcard}>
            <TouchableOpacity
              onPress={() => navigation.navigate('BookingScreen')}
            >
              <View style={styles.inputContainer}>
                <View>
                  <Image
                    source={require('../../assets/images/myappointment.png')}
                    style={styles.imgcard}
                  />
                </View>
                <Text style={styles.titleText}> My Appoinments</Text>
                <Image
                  source={require('../../assets/images/rightarrow.png')}
                  style={styles.imagmove}
                />
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.generalview}>
            <TouchableOpacity style={styles.inputContainer} onPress={appShare}>
              <View>
                <Image
                  source={require('../../assets/images/share.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> Share App</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.generalview}>
            <TouchableOpacity onPress={() => navigation.navigate('FaqScreen')}>
              <View style={styles.inputContainer}>
                <View>
                  <Image
                    source={require('../../assets/images/faq.png')}
                    style={styles.imgcard}
                  />
                </View>
                <Text style={styles.titleText}> FAQ's</Text>
                <Image
                  source={require('../../assets/images/rightarrow.png')}
                  style={styles.imagmove}
                />
              </View>
            </TouchableOpacity>

            <View style={styles.cardViewLine} />

            <TouchableOpacity
              onPress={() => navigation.navigate('TermsAndConditionsScreen')}
            >
              <View style={styles.inputContainer}>
                <View>
                  <Image
                    source={require('../../assets/images/terms.png')}
                    style={styles.imgcard}
                  />
                </View>
                <Text style={styles.titleText}> Terms & Conditions</Text>
                <Image
                  source={require('../../assets/images/rightarrow.png')}
                  style={styles.imagmove}
                />
              </View>
            </TouchableOpacity>

            <View style={styles.cardViewLine} />

            <TouchableOpacity
              onPress={() => navigation.navigate('PrivacyPolicyScreen')}
            >
              <View style={styles.inputContainer}>
                <Image
                  source={require('../../assets/images/privacypolicy.png')}
                  style={styles.imgcard}
                />
                <Text style={styles.titleText}>Privacy Policy</Text>
                <Image
                  source={require('../../assets/images/rightarrow.png')}
                  style={styles.imagmove}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('RefundScreen')}
            >
              <View style={styles.inputContainer}>
                <Image
                  source={require('../../assets/images/refund.png')}
                  style={styles.imgcard}
                />
                <Text style={styles.titleText}>Refund Policy</Text>
                <Image
                  source={require('../../assets/images/rightarrow.png')}
                  style={styles.imagmove}
                />
              </View>
            </TouchableOpacity>

            <View style={styles.cardViewLine} />

            <TouchableOpacity onPress={() => setIsVisibleDeleteAccount(true)}>
              <View style={styles.inputContainer}>
                <View>
                  <Image
                    source={require('../../assets/images/deleteaccount.png')}
                    style={styles.imgcard}
                  />
                </View>
                <Text style={styles.titleText}> Delete Account</Text>
                <Image
                  source={require('../../assets/images/rightarrow.png')}
                  style={styles.imagmove}
                />
              </View>
            </TouchableOpacity>

            <View style={styles.cardViewLine} />

            <TouchableOpacity onPress={() => setIsVisibleLogout(true)}>
              <View style={styles.inputContainer}>
                <View>
                  <Image
                    source={require('../../assets/images/logout.png')}
                    style={styles.imgcard}
                  />
                </View>
                <Text style={styles.titleText}> Logout</Text>
                <Image
                  source={require('../../assets/images/rightarrow.png')}
                  style={styles.imagmove}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* CENTER Delete Account MODAL */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isVisibleDeleteAccount}
        onRequestClose={() => setIsVisibleDeleteAccount(false)}
      >
        <View style={styles.centeredOverlayDeleteAccount}>
          <View style={styles.centerModalContainerDeleteAccount}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <Image
                source={require('../../assets/images/deleteaccount.png')}
                style={styles.warningIcon}
              />

              <Text style={styles.modalTitleDelete}>Delete Account</Text>
            </View>

            <Text style={styles.modalSubtitleDelete}>
              Are you sure you want to delete your account?
            </Text>

            <View style={styles.buttonRowDelete}>
              <TouchableOpacity
                style={styles.cancelButtonDelete}
                onPress={() => setIsVisibleDeleteAccount(false)}
              >
                <Text style={styles.cancelTextDelete}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButtonDelete}
                onPress={handleDeleteAccount}
              >
                <Text style={styles.confirmTextDelete}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* BOTTOM LOGOUT MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isVisibleLogout}
        onRequestClose={() => setIsVisibleLogout(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              Are you sure you want to logout?
            </Text>

            <View style={styles.logoutButtonContainer}>
              <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
              >
                <Text style={styles.logoutText}>Yes</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setIsVisibleLogout(false)}
              >
                <Text style={styles.cancelText}>No</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default MyProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  topview: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginBottom: 6,
    padding: 5,
    alignItems: 'center',
  },
  card: {
    height: 30,
    width: 30,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: colors.white,
    elevation: 3,
    marginLeft: 10,
    marginTop: 15,
    justifyContent: 'center',
  },
  imag: {
    height: 12,
    width: 12,
  },
  headerText: {
    color: colors.blue,
    fontSize: 22,
    marginLeft: 80,
  },
  imgcard: {
    height: 20,
    width: 20,
    marginRight: 10,
  },
  profileSection: {
    marginTop: 10,
    marginBottom: 10,
    marginLeft: 10,
    marginRight: 10,
    borderRadius: 10,
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    overflow: 'hidden',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 17,
    color: colors.black,
    marginBottom: 1,
    fontWeight: '400',
  },
  userPhone: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '300',
  },
  editButtonText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '400',
  },
  savingsContainer: {
    backgroundColor: colors.blue,
    borderRadius: 5,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderColor: colors.lightblue,
  },
  savingsText: {
    color: colors.white,
    padding: 8,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  generalview: {
    borderColor: colors.white,
    borderWidth: 1,
    borderRadius: 15,
    backgroundColor: colors.white,
    elevation: 6,
    marginTop: 5,
    marginBottom: 5,
    marginHorizontal: 10,
  },

  titleView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginLeft: 25,
    marginRight: 25,
    marginBottom: 10,
  },

  viewLine: {
    flex: 1,
    height: 0.4,
    backgroundColor: colors.lightgray,
  },
  textheading: {
    marginHorizontal: 10,
    fontSize: 15,
    fontWeight: '400',
    color: colors.black,
  },

  cardViewLine: {
    flex: 1,
    height: 0.5,
    marginLeft: 20,
    marginRight: 20,
    backgroundColor: colors.lightgraytoo,
  },

  inputcard: {
    borderColor: colors.white,
    borderRadius: 15,
    backgroundColor: colors.white,
    marginTop: 5,
    marginBottom: 5,
    marginHorizontal: 10,
    elevation: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomColor: 'lightgray',
  },
  inputContainer1: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomColor: 'lightgray',
  },
  titleText: {
    flex: 1,
    fontSize: 14,
    color: colors.black,
    fontWeight: '400',
  },
  icon: {
    marginRight: 10,
  },
  imagmove: {
    height: 15,
    width: 15,
    tintColor: colors.lightgray,
  },
  moreconatiner: {
    borderColor: colors.white,
    borderRadius: 10,
    backgroundColor: colors.white,
    marginTop: 10,
    marginHorizontal: 10,
    elevation: 6,
  },
  socialimg: {
    height: 40,
    width: 40,
    marginTop: 10,
  },
  followus: {
    flexDirection: 'row',
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    backgroundColor: colors.white,
    padding: 20,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '400',
    textAlign: 'center',
  },

  logoutButtonContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    padding: 20,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    justifyContent: 'space-between',
    gap: 10, // or use marginRight/marginLeft if gap doesn't work in your RN version
  },

  logoutButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },

  cancelButton: {
    flex: 1,
    backgroundColor: colors.gray,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },

  logoutText: {
    color: colors.white,
    fontWeight: 'bold',
  },

  cancelText: {
    color: colors.white,
    fontWeight: 'bold',
  },

  centeredOverlayDeleteAccount: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  centerModalContainerDeleteAccount: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
    elevation: 10, // shadow for Android
    shadowColor: '#000', // shadow for iOS
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },

  warningIcon: {
    width: 35,
    height: 35,
    tintColor: colors.primary,
  },

  modalTitleDelete: {
    fontSize: 17,
    fontWeight: '500',
    color: '#D32F2F', // red for delete
    marginStart: 10,
    textAlign: 'center',
  },

  modalSubtitleDelete: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
  },

  buttonRowDelete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },

  cancelButtonDelete: {
    flex: 1,
    backgroundColor: '#E0E0E0',
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },

  confirmButtonDelete: {
    flex: 1,
    backgroundColor: '#D32F2F',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  cancelTextDelete: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },

  confirmTextDelete: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
