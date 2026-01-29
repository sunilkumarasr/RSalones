import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import colors from '../styles/colors';

interface StarRatingProps {
  rating: number;
  onChange: (rating: number) => void;
  maxStars?: number;
  starSize?: number;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onChange,
  maxStars = 5,
  starSize = 32,
}) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: maxStars }, (_, index) => {
        const starNumber = index + 1;
        return (
          <TouchableOpacity
            key={index}
            onPress={() => onChange(starNumber)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.star,
                { fontSize: starSize },
                starNumber <= rating ? styles.filled : styles.empty,
              ]}
            >
              ★
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row' , justifyContent: 'center'},
  star: { marginHorizontal: 4 },
  filled: { color: '#FFD700' },
  empty: { color: '#ccc' },
});

export default StarRating;