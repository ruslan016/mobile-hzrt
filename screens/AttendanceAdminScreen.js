import {
  View,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useData } from "../context/DataContext";
import i18n from "../lan";
import { useAttendace } from "../context/AttendanceContext";
import Toast from "react-native-toast-message";

const AttendanceAdminScreen = () => {
  const { setTitle } = useData();
  const {
    getBusinessesNames,
    getApprovedBusinesses,
    addApprovedBusiness,
    removeApprovedBusiness,
  } = useAttendace();

  const [businessNames, setBusinessNames] = useState([]);
  const [search, setSearch] = useState("");
  const [approvedBusinesses, setApprovedBusinesses] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(() => setTitle(i18n.t("titles.drawerNavbar.attendanceAdmin")));

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [res, approved] = await Promise.all([
          getBusinessesNames(),
          getApprovedBusinesses(),
        ]);
        setBusinessNames(res);
        setApprovedBusinesses(approved);
        console.log(approved);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddBusiness = async (business) => {
    try {
      setApprovedBusinesses([...approvedBusinesses, business]);
      await addApprovedBusiness(business);
      Toast.show({
        type: "success",
        text1: i18n.t("texts.businessApprovedSuccess"),
      });
    } catch (error) {
      const message =
        error?.response?.data?.message || "משהו השתבש, יש לפנות למחלקת השכר.";
      Toast.show({
        type: "error",
        text1: message,
      });
    }
  };

  const handleDeleteBusiness = async (business) => {
    try {
      setApprovedBusinesses(approvedBusinesses.filter((b) => b !== business));
      await removeApprovedBusiness(business);
      Toast.show({
        type: "success",
        text1: i18n.t("texts.businessApprovedSuccess"),
      });
    } catch (error) {
      const message =
        error?.response?.data?.message || "משהו השתבש, יש לפנות למחלקת השכר.";
      Toast.show({
        type: "error",
        text1: message,
      });
    }
  };

  useEffect(() => {
    if (search.length === 0) {
      setFiltered(businessNames.slice(0, 20));
    } else {
      setFiltered(
        businessNames
          .filter((business) =>
            business.BSN_NAME.toLowerCase().includes(search.toLowerCase())
          )
          .slice(0, 20)
      );
    }
  }, [search, businessNames]);

  if (loading)
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <Text>{i18n.t("texts.loading")}</Text>
      </View>
    );

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View className="flex-1 bg-white p-4">
        <TextInput
          placeholder="Search"
          className="border border-black/20 px-2 py-3 text-xs rounded-lg focus:border-main-1 text-left"
          value={search}
          onChangeText={setSearch}
        />
        <View className="flex-1">
          <ScrollView className="bg-white flex-1">
            {filtered.map((business, i) => (
              <TouchableOpacity
                key={i.toString()}
                className="flex-row items-center space-x-3 py-2"
                onPress={() =>
                  approvedBusinesses.includes(business.USR_BUSINESS_ID)
                    ? handleDeleteBusiness(business.USR_BUSINESS_ID)
                    : handleAddBusiness(business.USR_BUSINESS_ID)
                }
              >
                <View
                  className={`h-3 w-3 rounded-full border border-black/20 ${
                    approvedBusinesses.includes(business.USR_BUSINESS_ID)
                      ? "bg-green-500"
                      : "bg-gray-200"
                  }`}
                />
                <Text className="text-xs">{business.BSN_NAME}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default AttendanceAdminScreen;
