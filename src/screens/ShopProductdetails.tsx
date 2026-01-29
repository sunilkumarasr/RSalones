import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../styles/colors';

const { width } = Dimensions.get('window');

const IMAGES = Array.from({ length: 8 }, (_, i) => ({
  uri: `https://picsum.photos/800/600?random=${i + 1}`,
}));

const specifications = [
  { key: 'Colour', value: 'Black' },
  { key: 'Item Weight', value: '0.66 Pounds' },
  { key: 'Brand', value: 'Skull shaver' },
  { key: 'Target Audience', value: 'Men' },
  { key: 'Model Name', value: 'Beast Clipper PRO' },
];

const ShopProductdetails: React.FC = ({ navigation }: any) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView | null>(null);

  const onImageScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(
      e.nativeEvent.contentOffset.x / e.nativeEvent.layoutMeasurement.width,
    );
    setActiveIndex(index);
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.white }}>
      {/* StatusBar overlays image */}
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* Image Carousel (goes behind status bar) */}
      <View style={{ height: 280 }}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onImageScroll}
          scrollEventThrottle={16}
        >
          {IMAGES.map((img, idx) => (
            <Image
              key={idx}
              source={img}
              style={styles.productImage}
              resizeMode="cover"
            />
          ))}
        </ScrollView>

        {/* Back Button on Image */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Image
            source={require('../assets/images/backarrow.png')}
            style={styles.backIcon}
          />
        </TouchableOpacity>

        {/* Dots */}
        <View style={styles.dotsContainer}>
          {IMAGES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, activeIndex === i && styles.activeDot]}
            />
          ))}
        </View>
      </View>

      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* Product Title */}
          <Text style={styles.productTitle}>
            Skull Shaver Beast Clipper Pro - Men's Electric Hair Clipper
          </Text>

          {/* Price */}
          <Text style={styles.price}>₹ 5499</Text>
          <Text style={styles.taxText}>Inclusive of all taxes</Text>

          {/* Buttons row */}
          <View style={styles.buttonsRow}>
            <TouchableOpacity style={styles.addCartBtn}>
              <Text style={styles.addCartText}>Add To Cart</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.buyNowBtn}>
              <Text style={styles.buyNowText}>Buy Now</Text>
            </TouchableOpacity>
          </View>

          {/* Description Header */}
          <Text style={styles.sectionHeaderText}>Description</Text>

          {/* Product Description Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Product Description</Text>
            <Text style={styles.cardBody}>
              Discover the unique and ultimate device for DIY haircuts, allowing
              easy, fast and intuitive application to all types of hair, beard
              and moustaches. The Beast Clipper PRO kit includes all the tools
              and accessories needed to get the perfect home haircut everyday,
              without spending much time. The Beast Clipper PRO comes equipped
              with a powerful lithium-ion battery to deliver maximum power
              cut-after-cut. Delivers high-impact, long-lasting power with up to
              90-minutes cordless operation. Ideal haircut accessories for
              people who are on the go. The Beast Clipper PRO will give you a
              smoother and stronger hair cutting experience with a longer
              runtime.
            </Text>
          </View>

          {/* About the Item Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>About the Item :</Text>
            <View style={{ marginTop: 10 }}>
              <Text style={styles.bullet}>• Ergonomic Design</Text>
              <Text style={styles.bullet}>• High-Performance Clippers</Text>
              <Text style={styles.bullet}>• Lithium-ion battery</Text>
              <Text style={styles.bullet}>• Micro-adjustable blade</Text>
              <Text style={styles.bullet}>
                • Cutting edge Stainless steel blade
              </Text>
              <Text style={styles.bullet}>• 90 minutes cordless operation</Text>
              <Text style={styles.bullet}>• 4–8mm Tapered Blending Guard</Text>
              <Text style={styles.bullet}>• 5–9mm Tapered Blending Guard</Text>
              <Text style={styles.bullet}>
                • Suitable for all types of hair
              </Text>
            </View>
          </View>

          {/* Specification */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>Specification</Text>
          </View>

          <View style={[styles.card, styles.specCard]}>
            {specifications.map(s => (
              <View key={s.key} style={styles.specRow}>
                <View style={styles.specLeft}>
                  <Text style={styles.specKey}>{s.key}</Text>
                </View>
                <View style={styles.specRight}>
                  <Text style={styles.specVal}>{s.value}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Bottom spacing */}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default ShopProductdetails;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  backBtn: {
    position: 'absolute',
    top: 50, // status bar safe spacing
    left: 15,
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 8,
    borderRadius: 20,
  },
  headerTitle: {
    position: 'absolute',
    left: 56,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
  },
  backIcon: {
    width: 20,
    height: 20,
    tintColor: Colors.white,
  },
  pinkCircle: {
    backgroundColor: Colors.primary,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },

  container: { paddingBottom: 40 },

  productTitle: {
    fontSize: 15,
    fontWeight: '500',
    marginHorizontal: 14,
    color: Colors.black,
  },

  imageCarousel: {
    marginTop: 10,
  },
  productImage: {
    width,
  },
  dotsContainer: {
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  dot: {
    width: 8,
    height: 8,
    backgroundColor: Colors.lightgraytoo,
    borderRadius: 5,
    marginHorizontal: 2,
  },
  activeDot: {
    width: 10,
    height: 10,
    backgroundColor: Colors.primary,
    borderRadius: 5,
  },

  price: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.green,
    marginLeft: 14,
    marginTop: 12,
  },
  taxText: {
    marginLeft: 14,
    color: Colors.gray,
  },

  bcpText: { marginLeft: 10, fontSize: 13, color: Colors.gray },
  bcpValue: { color: Colors.green, fontWeight: '700' },

  buttonsRow: {
    flexDirection: 'row',
    marginHorizontal: 14,
    marginTop: 18,
  },
  addCartBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },
  addCartText: { color: Colors.white, fontSize: 16, fontWeight: '700' },

  buyNowBtn: {
    flex: 1,
    backgroundColor: Colors.lightgray,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buyNowText: { color: Colors.white, fontSize: 16, fontWeight: '700' },

  sectionHeader: {
    marginHorizontal: 14,
    paddingBottom: 8,
    borderBottomWidth: 0,
  },
  sectionHeaderText: {
    marginStart: 15,
    marginTop: 10,
    fontSize: 18,
    fontWeight: '500',
    color: Colors.black,
  },

  card: {
    backgroundColor: Colors.input_box_color,
    borderRadius: 8,
    marginHorizontal: 14,
    marginTop: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.input_box_color,
  },
  cardTitle: { fontSize: 16, fontWeight: '500', marginBottom: 8 },
  cardBody: { color: Colors.txtHeader, lineHeight: 20, fontSize: 13 },
  bullet: { fontSize: 14, color: Colors.black, marginBottom: 8 },

  specCard: {
    paddingVertical: 0,
  },
  specRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.input_box_color,
    paddingVertical: 14,
    paddingHorizontal: 10,
    backgroundColor: Colors.input_box_color,
  },
  specLeft: { flex: 1.2, justifyContent: 'center' },
  specRight: { flex: 1, justifyContent: 'center', alignItems: 'flex-start' },
  specKey: { color: Colors.gray, fontSize: 13 },
  specVal: { color: Colors.black, fontSize: 15, fontWeight: '500' },
});
