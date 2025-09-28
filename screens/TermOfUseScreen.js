import React from "react";
import WebViewer from "../components/WebViewer";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import i18n from "../lan";
import { COLORS, ICONS } from "../contants";

const TermOfUse = ({ navigation }) => {
  const route = useRoute();

  return (
    <View style={styles.container}>
      {route.params?.noHeader && (
        <View style={styles.header}>
          <View style={styles.back} />
          <Text style={styles.headerText}>
            {i18n.t("titles.mainNavbar.HelpScreen")}
          </Text>
          <TouchableOpacity style={styles.back} onPress={navigation.goBack}>
            <Image style={styles.image} source={ICONS.back} />
          </TouchableOpacity>
        </View>
      )}
      <View style={{ flex: 0.9 }}>
        <Text style={styles.mainTitle}>
          {i18n.t("texts.termOfUse.mainTitle")}
        </Text>
        <ScrollView>
          {i18n.t("texts.termOfUse.title").map((_, i) => (
            <View key={i.toString()}>
              <Text
                style={styles.title}
                key={i18n.t("texts.termOfUse.title")[i]}
              >
                {i18n.t("texts.termOfUse.title")[i]}
              </Text>
              <Text style={styles.body}>
                {i18n.t("texts.termOfUse.body")[i].join("\n")}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

export default TermOfUse;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
  },
  header: {
    flex: 0.1,
    alignItems: "center",
    justifyContent: "space-between",
    flexDirection: "row",
  },
  headerText: {
    fontSize: 18,
    fontWeight: "bold",
  },
  back: {
    height: 50,
    width: 50,
    padding: 15,
  },
  image: {
    height: "100%",
    width: "100%",
    resizeMode: "contain",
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
