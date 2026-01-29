import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import AppIntroSlider from 'react-native-app-intro-slider';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../types/types';
import Colors from '../../styles/colors';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

type OnboardingNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'SlidesListScreens'
>;

const { width } = Dimensions.get('window');

const slides = [
  {
    key: 'one',
    title: 'Mens Saloon Parlour',
    text: 'Good hair days dont just happen they are crafted by talented hands. ...',
    image: require('../../assets/images/slide1.jpeg'),
  },
  {
    key: 'two',
    title: 'Beauty services',
    text: 'Facials, hair styling, waxing, manicures, and pedicures.',
    image: require('../../assets/images/beautyslide.jpg'),
  },
  {
    key: 'three',
    title: 'Hair Services',
    text: 'A hair salon is a business that provides clients with a variety of hair-related services.',
    image: require('../../assets/images/slide2.jpeg'),
  },
];

const SlidesListScreens = () => {
  const navigation = useNavigation<OnboardingNavigationProp>();
  const sliderRef = React.useRef<AppIntroSlider>(null);
  const [currentIndex, setCurrentIndex] = React.useState(0);

  const _renderItem = ({ item }: any) => {
    return (
      <View style={styles.slide}>
        <Image source={item.image} style={styles.image} />
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.text}>{item.text}</Text>
      </View>
    );
  };

  const _renderDoneButton = () => {
    return (
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.getStartedButton}
          onPress={() => navigation.navigate('LoginScreen')}
        >
          <Text style={styles.getStartedText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    );
  };
  const _renderNextButton = () => {
    return (
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          onPress={() => {
            if (sliderRef.current) {
              sliderRef.current.goToSlide(currentIndex + 1, true);
            }
          }}
          style={styles.nextButtonWrapper} // add wrapper style
        >
          <View style={styles.nextButton}>
            <Text style={styles.nextText}>Next</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const _renderSkipButton = () => {
    return (
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          onPress={() => navigation.navigate('LoginScreen')}
          style={styles.skipWrapper} // add wrapper style
        >
          <Text style={styles.skip}>Skip</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <AppIntroSlider
        ref={sliderRef}
        renderItem={_renderItem}
        data={slides}
        onDone={() => navigation.navigate('LoginScreen')}
        renderDoneButton={_renderDoneButton}
        renderNextButton={_renderNextButton}
        renderSkipButton={_renderSkipButton}
        showSkipButton
        onSlideChange={index => setCurrentIndex(index)}
        dotStyle={styles.dot}
        activeDotStyle={styles.activeDot}
      />
    </SafeAreaView>
  );
};

export default SlidesListScreens;

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 200,
    paddingHorizontal: 20,
    backgroundColor: Colors.white,
  },
  image: {
    width: 300,
    height: 300,
    resizeMode: 'contain',
    marginBottom: 30,
  },
  title: {
    fontSize: 22,
    color: Colors.black,
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: '600',
  },
  text: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'center', // vertical center
    alignItems: 'center', // horizontal center
  },
  // Skip button
  skipWrapper: {
    width: 90,
    height: 45,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skip: {
    color: Colors.primary,
    fontSize: 16,
  },
  // Pagination dots
  dot: {
    backgroundColor: '#ccc',
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: Colors.primary,
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 4,
  },
  // Next button
  nextButtonWrapper: {
    width: 90,
    height: 45,
    borderRadius: 25,
    overflow: 'hidden', // VERY important on iOS to clip gradient
  },
  nextButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  // Get Started button
  getStartedButton: {
    width: width * 0.9,
    height: 50,
    backgroundColor: Colors.primary,
    borderRadius: 25,
    marginBottom: 20,
    justifyContent: 'center', // vertical center
    alignItems: 'center', // horizontal center
  },
  getStartedText: {
    color: Colors.white,
    fontSize: 18,
  },
});
