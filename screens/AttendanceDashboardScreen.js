import {
  Button,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useData } from "../context/DataContext";
import i18n from "../lan";
import { useFocusEffect } from "@react-navigation/native";
import { useAttendace } from "../context/AttendanceContext";
import { ICONS } from "../contants";
import { Picker } from "@react-native-picker/picker";
import { useModal } from "../context/ModalContext";
import moment from "moment";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import Toast from "react-native-toast-message";

const monthNamesHebrew = [
  "ינואר",
  "פברואר",
  "מרץ",
  "אפריל",
  "מאי",
  "יוני",
  "יולי",
  "אוגוסט",
  "ספטמבר",
  "אוקטובר",
  "נובמבר",
  "דצמבר",
];

const formatHebrewDate = (year, month) => {
  const hebrewMonth = monthNamesHebrew[month - 1];
  return `${hebrewMonth} ${year}`;
};

const getFirstAndLastDayOfMonth = (year, month) => {
  const firstDay = moment(`${year}-${month}`, "YYYY-MM-DD").startOf("month");
  const lastDay = moment(`${year}-${month}`, "YYYY-MM-DD").endOf("month");

  return {
    firstDay: firstDay.format("YYYY-MM-DD HH:mm"),
    lastDay: lastDay.format("YYYY-MM-DD HH:mm"),
  };
};

const arrayBufferToBase64 = (buffer) => {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const CustomDatePicker = () => {
  const { getAllAttendances } = useAttendace();
  const { setShowModal } = useModal();

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // Months are 0-based in JavaScript

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [filteredMonths, setFilteredMonths] = useState([]);
  const [loading, setLoading] = useState(false);

  const years = [];
  for (let i = 1900; i <= currentYear; i++) {
    years.push(i);
  }

  const handleExportToExcel = async () => {
    setLoading(true);
    try {
      const { firstDay, lastDay } = getFirstAndLastDayOfMonth(
        selectedYear,
        selectedMonth
      );
      const response = await getAllAttendances(undefined, firstDay, lastDay);
      const fileUri =
        FileSystem.documentDirectory +
        `${formatHebrewDate(selectedYear, selectedMonth)}.xlsx`;
      const base64Data = arrayBufferToBase64(response.data);

      await FileSystem.writeAsStringAsync(fileUri, base64Data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(fileUri);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: error.message,
      });
    } finally {
      setLoading(false);
      setShowModal(false);
    }
  };

  useEffect(() => {
    const months = i18n
      .t("texts.months", { returnObjects: true })
      .map((val, index) => ({
        label: val,
        value: index + 1,
      }));

    const updatedFilteredMonths = months.filter((month) => {
      if (selectedYear * 1 === currentYear * 1) {
        return month.value * 1 <= currentMonth * 1;
      }
      return true;
    });

    setFilteredMonths(updatedFilteredMonths);

    if (
      selectedYear * 1 === currentYear * 1 &&
      selectedMonth * 1 > currentMonth * 1
    ) {
      setSelectedMonth(currentMonth);
    }
  }, [selectedYear, currentYear, currentMonth, selectedMonth]);

  return (
    <View
      className="bg-white px-10 py-5"
      style={{
        width: Platform.OS === "ios" ? "80%" : "100%",
      }}
    >
      <View className="flex-row items-center">
        <Picker
          style={{ width: "50%" }}
          selectedValue={selectedYear}
          onValueChange={(itemValue) => {
            setSelectedYear(itemValue);
            if (itemValue === currentYear && selectedMonth > currentMonth) {
              setSelectedMonth(currentMonth);
            }
          }}
        >
          {years.map((year) => (
            <Picker.Item key={year} label={year.toString()} value={year} />
          ))}
        </Picker>
        <Picker
          style={{ width: "50%" }}
          selectedValue={selectedMonth}
          onValueChange={(itemValue) => setSelectedMonth(itemValue)}
        >
          {filteredMonths.map((month) => (
            <Picker.Item
              key={month.value}
              label={month.label}
              value={month.value}
            />
          ))}
        </Picker>
      </View>
      <Button
        disabled={loading}
        title={loading ? i18n.t("texts.loading") : i18n.t("texts.selectDate")}
        onPress={handleExportToExcel}
      />
    </View>
  );
};

