import {
  I18nManager,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React from "react";
import { COLORS, ICONS } from "../contants";
import { useData } from "../context/DataContext";
import { useFocusEffect } from "@react-navigation/native";
import i18n from "../lan";
import moment from "moment";

const getDate = (data) => {
  return moment(data).endOf("day").format("DD/MM/YYYY");
};

const MyTrips = ({ navigation }) => {
  const { trips, countries, setTitle } = useData();

  useFocusEffect(() => setTitle(i18n.t("titles.drawerNavbar.MyTrips")));
  return (
    <>
      <ScrollView style={styles.container}>
        {trips.map((dt, i) => (
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("TripDetails", { data: dt });
            }}
            key={i.toString()}
            style={styles.invoiceButton}
          >
            <View>
              <Text style={styles.invoiceDate}>{dt.purpose}</Text>
              <Text style={styles.invoiceDetails}>
                {countries[dt.country_code]}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <View style={{ padding: 5, alignItems: "flex-end" }}>
                <Text style={{ fontSize: 11 }}>
                  {`${i18n.t("texts.tripDetails.startDate")} ${getDate(
                    dt.start_date
                  )}`}
                </Text>
                <Text style={{ fontSize: 11, marginTop: 10 }}>
                  {`${i18n.t("texts.tripDetails.endDate")} ${getDate(
                    dt.end_date
                  )}`}
                </Text>
              </View>
              <Image style={styles.icon} source={ICONS.rightArrow} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("TripDetails")}
      >
        <Image style={styles.addButtonIcon} source={ICONS.add} />
      </TouchableOpacity>
    </>
  );
};

export default MyTrips;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  invoiceButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary,
  },
  invoiceDate: {
    fontWeight: "400",
    fontSize: 12,
    color: COLORS.darkgray,
    textAlign: "left",
  },
  invoiceDetails: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 10,
    textAlign: "left",
  },
  invoiceStatus: {},
  icon: {
    height: 30,
    width: 30,
    tintColor: COLORS.primary,
    marginLeft: 10,
  },
  addButton: {
    height: 50,
    width: 50,
    borderRadius: 50,
    backgroundColor: COLORS.white,
    position: "absolute",
    right: 0,
    bottom: 0,
    margin: 15,
    padding: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.34,
    shadowRadius: 6.27,

    elevation: 10,
  },
  addButtonIcon: {
    resizeMode: "contain",
    height: "100%",
    width: "100%",
  },
});
