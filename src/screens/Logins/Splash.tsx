import React, { useState, useEffect } from 'react';
import {
  ImageBackground,
  Image,
  StyleSheet,
  Text,
  StatusBar,
  View,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types/types'; // Define your RootStackParamList type
import colors from '../../styles/colors';
import StorageService from '../../utils/StorageService';
import StorageKeys from '../../utils/StorageKeys';

// Define type for the navigation prop
type SplashScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Splash'
>;

type Props = {
  navigation: SplashScreenNavigationProp;
};

const Splash: React.FC<Props> = ({ navigation }) => {
  const [userLogin, setUserLogin] = useState<string | null>(null);
  const [userLoginLocationCheck, setUserLoginLocationCheck] = useState<
    string | null
  >(null);

  //Login
  useEffect(() => {
    const getUserLogin = async () => {
      const getStatus = await StorageService.getItem(StorageKeys.UserLogin);
      setUserLogin(getStatus);
    };
    getUserLogin();
  }, []);

  // location
  useEffect(() => {
    const getUserLocation = async () => {
      const getStatus = await StorageService.getItem(
        StorageKeys.userLoginLocationCheck,
      );
      setUserLoginLocationCheck(getStatus);
    };
    getUserLocation();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (userLogin === null && userLoginLocationCheck === null) {
        navigation.navigate('SlidesListScreens');
        return;
      }
      if (userLogin === 'yes') {
        navigation.navigate('BottomTabs');
      } else if (userLoginLocationCheck === 'NotSelect') {
        navigation.navigate('MapLocationScreen', { statusCheck: '0' });
      } else {
        navigation.navigate('SlidesListScreens');
      }
    }, 3000); // 3 seconds

    return () => clearTimeout(timer); // Clean up
  }, [userLogin, userLoginLocationCheck, navigation]);

  return (
    <ImageBackground
      source={require('../../assets/images/splashbg.png')} // Path to your background image
      style={styles.container} // Style for the container
    >
      {/* Hide status bar for full screen */}
      <StatusBar hidden />

      <View style={styles.logoWrapper}>
        <Image
          source={require('../../assets/images/applogo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent:'center', marginBottom: 15 }}>
        <Image
          source={require('../../assets/images/indiaflag.png')}
          style={styles.flagimagemage}
          resizeMode="contain"
        />
        <Text style={styles.flagtext}>Made in India</Text>
      </View>
    </ImageBackground>
  );
};

export default Splash;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoWrapper: {
    flex: 1,
    justifyContent: 'center',
  },

  logo: {
    alignSelf: 'center',
    width: '80%', // relative to screen width
    height: undefined,
    aspectRatio: 2, // adjust based on your logo (width ÷ height)
  },
  text: {
    fontSize: 30,
    marginTop: 15,
    color: colors.primary,
    fontWeight: 'bold',
  },
  flagimagemage: {
    width: 35, // relative to screen width
    height: 25,
  },
  flagtext: {
    fontSize: 15,
    color: colors.black,
    fontWeight: '400',
  },
});
