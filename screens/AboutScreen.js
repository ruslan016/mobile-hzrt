import { I18nManager, ScrollView, StyleSheet, Text, View } from "react-native";
import React from "react";
import { COLORS } from "../contants";
import i18n from "../lan";

const AboutScreen = () => {
  return (
    <View style={styles.cointaner}>
      <Text style={styles.mainTitle}>{i18n.t("texts.about.mainTitle")}</Text>
      <ScrollView>
        {i18n.t("texts.about.title").map((_, i) => (
          <View key={i.toString()}>
            <Text style={styles.title} key={i18n.t("texts.about.title")[i]}>
              {i18n.t("texts.about.title")[i]}
            </Text>
            <Text style={styles.body}>
              {i18n.t("texts.about.body")[i].join("\n")}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default AboutScreen;

const styles = StyleSheet.create({
  cointaner: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
  },
  mainTitle: {
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "left",
  },
  title: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 5,
    textAlign: "left",
  },
  body: {
    fontSize: 10,
    marginBottom: 20,
    textAlign: "left",
  },
});
