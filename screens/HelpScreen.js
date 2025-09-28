import React from "react";
import { ICONS, IMAGES } from "../contants";
import ListScreenTemplate from "./ListScreenTemplate";
import * as Linking from "expo-linking";
import { useData } from "../context/DataContext";
import { useFocusEffect } from "@react-navigation/native";
import i18n from "../lan";

const HelpScreen = ({ navigation }) => {
  const DATA = [
    {
      text: "צור קשר",
      icon: ICONS.mail,
      onPress: () => Linking.openURL("mailto: hd@hzrit.co.il"),
    },
    {
      text: "תנאי שימוש",
      icon: ICONS.termsOfUse,
      onPress: () => navigation.navigate("TermsOfUseScreen"),
    },
    {
      text: "אודות",
      icon: ICONS.about,
      onPress: () => navigation.navigate("AboutScreen"),
    },
  ];

  const { setTitle } = useData();
  useFocusEffect(() => setTitle(i18n.t("titles.mainNavbar.HelpScreen")));

  return <ListScreenTemplate data={DATA} image={IMAGES.help} />;
};

export default HelpScreen;
