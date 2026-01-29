import React, { useRef, useEffect, useState } from 'react';
import { FlatList, View, Image, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import axios from 'axios';
import { BASE_URL, ENDPOINTS } from '../api/api';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

const { width } = Dimensions.get('window');

type RootStackParamList = {
  SaloonesDetailsScreen: { SaloonID: string; categoryId: string };
  // other screens...
};

interface Banner {
  listing_id: string;
  image: string;
}

interface HomeBannersProps {
  categoryId: string;
}

const AUTO_SCROLL_INTERVAL = 4000;
const CARD_SPACING = 10;
const ITEM_WIDTH = width * 0.8;
const ITEM_FULL_WIDTH = ITEM_WIDTH + CARD_SPACING;
const SPACER_WIDTH = (width - ITEM_WIDTH) / 2;

const HomeBanners: React.FC<HomeBannersProps> = ({ categoryId }) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const flatListRef = useRef<FlatList<Banner>>(null);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // 🔹 Fetch banners from API
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/${ENDPOINTS.HOME_BANNERS}`);

        const mappedData: Banner[] = res.data
          .filter(
            (item: any) => Number(item.category_id) === Number(categoryId),
          )
          .map((item: any) => ({
            listing_id: item.listing_id,
            image: ENDPOINTS.ImageURL + item.image,
          }));

        setBanners(mappedData);
      } catch (error) {
        console.error('Failed to load banners:', error);
      }
    };

    fetchBanners();
  }, [categoryId]);

  // 🔹 Auto-scroll
  useEffect(() => {
    if (banners.length === 0) return;

    const timer = setInterval(() => {
      let nextIndex = currentIndex + 1;
      if (nextIndex >= banners.length) nextIndex = 0;

      setCurrentIndex(nextIndex);

      flatListRef.current?.scrollToOffset({
        offset: nextIndex * ITEM_FULL_WIDTH,
        animated: true,
      });
    }, AUTO_SCROLL_INTERVAL);

    return () => clearInterval(timer);
  }, [currentIndex, banners.length]);

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={banners}
        keyExtractor={item => item.listing_id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_FULL_WIDTH}
        decelerationRate="fast"
        snapToAlignment="start"
        contentContainerStyle={{ paddingHorizontal: SPACER_WIDTH }}
        onMomentumScrollEnd={ev => {
          const index = Math.round(
            ev.nativeEvent.contentOffset.x / ITEM_FULL_WIDTH,
          );
          setCurrentIndex(index);
        }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.bannerCard}
            onPress={() =>
              navigation.navigate('SaloonesDetailsScreen', {
                SaloonID: item.listing_id,
                categoryId: categoryId,
              })
            }
          >
            <Image
              source={{ uri: item.image }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}
        getItemLayout={(_, index) => ({
          length: ITEM_FULL_WIDTH,
          offset: ITEM_FULL_WIDTH * index,
          index,
        })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  bannerCard: {
    width: ITEM_WIDTH,
    height: 165,
    borderRadius: 10,
    overflow: 'hidden',
    marginRight: CARD_SPACING,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
});

export default HomeBanners;