const AttendanceDashboardScreen = ({ navigation }) => {
  const { setTitle } = useData();
  const { setShowModal, setModalContent } = useModal();
  const { getBusinessEmails, getUnapprovedAttendances } = useAttendace();

  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unapprovedAttendances, setUnapprovedAttendances] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");

  useFocusEffect(() => setTitle(i18n.t("texts.attendanceDashboard")));

  const handleExport = () => {
    setShowModal(true);
    setModalContent(<CustomDatePicker />);
  };

  const fetchEmails = async () => {
    setLoading(true);
    const [fetchedEmails, fetchedUnapprovedAttendances] = await Promise.all([
      getBusinessEmails(),
      getUnapprovedAttendances(),
    ]);

    const countUnapproved = (email) => {
      return fetchedUnapprovedAttendances.filter(
        (unapproved) => unapproved.email === email
      ).length;
    };
    // Sort the emails by the count of their unapproved attendances
    const sortedEmails = fetchedEmails.sort((a, b) => {
      return countUnapproved(b.email) - countUnapproved(a.email);
    });

    setEmails(sortedEmails);
    setUnapprovedAttendances(fetchedUnapprovedAttendances);
    setLoading(false);
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchEmails();
    }, [])
  );

  useEffect(() => {
    if (!search) {
      setFiltered(emails);
      return;
    }

    setFiltered((prev) =>
      emails.filter(
        (email) =>
          email.email.toLowerCase().includes(search.toLowerCase()) ||
          email.firstName.toLowerCase().includes(search.toLowerCase()) ||
          email.lastName.toLowerCase().includes(search.toLowerCase()) ||
          `${email.firstName} ${email.lastName}`
            .toLowerCase()
            .includes(search.toLowerCase())
      )
    );
  }, [emails, search]);

  return (
    <View className="flex-1 px-4 bg-white">
      <ScrollView
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <Text>{i18n.t("texts.loading")}</Text>
        ) : (
          <View className="w-full">
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: "#E5E5E5",
                borderRadius: 5,
                padding: 10,
                marginVertical: 10,
              }}
              value={search}
              onChangeText={setSearch}
              placeholder={i18n.t("texts.search")}
            />
            <View
              className={
                unapprovedAttendances.length > 0 ? "bg-red-300" : "bg-main-1"
              }
              style={{
                padding: 10,
                borderWidth: 1,
                borderColor: "#E5E5E5",
                marginVertical: 5,
                borderRadius: 5,
              }}
            >
              <Text
                className="text-left"
                style={{
                  fontWeight: "bold",
                }}
              >
                {i18n.t("texts.youHaveXAttendancedPendingApprovals", {
                  count: unapprovedAttendances.length,
                })}
              </Text>
              <TouchableOpacity
                onPress={handleExport}
                className="flex-row items-center mt-4"
              >
                <Image className="h-4 w-4 mr-1" source={ICONS.document} />
                <Text className="text-xs text-left underline">
                  {i18n.t("texts.export")}
                </Text>
              </TouchableOpacity>
            </View>
            {filtered.map((email, index) => (
              <TouchableOpacity
                key={index}
                style={{
                  padding: 10,
                  backgroundColor: "#FCFCFC",
                  borderWidth: 1,
                  borderColor: "#E5E5E5",
                  marginVertical: 5,
                  borderRadius: 5,
                }}
                onPress={() => {
                  const unapproved = unapprovedAttendances.filter(
                    (unapproved) => unapproved.email === email.email
                  );

                  navigation.navigate("AttendanceScreen", {
                    email: email.email,
                    name: `${email.firstName} ${email.lastName}`,
                    unapprovedAttendances: unapproved,
                  });
                }}
              >
                <Text
                  className="text-left mb-4"
                  style={{
                    fontWeight: "bold",
                  }}
                >
                  {email.firstName} {email.lastName}
                </Text>
                <Text
                  style={{
                    textAlign: "left",
                  }}
                >
                  {email.email}
                </Text>
                <View
                  className={`absolute top-[50%] h-5 w-5 flex items-center justify-center rounded-full right-2 ${
                    unapprovedAttendances.filter(
                      (unapproved) => unapproved.email === email.email
                    ).length === 0
                      ? "bg-main-1"
                      : "bg-red-500"
                  }`}
                >
                  <Text className="text-white font-bold text-xs">
                    {
                      unapprovedAttendances.filter(
                        (unapproved) => unapproved.email === email.email
                      ).length
                    }
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <View className="h-10" />
      </ScrollView>
    </View>
  );
};

export default AttendanceDashboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
