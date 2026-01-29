import React from 'react';
import 'react-native-gesture-handler';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message'; 
import { RootStackParamList } from './src/types/types';

import Splash from './src/screens/Logins/Splash.tsx';
import LoginScreen from './src/screens/Logins/LoginScreen.tsx';
import OTPScreen from './src/screens/Logins/OTPScreen.tsx';
import RegisterScreen from './src/screens/Logins/RegisterScreen.tsx';
import BottomTabs from './src/screens/BottomTabs.tsx';
import SlidesListScreens from './src/screens/Logins/SlidesListScreens.tsx';
import SaloonesDetailsScreen from './src/screens/SaloonesDetailsScreen.tsx';
import CartScreen from './src/screens/CartScreen.tsx';
import MyProfile from './src/screens/Menu/MyProfile.tsx';
import SearchSalonScreen from './src/screens/SearchSaloones/SearchSalonScreen.tsx';
import FaqScreen from './src/screens/Menu/FaqScreen.tsx';
import PrivacyPolicyScreen from './src/screens/Menu/PrivacyPolicyScreen.tsx';
import TermsAndConditionsScreen from './src/screens/Menu/TermsAndConditionsScreen.tsx';
import EditProfileScreen from './src/screens/Menu/EditProfileScreen.tsx';
import ServiceScreen from './src/screens/ServiceScreen.tsx';
import CustomAlert from './src/components/CustomAlert.tsx';
import AutoScrollImagesSalone from './src/components/AutoScrollImagesSalone.tsx';
import HomeBanners from './src/components/HomeBanners.tsx';
import ZoomImageGallery from './src/screens/ZoomImageGallery.tsx';
import OrderSuccessAnimationScreen from './src/screens/Orders/OrderSuccessAnimationScreen.tsx';
import MySaloneOrderDetailsScreen from './src/screens/Orders/MySaloneOrderDetailsScreen.tsx';
import RefundScreen from './src/screens/Menu/RefundScreen.tsx';
import LocationSelect from './src/screens/Logins/LocationSelect.tsx';
import MapLocationScreen from './src/screens/Logins/MapLocationScreen.tsx';
import BookingScreen from './src/screens/Orders/BookingScreen.tsx';
import SearchSpaScreen from './src/screens/SearchSaloones/SearchSpaScreen.tsx';
import SearchClinicScreen from './src/screens/SearchSaloones/SearchClinicScreen.tsx';
import SearchHairExtensionsScreen from './src/screens/SearchSaloones/SearchHairExtensionsScreen.tsx';
import ForgotPasswordScreen from './src/screens/Logins/ForgotPasswordScreen.tsx';
import OTPForgotPasswordScreen from './src/screens/Logins/OTPForgotPasswordScreen.tsx';
import CreateNewPassword from './src/screens/Logins/CreateNewPassword.tsx';
import ShopProductdetails from './src/screens/ShopProductdetails.tsx';



const Stack = createStackNavigator<RootStackParamList>();

const App = () => {
  return (
    <SafeAreaProvider>
       <StatusBar
        translucent={false}
        backgroundColor="#ff4400"
        barStyle="light-content"
        hidden={false}
      />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Splash" component={Splash} />
          <Stack.Screen name="LoginScreen" component={LoginScreen} />
          <Stack.Screen name="OTPScreen" component={OTPScreen} />
          <Stack.Screen name="RegisterScreen" component={RegisterScreen} />
          <Stack.Screen name="BottomTabs" component={BottomTabs} />
          <Stack.Screen name="SlidesListScreens" component={SlidesListScreens} />
          <Stack.Screen name="SaloonesDetailsScreen" component={SaloonesDetailsScreen} />
          <Stack.Screen name="CartScreen" component={CartScreen} />
          <Stack.Screen name="MyProfile" component={MyProfile} />
          <Stack.Screen name="SearchSalonScreen" component={SearchSalonScreen} />
          <Stack.Screen name="FaqScreen" component={FaqScreen} />
          <Stack.Screen name="PrivacyPolicyScreen" component={PrivacyPolicyScreen} />
          <Stack.Screen name="TermsAndConditionsScreen" component={TermsAndConditionsScreen} />
          <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} />
          <Stack.Screen name="ServiceScreen" component={ServiceScreen} />
          <Stack.Screen name="CustomAlert" component={CustomAlert} />
          <Stack.Screen name="AutoScrollImagesSalone" component={AutoScrollImagesSalone} />
          <Stack.Screen name="ZoomImageGallery" component={ZoomImageGallery} />
          <Stack.Screen name="HomeBanners" component={HomeBanners} />
          <Stack.Screen name="OrderSuccessAnimationScreen" component={OrderSuccessAnimationScreen} />
          <Stack.Screen name="MySaloneOrderDetailsScreen" component={MySaloneOrderDetailsScreen} />
          <Stack.Screen name="RefundScreen" component={RefundScreen} />
          <Stack.Screen name="LocationSelect" component={LocationSelect} />
          <Stack.Screen name="MapLocationScreen" component={MapLocationScreen} />
          <Stack.Screen name="BookingScreen" component={BookingScreen} />
          <Stack.Screen name="SearchSpaScreen" component={SearchSpaScreen} />
          <Stack.Screen name="SearchClinicScreen" component={SearchClinicScreen} />
          <Stack.Screen name="SearchHairExtensionsScreen" component={SearchHairExtensionsScreen} />
          <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />
          <Stack.Screen name="OTPForgotPasswordScreen" component={OTPForgotPasswordScreen} />
          <Stack.Screen name="CreateNewPassword" component={CreateNewPassword} />
          <Stack.Screen name="ShopProductdetails" component={ShopProductdetails} />
          
          
        </Stack.Navigator>
      </NavigationContainer>
       <Toast />
    </SafeAreaProvider>
  ); 
};

export default App;