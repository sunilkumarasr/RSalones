import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../types/types'; // Define your RootStackParamList type
import colors from '../../styles/colors';

const screenWidth = Dimensions.get('window').width;

const favData = [
  {
    id: '1',
    name: 'Lakme Salon',
    location: 'Tollygunge, Kolkata',
    image: 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=500',
    distance: '2884.73 Kms',
    rating: '1.0',
    type: 'Unisex | ₹1100',
    offer: 'Get 45% OFF via LUZO',
  },
  {
    id: '2',
    name: 'Green Leaf Spa',
    location: 'Salt Lake, Kolkata',
    image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500',
    distance: '2870.12 Kms',
    rating: '4.8',
    type: 'Unisex | ₹200',
    offer: 'Get 30% OFF via LUZO',
  },
  {
    id: '3',
    name: 'Lakme Salon',
    location: 'Tollygunge, Kolkata',
    image: 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=500',
    distance: '2884.73 Kms',
    rating: '1.0',
    type: 'Unisex | ₹500',
    offer: 'Get 45% OFF via LUZO',
  },
  {
    id: '4',
    name: 'Man Den Salon',
    location: 'Tollygunge, Kolkata',
    image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500',
    distance: '2884.73 Kms',
    rating: '1.0',
    type: 'Unisex | ₹1000',
    offer: 'Get 45% OFF via LUZO',
  },
];

type FavouriteScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'FavouriteScreen'
>;

type Props = {
  navigation: FavouriteScreenNavigationProp;
};

const FavouriteScreen: React.FC<Props> = ({ navigation }) => {
  const renderCard = ({ item }: { item: (typeof favData)[0] }) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('SaloonesDetailsScreen', {
          SaloonID: item.id,
          categoryId: '5',
        })
      }
    >
      <View style={styles.card}>
        <Image
          source={{ uri: item.image }}
          style={styles.cardImage}
          resizeMode="cover"
        />

        <View style={styles.transperentBg}>
          <Image
            source={require('../../assets/images/selectwishlist.png')}
            style={styles.loveFav}
          />
        </View>

        <LinearGradient
          colors={['#ff8f66', colors.primary, '#ff8f66']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.discountBanner}
        >
          <Text style={styles.discountText}>{item.offer}</Text>
        </LinearGradient>

        <View style={styles.cardContent}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.rightText}>{item.type}</Text>
          </View>

          <View style={styles.locationRow}>
            <Text style={styles.location}>{item.location}</Text>
            <Text style={styles.kms}>{item.distance}</Text>
          </View>

          <View style={styles.ratingRow}>
            <Text style={styles.ratingStar}>⭐</Text>
            <Text style={styles.rating}>{item.rating}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgcolor }}>
      <Text style={styles.topTitle}>My Favorites</Text>
      <FlatList
        data={favData}
        renderItem={renderCard}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: screenWidth - 30,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginHorizontal: 15,
    marginVertical: 10,
    elevation: 4,
  },
  topTitle: {
    color: colors.primary,
    fontSize: 20,
    marginBottom: 5,
    alignSelf: 'center',
  },

  cardImage: {
    width: '100%',
    height: 140,
  },
  discountBanner: {
    backgroundColor: colors.blue,
    borderRadius: 5,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderColor: colors.lightblue,
  },

  transperentBg: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: colors.white,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  loveFav: {
    height: 18,
    width: 18,
    tintColor: colors.primary,
  },

  discountText: {
    color: colors.white,
    padding: 8,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  cardContent: {
    padding: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  rightText: {
    fontSize: 12,
    color: '#555',
  },
  locationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  location: {
    fontSize: 12,
    color: '#888',
  },
  kms: {
    fontSize: 12,
    color: '#888',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  ratingStar: {
    fontSize: 14,
    color: '#4CAF50',
  },
  rating: {
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 4,
    color: '#4CAF50',
  },
});

export default FavouriteScreen;
