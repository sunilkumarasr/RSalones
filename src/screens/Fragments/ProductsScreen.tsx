import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Colors from '../../styles/colors';

const { width } = Dimensions.get('window');
const H_PADDING = 16;
const CARD_WIDTH = (width - H_PADDING * 2 - 12) / 2;

// ---------------------------------------------
// PRODUCTS WITH CATEGORY MAPPING
// ---------------------------------------------
const ALL_PRODUCTS = [
  {
    id: '1',
    category: 'Product',
    title: 'Revlon ColorStay Foundation',
    subtitle: 'Long-lasting matte foundation.',
    price: '₹1,299',
    bcpPrice: '₹1,199',
    likes: 220,
    imageUri: 'https://images.pexels.com/photos/8981523/pexels-photo-8981523.jpeg', // beauty products flatlay (makeup + skincare) :contentReference[oaicite:0]{index=0}
  },
  {
    id: '2',
    category: 'Product',
    title: 'Maybelline SuperStay Matte Lipstick',
    subtitle: 'High-pigment finish for bold lips.',
    price: '₹799',
    bcpPrice: '₹749',
    likes: 340,
    imageUri: 'https://images.pexels.com/photos/31552020/pexels-photo-31552020.jpeg', // skincare & makeup flatlay pink/blue :contentReference[oaicite:1]{index=1}
  },

  // 💇 HAIR
  {
    id: '3',
    category: 'Hair',
    title: `L’Oreal Paris Hair Serum`,
    subtitle: 'Smooth frizz-free hair serum.',
    price: '₹999',
    bcpPrice: '₹949',
    likes: 150,
    imageUri: 'https://images.pexels.com/photos/8981523/pexels-photo-8981523.jpeg', // mixed product shot can stand in for hair products :contentReference[oaicite:2]{index=2}
  },
  {
    id: '4',
    category: 'Hair',
    title: 'Schwarzkopf Keratin Shampoo',
    subtitle: 'Strengthens hair and reduces breakage.',
    price: '₹699',
    bcpPrice: '₹649',
    likes: 120,
    imageUri: 'https://images.pexels.com/photos/8981523/pexels-photo-8981523.jpeg', // same image family for consistency :contentReference[oaicite:3]{index=3}
  },

  // 🧴 FACE
  {
    id: '5',
    category: 'Face',
    title: 'The Body Shop Vitamin C Serum',
    subtitle: 'Brightens & nourishes skin.',
    price: '₹1,099',
    bcpPrice: '₹999',
    likes: 180,
    imageUri: 'https://images.pexels.com/photos/31552020/pexels-photo-31552020.jpeg', // flatlay of beauty products :contentReference[oaicite:4]{index=4}
  },
  {
    id: '6',
    category: 'Face',
    title: 'Neutrogena Hydro Boost Cream',
    subtitle: 'Hydrating face cream for glow.',
    price: '₹899',
    bcpPrice: '₹849',
    likes: 140,
    imageUri: 'https://images.pexels.com/photos/8981523/pexels-photo-8981523.jpeg', // elegant product display :contentReference[oaicite:5]{index=5}
  },

  // 👁 EYE
  {
    id: '7',
    category: 'Eye',
    title: 'Lakmé Eyeconic Kajal',
    subtitle: 'Deep black long-lasting kajal.',
    price: '₹499',
    bcpPrice: '₹459',
    likes: 200,
    imageUri: 'https://images.pexels.com/photos/31552020/pexels-photo-31552020.jpeg', // works for eye/makeup theme :contentReference[oaicite:6]{index=6}
  },
  {
    id: '8',
    category: 'Eye',
    title: 'Maybelline Colossal Mascara',
    subtitle: 'Volume intense mascara.',
    price: '₹599',
    bcpPrice: '₹549',
    likes: 220,
    imageUri: 'https://images.pexels.com/photos/8981523/pexels-photo-8981523.jpeg', // versatile beauty product shot :contentReference[oaicite:7]{index=7}
  },
];


// ---------------------------------------------
// CATEGORIES
// ---------------------------------------------
const categories = [
  {
    id: 'c1',
    label: 'Product',
    img: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5', // professional trimmer
  },
  {
    id: 'c2',
    label: 'Hair',
    img: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1', // hair styling tools
  },
  {
    id: 'c3',
    label: 'Face',
    img: 'https://images.unsplash.com/photo-1621609764095-b32bbe35cf3a', // beard trimmer / shaving kit
  },
  {
    id: 'c4',
    label: 'Eye',
    img: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273', // grooming scissors / precision tools
  },
];


