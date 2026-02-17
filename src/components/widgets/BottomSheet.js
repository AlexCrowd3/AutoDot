import React from "react";
import { View, StyleSheet } from "react-native";
import Colors from "../../styles/Colors";

export default function BottomSheet({ children }) {
  return (
    <View style={styles.sheet}>
      <View style={styles.handle} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.white[100],
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 34,
    elevation: 20,
  },

  handle: {
    width: 44,
    height: 5,
    borderRadius: 10,
    backgroundColor: Colors.grey[300],
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 10,
  },
});
