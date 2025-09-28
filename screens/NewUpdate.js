import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { ICONS, THEME } from "../contants";
import i18n from "../lan";
import * as Linking from "expo-linking";

const NewUpdate = () => {
  const url =
    Platform.OS === "ios"
      ? "https://apps.apple.com/il/app/החזרית-3-החזרי-הוצאות-בקליק/id6446432358"
      : "https://play.google.com/store/apps/details?id=il.co.hzrt.hv3";
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{i18n.t("titles.newUpdate")}</Text>
        <View style={styles.logoContainer}>
          <Image source={ICONS.logo} style={styles.logo} />
        </View>
        <Text style={styles.description}>{i18n.t("titles.newUpdateText")}</Text>
      </View>
      <TouchableOpacity
        style={styles.button}
        onPress={() => Linking.openURL(url)}
      >
        <Text style={styles.buttonText}>{i18n.t("titles.updateNow")}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    marginBottom: 20,
  },
  logo: {
    width: 150,
    height: 150,
    resizeMode: "contain",
  },
  content: {
    alignItems: "center",
    marginBottom: 40,
    width: THEME.screenWidth * 0.8, // Set width to 50% of the screen
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "black",
    marginBottom: 10,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    color: "black",
    textAlign: "center",
  },
  button: {
    backgroundColor: "#92E3A9",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2D2D2D",
  },
});

export default NewUpdate;
