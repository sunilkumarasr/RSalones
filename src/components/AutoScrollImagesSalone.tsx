import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Image,
  FlatList,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Animated,
} from 'react-native';
import { ENDPOINTS } from '../api/api';
import { BusinessGalleryItem } from '../models/BusinessGalleryItem';

const { width } = Dimensions.get('window');

interface AutoScrollCarouselProps {
  images: BusinessGalleryItem[];
  baseUrl?: string;
  interval?: number;
  height?: number;
}

const AutoScrollImagesSalone: React.FC<AutoScrollCarouselProps> = ({
  images,
  baseUrl = ENDPOINTS.ImageURL,
  interval = 3000,
  height = 200,
}) => {
  const flatListRef = useRef<FlatList<BusinessGalleryItem>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;

    const timer = setInterval(() => {
      const nextIndex = (currentIndex + 1) % images.length;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentIndex(nextIndex);
    }, interval);

    return () => clearInterval(timer);
  }, [currentIndex, images.length, interval]);

  // Update currentIndex based on scroll position (optional, for other logic)
  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const index = Math.round(event.nativeEvent.contentOffset.x / width);
        setCurrentIndex(index);
      },
    },
  );

  return (
    <View style={[styles.container, { height }]}>
      <FlatList
        ref={flatListRef}
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => {
          const imageUri = `${baseUrl.replace(/\/$/, '')}/${item.image.replace(
            /^\//,
            '',
          )}`;
          return (
            <Image
              source={{ uri: imageUri }}
              style={[styles.image, { height }]}
            />
          );
        }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      />

      {/* Animated Pagination dots */}
      <View style={styles.dotsContainer}>
        {images.map((_, i) => {
          const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [25, 25, 25],
            extrapolate: 'clamp',
          });
          const dotColor = scrollX.interpolate({
            inputRange,
            outputRange: ['#e5dfdc', '#988a80', '#e5dfdc'],
            extrapolate: 'clamp',
          });
          return (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                {
                  width: dotWidth,
                  backgroundColor: dotColor,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { position: 'relative' },
  image: { width, resizeMode: 'cover' },
  dotsContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
});

export default AutoScrollImagesSalone;