// ---------------------------------------------
// CATEGORY CAROUSEL
// ---------------------------------------------
const CategoryCarousel: React.FC<{
  active: string;
  onSelect: (cat: string) => void;
}> = ({ active, onSelect }) => {
  return (
    <View style={styles.categoryWrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
      >
        {categories.map(c => (
          <TouchableOpacity
            key={c.id}
            style={styles.categoryItem}
            onPress={() => onSelect(c.label)}
          >
            <Image source={{ uri: c.img }} style={styles.catImage} />

            <View style={styles.catTextWrap}>
              <Text
                style={[
                  styles.catLabel,
                  active === c.label && styles.catLabelActive,
                ]}
              >
                {c.label}
              </Text>

              {active === c.label && <View style={styles.underlineActive} />}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

// ---------------------------------------------
// PRODUCT CARD
// ---------------------------------------------
const ProductCard: React.FC<{
  item: any;
  onAdd: (id: string) => void;
  navigation: any;
}> = ({ item, onAdd, navigation }) => {
  return (
    <View style={styles.card}>
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('ShopProductdetails', { product: item })
        }
      >
        <Image
          source={{ uri: item.imageUri }}
          style={styles.productImage}
          resizeMode="cover"
        />
      </TouchableOpacity>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>

        <Text style={styles.cardSubtitle} numberOfLines={2}>
          {item.subtitle}
        </Text>

        <View style={styles.priceLikeRow}>
          <Text style={styles.priceText}>{item.price}</Text>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={() => onAdd(item.id)}>
          <Text style={styles.addBtnText}>Add To Bag</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ---------------------------------------------
// MAIN SCREEN
// ---------------------------------------------
const ProductsScreen: React.FC = ({ navigation }: any) => {
  const [activeCategory, setActiveCategory] = useState('Product');

  // Filter products by category
  const filteredProducts =
    activeCategory === 'Product'
      ? ALL_PRODUCTS
      : ALL_PRODUCTS.filter(p => p.category === activeCategory);

  return (
    <View style={styles.safe}>
      <CategoryCarousel
        active={activeCategory}
        onSelect={cat => setActiveCategory(cat)}
      />

      <FlatList
        data={filteredProducts}
        keyExtractor={i => i.id}
        numColumns={2}
        columnWrapperStyle={styles.colWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ProductCard item={item} navigation={navigation} onAdd={() => {}} />
        )}
      />
    </View>
  );
};

export default ProductsScreen;

// ---------------------------------------------
// STYLES (same as yours, untouched)
// ---------------------------------------------
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgcolor },
  header: {
    height: 64,
    paddingHorizontal: H_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: { color: Colors.primary, fontSize: 26, fontWeight: '800' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { marginLeft: 12 },

  categoryWrap: {
    paddingVertical: 10,
  },
  categoryScroll: {
    paddingHorizontal: H_PADDING,
    alignItems: 'center',
  },
  categoryItem: {
    width: 86,
    marginRight: 12,
    alignItems: 'center',
  },
  catImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: Colors.white,
  },
  catTextWrap: { marginTop: 6, alignItems: 'center' },
  catLabel: { fontSize: 12, color: Colors.black, textAlign: 'center' },
  catLabelActive: { color: Colors.primary, fontWeight: '700' },
  underlineActive: {
    marginTop: 6,
    height: 3,
    width: 48,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },

  listContent: {
    paddingHorizontal: H_PADDING,
    paddingTop: 10,
    paddingBottom: 40,
  },

  colWrapper: {
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.white,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.white,
  },
  productImage: {
    width: '100%',
    height: CARD_WIDTH,
    backgroundColor: Colors.bgcolor,
  },
  cardBody: {
    padding: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.black,
  },
  cardSubtitle: {
    fontSize: 10,
    color: Colors.gray,
    marginTop: 5,
  },

  priceLikeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  priceText: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  likeWrap: { flexDirection: 'row', alignItems: 'center' },
  likeCount: { marginLeft: 6, fontSize: 12, color: Colors.gray },

  bcpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  bcpLabel: { fontSize: 13, color: Colors.black },
  bcpValue: {
    fontSize: 13,
    color: Colors.green,
    fontWeight: '700',
    marginLeft: 6,
  },

  addBtn: {
    marginTop: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  addBtnText: { color: Colors.primary, fontWeight: '700' },
});
