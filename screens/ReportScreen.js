import React, { useEffect, useState } from "react";
import PickImageModal from "../components/pickImageModal";
import { ICONS, IMAGES } from "../contants";
import { useData } from "../context/DataContext";
import { useModal } from "../context/ModalContext";
import ListScreenTemplate from "./ListScreenTemplate";
import { useFocusEffect } from "@react-navigation/native";
import i18n from "../lan";
import List from "../components/List";
import { Image, Text, TouchableOpacity, View } from "react-native";

const ReportScreen = ({ navigation }) => {
  const [image, setImage] = useState();
  const { data, setTitle } = useData();
  const { setShowModal, setModalContent } = useModal();

  const handleAddImage = (text) => {
    setModalContent(<PickImageModal invoiceText={text} setImage={setImage} />);
    setShowModal(true);
  };

  const handleChildSelection = (children, title) => {
    setModalContent(
      <View className="max-h-96 overflow-y-auto bg-white rounded-lg px-4 pb-4">
        <Text className="text-xl py-4 font-bold text-center">{title}</Text>
        <List
          data={children.map((child) => ({
            text: child.expense_area_name,
            onPress: () => {
              if (child.children && child.children.length > 0) {
                handleChildSelection(child.children, child.expense_area_name);
              } else {
                handleAddImage(child.expense_area_name);
              }
            },
          }))}
        />
      </View>
    );
    setShowModal(true);
  };

  if (!data?.expense_areas) {
    return null;
  }

  const DATA = data
    ? data?.has_trips
      ? [
          ...data.expense_areas.map(({ expense_area_name, children }) => ({
            text: expense_area_name,
            onPress: () =>
              children && children.length > 0
                ? handleChildSelection(children, expense_area_name)
                : handleAddImage(expense_area_name),
          })),
          {
            text: `הוספת נסיעה חו"ל`,
            onPress: () => navigation.navigate("MyTrips"),
          },
        ]
      : [
          ...data.expense_areas.map(({ expense_area_name, children }) => ({
            text: expense_area_name,
            onPress: () =>
              children && children.length > 0
                ? handleChildSelection(children, expense_area_name)
                : handleAddImage(expense_area_name),
          })),
        ]
    : [];

  useEffect(() => {
    image &&
      navigation.navigate("ReportDetails", {
        ...image,
      });
  }, [image]);

  useFocusEffect(() => setTitle(i18n.t("titles.mainNavbar.ReportScreen")));

  return <ListScreenTemplate data={DATA} image={IMAGES.report} />;
};

export default ReportScreen;
