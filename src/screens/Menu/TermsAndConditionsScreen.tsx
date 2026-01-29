import React, { useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import colors from '../../styles/colors';
import { ENDPOINTS } from '../../api/api';

const TermsAndConditionsScreen = ({ navigation }: any) => {
    useEffect(() => {
    // show status bar
    StatusBar.setHidden(false);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* 👇 Show the status bar */}
      <StatusBar
        translucent={false}
        backgroundColor={colors.white}
        barStyle="dark-content"
      />

      {/* 👇 Header below the status bar */}
       <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ marginStart: 15, marginBottom: 15, marginTop: 15 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image
            source={require('../../assets/images/backarrow.png')}
            style={{ height: 20, width: 25, tintColor: colors.txtHeader }}
          />
          <Text
            style={{
              color: colors.txtHeader ,
              fontSize: 18,
              marginLeft: 8,
            }}
          >
            Terms and Conditions
          </Text>
        </View>
      </TouchableOpacity>

      {/* 👇 Web content */}
      <WebView
        source={{ uri: `${ENDPOINTS.TERMSANDCONDITIONS}` }}
        startInLoadingState={true}
        style={styles.webview}
        // Add WebView-specific styling for proper fit
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    </SafeAreaView>
  );
};

export default TermsAndConditionsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backIcon: {
    height: 20,
    width: 25,
    tintColor: colors.txtHeader,
  },
  headerText: {
    color: colors.txtHeader,
    fontSize: 18,
    marginLeft: 8,
  },
  webview: {
    flex: 1,
    marginHorizontal: 15,
  },
});