import {
  BackHandler,
  I18nManager,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useData } from "../context/DataContext";
import { COLORS, ICONS, THEME } from "../contants";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import { useModal } from "../context/ModalContext";
import i18n from "../lan";
import moment from "moment";

const InvoicePage = ({ data, navigate, setPage, page }) => {
  const { invoiceStatuses } = useData();
  const isFocused = useIsFocused();
  useEffect(() => {
    if (isFocused) setPage(page);
  }, [isFocused]);

  return (
    <ScrollView style={styles.container}>
      {data.map((dt, i) => (
        <TouchableOpacity
          onPress={() =>
            navigate("ReportDetails", {
              invoice_id: dt.invoice_id,
              invoiceText: dt.expense_area_name,
            })
          }
          key={i.toString()}
          style={styles.invoiceButton}
        >
          <View style={{ width: "75%" }}>
            <Text style={styles.invoiceDate}>
              {moment(dt.invoice_date).format("DD/MM/YYYY")}
            </Text>
            <Text style={styles.invoiceDetails}>
              {`${dt.currency_code} ${dt.amount} ${dt.expense_area_name}`}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              width: "25%",
            }}
          >
            <View
              style={{
                backgroundColor: COLORS.white,
                borderRadius: 50,
                padding: 10,
                justifyContent: "center",
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: {
                  width: 0,
                  height: 2,
                },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
                elevation: 5,
              }}
            >
              {invoiceStatuses[dt.status].split(" ").map((word, i) => (
                <Text
                  key={i.toString()}
                  style={{
                    fontSize: 8,
                    fontWeight: "bold",
                  }}
                >
                  {word}
                </Text>
              ))}
            </View>
            <Image style={styles.icon} source={ICONS.rightArrow} />
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const MyTabs = ({ goBack, navigate }) => {
  const { myInvoices, exchangeRate } = useData();
  const { showModal, setShowModal } = useModal();
  const [page, setPage] = useState(0);

  const tabLabels = [
    i18n.t("titles.tabNavbar.thisMonth"),
    i18n.t("titles.tabNavbar.lastMonth"),
    i18n.t("titles.tabNavbar.2MonthsAgo"),
  ];

  const getSumAll = () => {
    return myInvoices.reduce((accumulator, item) => {
      return (
        accumulator +
        item.reduce((subTotal, invoice) => {
          const amount =
            parseFloat(invoice.amount) /
            parseFloat(exchangeRate[invoice.currency_code]);
          return !isNaN(amount) ? subTotal + amount : subTotal;
        }, 0)
      );
    }, 0);
  };

  const getMonthSum = (month) => {
    return myInvoices[month].reduce((subTotal, invoice) => {
      const amount =
        parseFloat(invoice.amount) /
        parseFloat(exchangeRate[invoice.currency_code]);
      return !isNaN(amount) ? subTotal + amount : subTotal;
    }, 0);
  };

  useEffect(() => {
    const backAction = () => {
      showModal ? setShowModal(false) : goBack();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [showModal]);

  return (
    <>
      <View style={styles.invoicesDetails}>
        <Text>{`${i18n.t("texts.myInvoices.totalRefundsForMonth")} ${
          getMonthSum(page)?.toFixed(2) ?? 0
        } ${i18n.t("texts.myInvoices.nis")}`}</Text>
        <Text>{`${i18n.t("texts.myInvoices.totalReportedInvoicesSum")} ${
          getSumAll()?.toFixed(2) ?? 0
        } ${i18n.t("texts.myInvoices.nis")}`}</Text>
      </View>

      <View style={styles.tabButtonsContainer}>
        {tabLabels.map((label, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => setPage(index)}
            style={[styles.tabButton, page === index && styles.activeTabButton]}
          >
            <Text
              style={[
                styles.tabButtonText,
                page === index && styles.activeTabButtonText,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <InvoicePage
        setPage={setPage}
        page={page}
        data={myInvoices[page]}
        navigate={navigate}
      />
    </>
  );
};

const MyInvoices = ({ navigation }) => {
  const { setTitle } = useData();
  useFocusEffect(() => setTitle(i18n.t("titles.mainNavbar.MyInvoices")));

  return (
    <View style={styles.container}>
      <MyTabs goBack={navigation.goBack} navigate={navigation.navigate} />
    </View>
  );
};

export default MyInvoices;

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
    flex: 0.3,
  },
  icon: {
    height: 30,
    width: 30,
    tintColor: COLORS.primary,
    marginLeft: 10,
  },
  invoicesDetails: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
  },
  tabButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    backgroundColor: COLORS.lightgray,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.gray,
  },
  activeTabButton: {
    backgroundColor: COLORS.primary,
  },
  tabButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "500",
  },
  activeTabButtonText: {
    fontWeight: "700",
  },
});
