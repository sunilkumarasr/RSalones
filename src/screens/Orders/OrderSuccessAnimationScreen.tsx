import React, { useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  BackHandler,
  Image,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types/types';
import Colors from '../../styles/colors';

type OrderSuccessScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'OrderSuccessAnimationScreen'
>;

interface Props {
  navigation: OrderSuccessScreenNavigationProp;
}

const OrderSuccessAnimationScreen: React.FC<Props> = ({ navigation }) => {
  const handleOk = useCallback(() => {
    navigation.replace('BottomTabs');
  }, [navigation]);

  useEffect(() => {
    const backAction = () => {
      handleOk();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [handleOk]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/success.png')}
        style={styles.image}
      />

      <Text style={styles.orderText}>Thank you for ordering!</Text>

      <Text style={styles.orderTextDec}>
        Your order has been confirmed soon. You will receive an email shortly.
      </Text>

      <TouchableOpacity style={styles.okButton} onPress={handleOk}>
        <Text style={styles.okButtonText}>OK</Text>
      </TouchableOpacity>
    </View>
  );
};

export default OrderSuccessAnimationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  image: {
    height: 100,
    width: 100,
    marginBottom: 10,
  },
  orderText: {
    color: Colors.black,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 10,
  },
  orderTextDec: {
    color: Colors.lightgray,
    fontSize: 14,
    marginHorizontal: 25,
    textAlign: 'center',
    marginTop: 10,
  },
  okButton: {
    alignSelf: 'center',
    width: 150,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 40,
    marginTop: 15,
  },
  okButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});