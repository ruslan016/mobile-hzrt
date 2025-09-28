import {
  Alert,
  Image,
  Keyboard,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { COLORS, ICONS } from "../contants";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useModal } from "../context/ModalContext";
import { useData } from "../context/DataContext";
import i18n from "../lan";
import { I18nManager } from "react-native";
import moment from "moment";

const getDate = (data) => {
  return moment(data).endOf("day").format("DD/MM/YYYY");
};

const CountryChange = ({ country, setCountry }) => {
  const { countries } = useData();
  const { setShowModal } = useModal();
  const handleChange = (countryCode) => {
    setCountry(countryCode);
    setShowModal(false);
  };
  return (
    <SafeAreaView
      style={{
        flex: 1,
        width: "100%",
        backgroundColor: COLORS.white,
        paddingTop: Platform.OS === "android" ? 25 : 0,
      }}
    >
      <ScrollView>
        {Object.keys(countries).map((countryCode, i) => (
          <TouchableOpacity
            key={i.toString()}
            onPress={() => handleChange(countryCode)}
            style={{
              paddingVertical: 10,
              paddingHorizontal: 20,
              flexDirection: "row",
            }}
          >
            <Text
              style={{
                color:
                  country === countryCode ? COLORS.primary : COLORS.darkgray,
                fontWeight: country === countryCode ? "bold" : "400",
              }}
            >
              {countries[countryCode]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const TripDetails = ({ route, navigation }) => {
  const [startShow, setStartShow] = useState(false);
  const [startText, setStartText] = useState(getDate(new Date()));
  const [startDate, setStartDate] = useState(
    moment(new Date()).endOf("day").toDate()
  );
  const [endShow, setEndShow] = useState(false);
  const [endText, setEndText] = useState(getDate(new Date()));
  const [endDate, setEndDate] = useState(
    moment(new Date()).endOf("day").toDate()
  );
  const [budgetItem, setBudgetItem] = useState(0);
  const [tripPurpose, setTripPurpose] = useState("");
  const [country, setCountry] = useState("AT");
  const [loading, setLoading] = useState(false);

  const { countries, saveTrip } = useData();
  const { setModalContent, setShowModal } = useModal();

  const tripData = route?.params?.data;

  const onStartChange = (event, selectedDate) => {
    const currentDate = selectedDate || startDate;
    setStartDate(currentDate);
    setStartText(moment(currentDate).endOf("day").format("DD/MM/YYYY"));
    setStartShow(false);
  };

  const onEndChange = (event, selectedDate) => {
    const currentDate = selectedDate || endDate;
    setEndDate(currentDate);
    setEndText(moment(currentDate).endOf("day").format("DD/MM/YYYY"));
    setEndShow(false);
  };

  const handleCountryChange = () => {
    setModalContent(
      <CountryChange country={country} setCountry={setCountry} />
    );
    setShowModal(true);
  };

  const handleTripSave = async () => {
    try {
      if (loading) return;
      setLoading(true);
      if (startDate >= endDate) {
        return Alert.alert(i18n.t("error.date"));
      }
      if (budgetItem === 0) {
        return Alert.alert(i18n.t("error.retundZero"));
      }
      if (!tripPurpose) {
        return Alert.alert(i18n.t("error.tripPurpose"));
      }

      const DATA = {
        country_code: country,
        purpose: tripPurpose,
        start_date: startDate,
        end_date: endDate,
        budget_item: budgetItem,
        trip_id: tripData?.trip_id,
      };

      await saveTrip({
        tripDetails: DATA,
        update: tripData?.trip_id ? true : false,
      });
      navigation.goBack();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Platform.OS === "ios" && !startShow && setStartShow(true);
  }, [startShow]);

  useEffect(() => {
    Platform.OS === "ios" && !endShow && setEndShow(true);
  }, [endShow]);

  useEffect(() => {
    if (tripData) {
      setBudgetItem(tripData.budget_item);
      setCountry(tripData.country_code);
      setStartText(
        moment(tripData.start_date).endOf("day").format("DD/MM/YYYY")
      );
      setStartDate(moment(tripData.start_date).endOf("day").toDate());

      setEndText(moment(tripData.end_date).endOf("day").format("DD/MM/YYYY"));
      setEndDate(moment(tripData.end_date).endOf("day").toDate());

      setTripPurpose(tripData.purpose);
    }
  }, []);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <View style={styles.rowData}>
          <Text style={styles.rowDataText}>
            {i18n.t("texts.tripDetails.startDate")}
          </Text>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setStartShow(true)}
          >
            {startShow && (
              <DateTimePicker
                testID="dateTimePicker"
                value={startDate}
                mode={"date"}
                display="default"
                onChange={onStartChange}
                // minimumDate={new Date()}
                style={{ flex: 1.5, backgroundColor: "white" }}
              />
            )}
            {Platform.OS === "android" && <Text>{startText}</Text>}
            <Image style={styles.icon} source={ICONS.calendar} />
          </TouchableOpacity>
        </View>
        <View style={styles.rowData}>
          <Text style={styles.rowDataText}>
            {i18n.t("texts.tripDetails.endDate")}
          </Text>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setEndShow(true)}
          >
            {endShow && (
              <DateTimePicker
                testID="dateTimePicker"
                value={endDate}
                mode={"date"}
                display="default"
                onChange={onEndChange}
                // minimumDate={new Date()}
                style={{ flex: 1.5, backgroundColor: "white" }}
              />
            )}
            {Platform.OS === "android" && <Text>{endText}</Text>}
            <Image style={styles.icon} source={ICONS.calendar} />
          </TouchableOpacity>
        </View>
        <View style={styles.rowData}>
          <Text style={styles.rowDataText}>
            {i18n.t("texts.tripDetails.country")}
          </Text>
          <TouchableOpacity
            onPress={handleCountryChange}
            style={[styles.iconButton, styles.textInput]}
          >
            <Text
              style={{
                flex: 1,
                padding: 5,
                textAlign: "left",
              }}
            >
              {countries[Object.keys(countries).find((key) => key === country)]}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.rowData}>
          <Text style={styles.rowDataText}>
            {i18n.t("texts.tripDetails.fund")}
          </Text>
          <TextInput
            keyboardType="number-pad"
            value={`${isNaN(parseInt(budgetItem)) ? 0 : parseInt(budgetItem)}`}
            style={[styles.iconButton, styles.textInput]}
            onChangeText={setBudgetItem}
          />
        </View>
        <View style={{ height: 170 }}>
          <Text
            style={{
              color: COLORS.darkgray,
              textAlign: "left",
              marginBottom: 5,
            }}
          >
            {i18n.t("texts.tripDetails.tripPurpose")}
          </Text>
          <TextInput
            multiline
            style={[
              styles.textInput,
              { textAlignVertical: "top", padding: 10 },
            ]}
            onChangeText={setTripPurpose}
            value={tripPurpose}
            numberOfLines={5}
          />
        </View>
        <View>
          <TouchableOpacity
            style={{
              backgroundColor: COLORS.primary,
              padding: 10,
              justifyContent: "center",
              alignItems: "center",
              borderRadius: 5,
            }}
            onPress={handleTripSave}
            disabled={loading}
          >
            <Text style={{ fontWeight: "bold" }}>
              {i18n.t("buttons.submit")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default TripDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: COLORS.white,
  },
  rowData: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    marginVertical: 10,
  },
  iconButton: {
    flex: 1.5,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  icon: {
    height: 30,
    width: 30,
    resizeMode: "contain",
    marginLeft: 10,
  },
  rowDataText: {
    fontSize: 14,
    fontWeight: "500",
    marginRight: 20,
    flex: 1,
    textAlign: "left",
  },
  textInput: {
    padding: 5,
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 10,
    textAlign: I18nManager.isRTL ? "right" : "left",
  },
});
