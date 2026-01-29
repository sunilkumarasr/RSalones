import React, { useState } from 'react';
import { View, StyleSheet, StatusBar, Text, TouchableOpacity } from 'react-native';
import ImageViewing, { Image } from 'react-native-image-viewing';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types/types';

type ZoomImageGalleryNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ZoomImageGallery'
>;

type ZoomImageGalleryRouteProp = RouteProp<
  RootStackParamList,
  'ZoomImageGallery'
>;

type Props = {
  navigation: ZoomImageGalleryNavigationProp;
  route: ZoomImageGalleryRouteProp;
};

const ZoomImageGallery: React.FC<Props> = ({ navigation, route }) => {
  const { images, startIndex } = route.params;
  const [visible, setVisible] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(startIndex);

  const formattedImages: Image[] = images.map(uri => ({ uri }));

  return (
    <View style={styles.container}>
      <StatusBar hidden={true} />
      <ImageViewing
        images={formattedImages}
        imageIndex={startIndex}
        visible={visible}
        onRequestClose={() => {
          setVisible(false);
          navigation.goBack();
        }}
        onImageIndexChange={index => setCurrentIndex(index)}
        HeaderComponent={() => (
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setVisible(false);
                navigation.goBack();
              }}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>

            <Text style={styles.countText}>
              {currentIndex + 1} / {images.length}
            </Text>
          </View>
        )}
      />
    </View>
  );
};

export default ZoomImageGallery;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  header: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  closeButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  closeText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '600',
  },
  countText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
});
