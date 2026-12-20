import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={styles.root}>
      <Text style={styles.text}>InHome.ma — Clean Frontend Starter</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#09112F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#DDE1FF',
    fontSize: 18,
    fontWeight: '700',
  },
});
