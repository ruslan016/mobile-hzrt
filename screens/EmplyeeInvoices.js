import {
  I18nManager,
  StyleSheet,
  Text,
  View,
  Image,
  Pressable,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Keyboard,
  TouchableWithoutFeedback,
  Platform,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useData } from "../context/DataContext";
import { COLORS, ICONS, THEME } from "../contants";

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import i18n from "../lan";
import Br from "../components/Br";
import { Dropdown } from "react-native-element-dropdown";
import AntDesign from "@expo/vector-icons/AntDesign";
import moment from "moment";
import { useModal } from "../context/ModalContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Alert } from "react-native";
import ImageViewing from "react-native-image-viewing";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const getDate = (data) => {
  return moment(data).endOf("day").format("DD/MM/YYYY");
};

const Filter = ({ filterData, filter, setFilter, handleGetInvoices }) => {
  const { setShowModal } = useModal();
  const [startShow, setStartShow] = useState(false);
  const [startText, setStartText] = useState(
    getDate(filter?.from_date ?? new Date())
  );
  const [startDate, setStartDate] = useState(
    moment(filter?.from_date ?? new Date())
      .endOf("day")
      .toDate()
  );
  const [endShow, setEndShow] = useState(false);
  const [endText, setEndText] = useState(
    getDate(filter?.to_date ?? new Date())
  );
  const [endDate, setEndDate] = useState(
    moment(filter?.to_date ?? new Date())
      .endOf("day")
      .toDate()
  );

  const [company, setCompany] = useState(filter?.filter_entity_id ?? "0");
  const [field, setField] = useState(filter?.filter_expense_area_id ?? "0");
  const [byDate, setByDate] = useState(filter?.by_invoce_date ?? "0");
  const [amount, setAmount] = useState(filter?.filter_minimum_amount ?? "0");
  const [isPayed, setIsPayed] = useState(filter?.is_paid ?? "0");
  const [inProgress, setInProgress] = useState(filter?.is_in_progress ?? "0");
  const [approvedBy, setApprovedBy] = useState(filter?.to_date_approve ?? "0");
  const [status, setStatus] = useState(filter?.filter_status ?? "0");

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

  useEffect(() => {
    Platform.OS === "ios" && !startShow && setStartShow(true);
  }, [startShow]);

  useEffect(() => {
    Platform.OS === "ios" && !endShow && setEndShow(true);
  }, [endShow]);

  const handleSubmit = async () => {
    if (
      !moment(startDate)
        .endOf("day")
        .isSameOrBefore(moment(endDate).endOf("day"))
    ) {
      return Alert.alert(i18n.t("error.date"));
    }

    const newFilter = {
      ...filter,
      from_date: moment(startDate).endOf("day").format("YYYY-MM-DD"),
      to_date: moment(endDate).endOf("day").format("YYYY-MM-DD"),
      by_invoce_date: byDate,
      to_date_approve: approvedBy,
      filter_status: status,
      filter_entity_id: company,
      filter_expense_area_id: field,
      is_paid: isPayed,
      is_in_progress: inProgress,
      "in progress invoices": inProgress,
      approved_by: approvedBy,
      approved_in_range: "0",
      filter_minimum_amount: amount,
    };

    setFilter(newFilter);
    await handleGetInvoices();
    setShowModal(false);
  };

  return (
    <View style={styles.filterContainer}>
      <View style={styles.rowData}>
        <Text style={styles.rowDataText}>
          {i18n.t("texts.InvoicesApproval.minAmount")}
        </Text>
        <TextInput
          keyboardType="number-pad"
          style={[styles.iconButton, styles.textInput]}
          onChangeText={(text) => setAmount(parseInt(text))}
          value={`${isNaN(amount) ? 0 : amount}`}
        />
      </View>
      <View
        style={{
          marginVertical: 5,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: "bold",
          }}
        >
          {i18n.t("texts.InvoicesApproval.field")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Dropdown
            style={[
              styles.dropdown,
              {
                width: field === "0" ? "100%" : "90%",
              },
            ]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            data={filterData?.expenses ?? []}
            search
            maxHeight={300}
            labelField="label"
            valueField="value"
            placeholder="Select item"
            searchPlaceholder="Search..."
            //   mode="modal"
            value={field}
            onChange={(item) => {
              setField(item.value);
            }}
            renderLeftIcon={() => (
              <AntDesign
                style={styles.dropDownIcon}
                color="black"
                name="Safety"
                size={20}
              />
            )}
          />
          {field !== "0" && (
            <TouchableOpacity onPress={() => setField("0")}>
              <AntDesign
                color="indianred"
                name="close"
                size={20}
                style={{ marginTop: 2 }}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View
        style={{
          marginVertical: 5,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: "bold",
          }}
        >
          {i18n.t("texts.InvoicesApproval.company")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Dropdown
            style={[
              styles.dropdown,
              {
                width: company === "0" ? "100%" : "90%",
              },
            ]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            data={filterData?.company ?? []}
            search
            maxHeight={300}
            labelField="label"
            valueField="value"
            placeholder="Select item"
            searchPlaceholder="Search..."
            //   mode="modal"
            value={company}
            onChange={(item) => {
              setCompany(item.value);
            }}
            renderLeftIcon={() => (
              <AntDesign
                style={styles.dropDownIcon}
                color="black"
                name="Safety"
                size={20}
              />
            )}
          />
          {company !== "0" && (
            <TouchableOpacity onPress={() => setCompany("0")}>
              <AntDesign
                color="indianred"
                name="close"
                size={20}
                style={{ marginTop: 2 }}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View
        style={{
          marginVertical: 5,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: "bold",
          }}
        >
          {i18n.t("texts.InvoicesApproval.status")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Dropdown
            style={[
              styles.dropdown,
              {
                width: status === "0" ? "100%" : "90%",
              },
            ]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            data={filterData?.status ?? []}
            maxHeight={300}
            labelField="label"
            valueField="value"
            placeholder="Select item"
            searchPlaceholder="Search..."
            //   mode="modal"
            value={status}
            onChange={(item) => {
              setStatus(item.value);
            }}
            renderLeftIcon={() => (
              <AntDesign
                style={styles.dropDownIcon}
                color="black"
                name="Safety"
                size={20}
              />
            )}
          />
          {status !== "0" && (
            <TouchableOpacity onPress={() => setStatus("0")}>
              <AntDesign
                color="indianred"
                name="close"
                size={20}
                style={{ marginTop: 2 }}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View
        style={{
          marginVertical: 5,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: "bold",
          }}
        >
          {i18n.t("texts.InvoicesApproval.payed")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Dropdown
            style={[
              styles.dropdown,
              {
                width: isPayed === "0" ? "100%" : "90%",
              },
            ]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            data={filterData?.isPayed ?? []}
            maxHeight={300}
            labelField="label"
            valueField="value"
            placeholder="Select item"
            searchPlaceholder="Search..."
            //   mode="modal"
            value={isPayed}
            onChange={(item) => {
              setIsPayed(item.value);
            }}
            renderLeftIcon={() => (
              <AntDesign
                style={styles.dropDownIcon}
                color="black"
                name="Safety"
                size={20}
              />
            )}
          />
          {isPayed !== "0" && (
            <TouchableOpacity onPress={() => setIsPayed("0")}>
              <AntDesign
                color="indianred"
                name="close"
                size={20}
                style={{ marginTop: 2 }}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View
        style={{
          marginVertical: 5,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: "bold",
          }}
        >
          {i18n.t("texts.InvoicesApproval.progress")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Dropdown
            style={[
              styles.dropdown,
              {
                width: inProgress === "0" ? "100%" : "90%",
              },
            ]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            data={filterData?.inProgress ?? []}
            maxHeight={300}
            labelField="label"
            valueField="value"
            placeholder="Select item"
            searchPlaceholder="Search..."
            //   mode="modal"
            value={inProgress}
            onChange={(item) => {
              setInProgress(item.value);
            }}
            renderLeftIcon={() => (
              <AntDesign
                style={styles.dropDownIcon}
                color="black"
                name="Safety"
                size={20}
              />
            )}
          />
          {inProgress !== "0" && (
            <TouchableOpacity onPress={() => setInProgress("0")}>
              <AntDesign
                color="indianred"
                name="close"
                size={20}
                style={{ marginTop: 2 }}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View
        style={{
          marginVertical: 5,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: "bold",
          }}
        >
          {i18n.t("texts.InvoicesApproval.approved")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Dropdown
            style={[
              styles.dropdown,
              {
                width: approvedBy === "0" ? "100%" : "90%",
              },
            ]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            data={filterData?.approvedBy ?? []}
            maxHeight={300}
            labelField="label"
            valueField="value"
            placeholder="Select item"
            searchPlaceholder="Search..."
            //   mode="modal"
            value={approvedBy}
            onChange={(item) => {
              setApprovedBy(item.value);
            }}
            renderLeftIcon={() => (
              <AntDesign
                style={styles.dropDownIcon}
                color="black"
                name="Safety"
                size={20}
              />
            )}
          />
          {approvedBy !== "0" && (
            <TouchableOpacity onPress={() => setApprovedBy("0")}>
              <AntDesign
                color="indianred"
                name="close"
                size={20}
                style={{ marginTop: 2 }}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View
        style={{
          marginVertical: 5,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: "bold",
          }}
        >
          {i18n.t("texts.InvoicesApproval.byDate")}
        </Text>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          inputSearchStyle={styles.inputSearchStyle}
          iconStyle={styles.iconStyle}
          data={filterData?.byDate ?? []}
          maxHeight={300}
          labelField="label"
          valueField="value"
          placeholder="Select item"
          searchPlaceholder="Search..."
          //   mode="modal"
          value={byDate}
          onChange={(item) => {
            setByDate(item.value);
          }}
          renderLeftIcon={() => (
            <AntDesign
              style={styles.dropDownIcon}
              color="black"
              name="Safety"
              size={20}
            />
          )}
        />
      </View>
      <View style={[styles.rowData, { marginBottom: 5 }]}>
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
          {Platform.OS === "android" && (
            <Text style={{ fontSize: 12 }}>{startText}</Text>
          )}
          <Image style={styles.icon} source={ICONS.calendar} />
        </TouchableOpacity>
      </View>
      <View style={[styles.rowData, { marginBottom: 5 }]}>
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
          {Platform.OS === "android" && (
            <Text style={{ fontSize: 12 }}>{endText}</Text>
          )}
          <Image style={styles.icon} source={ICONS.calendar} />
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={{
          width: "100%",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: COLORS.primary,
          borderRadius: 5,
          padding: 10,
          marginTop: 10,
        }}
        onPress={handleSubmit}
      >
        <Text>{i18n.t("buttons.confirm")}</Text>
      </TouchableOpacity>
    </View>
  );
};

const ApproveInvoice = ({
  invoiceID,
  invoice,
  invoiceStatusData,
  invoiceStatus,
  approved_amount,
  handleGetInvoices,
  invoiceDetails,
}) => {
  const [status, setStatus] = useState(invoiceStatus);
  const [remark, setRemark] = useState(invoiceDetails?.remarks_text ?? "");
  const [approvedAmount, setApprovedAmount] = useState(approved_amount ?? "0");

  const { updateInvoiceStatus } = useData();
  const { setShowSubModal, setSubModalContent } = useModal();

  const handleConfirmation = () => {
    if (approvedAmount * 1 <= 0 && status === 3)
      return Alert.alert(i18n.t("error.invoiceApprovedAmount"));

    setShowSubModal(true);
    setSubModalContent(
      <Confirmation
        title={
          invoiceStatus === 2
            ? i18n.t("texts.EmployeeInvoice.approveConfirmation2")
            : i18n.t("texts.EmployeeInvoice.approveConfirmation")
        }
        onApproval={handleSubmit}
      />
    );
  };

  const handleSubmit = async () => {
    try {
      const requestData = {
        invoice_id: invoiceID,
        expense_area: invoice.expense_area_id,
        status,
        is_paid: invoice.is_payed,
        in_progress: invoice.in_progress,
        partial_amount: approvedAmount,
        rejection_reason: invoice.reject_reason ?? "0",
        rejection_other_text: "",
        various: invoice.various ?? "",
        remarks_text: remark,
      };

      setShowSubModal(false);
      await updateInvoiceStatus(requestData);
      await handleGetInvoices();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View
        style={[
          styles.filterContainer,
          {
            paddingHorizontal: 20,
            gap: 10,
            width: (95 / 100) * THEME.screenWidth,
          },
        ]}
      >
        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
          {i18n.t("texts.EmployeeInvoice.status")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Dropdown
            style={[
              styles.dropdown,
              {
                width: "100%",
              },
            ]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            data={
              invoiceStatusData
                ? invoiceStatusData
                    .map((label, value) => ({ label, value }))
                    .slice(1)
                : []
            }
            maxHeight={300}
            labelField="label"
            valueField="value"
            placeholder="Select item"
            searchPlaceholder="Search..."
            mode="modal"
            value={status}
            onChange={(item) => {
              setStatus(item.value);
            }}
            renderLeftIcon={() => (
              <AntDesign
                style={styles.dropDownIcon}
                color="black"
                name="Safety"
                size={20}
              />
            )}
          />
        </View>
        {status === 3 && (
          <TextInput
            style={{
              justifyContent: "flex-start",
              borderColor: "gray",
              borderWidth: 1,
              padding: 10,
              borderRadius: 5,
              marginTop: 20,
            }}
            value={approvedAmount}
            onChangeText={(text) => setApprovedAmount(text)}
            keyboardType="numeric"
            placeholder="Enter amount"
            maxLength={10} // Optional: you can set a max length
          />
        )}
        <TextInput
          style={{
            justifyContent: "flex-start",
            borderColor: "gray",
            borderWidth: 1,
            padding: 10,
            textAlignVertical: "top",
            borderRadius: 5,
            marginTop: 20,
          }}
          underlineColorAndroid="transparent"
          placeholder={i18n.t(`texts.EmployeeInvoice.adminNote`)}
          placeholderTextColor="grey"
          numberOfLines={10}
          multiline={true}
          value={remark}
          onChangeText={(text) => setRemark(text)}
        />
        <TouchableOpacity
          style={{
            width: "100%",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: COLORS.primary,
            borderRadius: 5,
            padding: 10,
            marginTop: 10,
          }}
          onPress={handleConfirmation}
        >
          <Text>{i18n.t("buttons.confirm")}</Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
};

const Confirmation = ({ title, onApproval }) => {
  return (
    <View
      style={[
        styles.filterContainer,
        {
          paddingHorizontal: 20,
          gap: 30,
          width: (95 / 100) * THEME.screenWidth,
          flexDirection: "column",
          justifyContent: "space-between",
        },
      ]}
    >
      <Text style={{ fontWeight: "500", fontSize: 16 }}>{title}</Text>
      <TouchableOpacity
        style={{
          width: "100%",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: COLORS.primary,
          borderRadius: 5,
          padding: 10,
          marginTop: 10,
        }}
        onPress={onApproval}
      >
        <Text>{i18n.t("buttons.confirm")}</Text>
      </TouchableOpacity>
    </View>
  );
};

const InvoiceMoreDetails = ({
  invoice,
  invoiceStatusData,
  handleGetInvoices,
  setInvoices,
  invoiceDetails,
}) => {
  const { setShowSubModal, setSubModalContent } = useModal();
  const { markInvoices } = useData();
  const [visible, setVisible] = useState(false);

  const {
    amount,
    approve_date,
    approved_amount,
    can_change_status,
    certified_by_user_id,
    certified_by_user_name,
    country_code,
    country_name,
    currency_code,
    expense_area_id,
    expense_area_name,
    image,
    in_progress,
    invoice_date,
    invoice_id,
    invoice_number,
    is_editable,
    is_payed,
    num_of_guests,
    reject_reason,
    remarks,
    status,
    upload_date,
    various,
  } = invoice;

  const [isPaid, setIsPaid] = useState(is_payed);

  const data = {
    approvalDate: approve_date
      ? moment(approve_date).endOf("day").format("DD/MM/YYYY")
      : "",
    uploadDate: upload_date
      ? moment(upload_date).endOf("day").format("DD/MM/YYYY")
      : "",
    field: expense_area_name ?? "",
    invoiceDate: invoice_date
      ? moment(invoice_date).endOf("day").format("DD/MM/YYYY")
      : "",
    invoiceAmount: amount ?? "",
    invoiceApprovedAmount: approved_amount ?? "",
    status: invoiceStatusData[status] ?? "",
    certifiedBy: certified_by_user_name ?? "",
    paid: is_payed ?? "",
    inProgress: in_progress
      ? i18n.t("buttons.yes")
      : i18n.t("buttons.no") ?? "",
    various: various ?? "--",
    image: image ?? "",
  };

  const handleConfirmation = () => {
    setShowSubModal(true);
    setSubModalContent(
      <Confirmation
        title={i18n.t("texts.EmployeeInvoice.paidConfirmation")}
        onApproval={handleMarkInvoices}
      />
    );
  };

  const handleMarkInvoices = async () => {
    try {
      const invoicesID = [invoice_id];
      setInvoices((prev) =>
        prev.map((invoice) =>
          invoicesID.includes(invoice.invoice_id)
            ? { ...invoice, is_payed: !isPaid * 1 }
            : invoice
        )
      );
      await markInvoices(invoicesID, !isPaid);
      await handleGetInvoices();
    } catch (error) {
      console.log(error);
    }
  };

  const handleChangeInvoiceStatus = () => {
    setShowSubModal(true);
    setSubModalContent(
      <ApproveInvoice
        invoiceID={invoice_id}
        invoice={invoice}
        approved_amount={approved_amount}
        invoiceStatus={status}
        invoiceStatusData={invoiceStatusData}
        handleGetInvoices={handleGetInvoices}
        invoiceDetails={invoiceDetails}
      />
    );
  };

  const renderDataDetail = (key) => {
    switch (key) {
      case "paid":
        return (
          <TouchableOpacity onPress={handleConfirmation}>
            <View
              style={{
                height: 20,
                width: 20,
                padding: 10,
                borderRadius: 10,
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: COLORS.primary,
                marginVertical: 10,
              }}
            >
              {data[key] ? (
                <View
                  style={{
                    height: 15,
                    width: 15,
                    borderRadius: 10,
                    backgroundColor: COLORS.primary,
                  }}
                />
              ) : null}
            </View>
          </TouchableOpacity>
        );
      case "status":
        return (
          <TouchableOpacity
            style={{
              paddingVertical: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
            }}
            onPress={handleChangeInvoiceStatus}
          >
            <Text style={{ fontWeight: "bold" }}>
              {data[key] ? `${data[key]}` : ""}
            </Text>
            <Image
              style={{
                height: 10,
                width: 10,
                transform: [{ rotate: "90deg" }],
                marginTop: 5,
              }}
              source={ICONS.rightArrow}
            />
          </TouchableOpacity>
        );
      case "image":
        return (
          <TouchableOpacity onPress={() => setVisible(true)}>
            <Image
              style={{
                height: 50,
                width: 50,
                borderRadius: 10,
                backgroundColor: "gray",
              }}
              source={{ uri: data[key] }}
            />
          </TouchableOpacity>
        );
      default:
        return (
          <Text style={{ fontWeight: "bold" }}>
            {data[key] ? `${data[key]}` : "--"}
          </Text>
        );
    }
  };

  return (
    <View
      style={[
        styles.filterContainer,
        {
          paddingHorizontal: 20,
          gap: 10,
          width: (95 / 100) * THEME.screenWidth,
        },
      ]}
    >
      <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
        {i18n.t("texts.EmployeeInvoice.moreInfo")}
      </Text>
      {Object.keys(data).map((key) => {
        return (
          <View key={key} style={styles.moreInfoRow}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Text style={{ fontWeight: "bold" }}>
                {i18n.t(`texts.EmployeeInvoice.${key}`)}
              </Text>
            </View>
            {renderDataDetail(key)}
          </View>
        );
      })}
      <ImageViewing
        images={[{ uri: image }]}
        imageIndex={0}
        visible={visible}
        onRequestClose={() => setVisible(false)}
      />
    </View>
  );
};

const EmplyeeInvoices = ({ route }) => {
  const { filter: routeFilter, filterData } = route.params;

  const {
    setTitle,
    getEmployeeInvoices,
    approvceInvoices,
    markInvoices,
    employeeInvoiceDetails,
  } = useData();

  const { setModalContent, setShowModal, setShowSubModal, setSubModalContent } =
    useModal();

  useFocusEffect(() => setTitle(filter?.name ?? ""));

  const [marks, setMarks] = useState([]);
  const [filter, setFilter] = useState(JSON.parse(routeFilter));
  const [invoiceStatusData, setInvoiceStatusData] = useState([]);
  const [invoices, setInvoices] = useState([]);

  const circle1TranlateY = useSharedValue(0);
  const circle2TranlateY = useSharedValue(0);
  const circle2TranlateX = useSharedValue(0);
  const circle3TranlateX = useSharedValue(0);

  const circle1Style = useAnimatedStyle(() => {
    return {
      zIndex: 1,
      transform: [
        {
          translateY: circle1TranlateY.value,
        },
      ],
    };
  });
  const circle2Style = useAnimatedStyle(() => {
    return {
      zIndex: 1,
      transform: [
        {
          translateY: circle2TranlateY.value,
        },
        {
          translateX: circle2TranlateX.value,
        },
      ],
    };
  });
  const circle3Style = useAnimatedStyle(() => {
    return {
      zIndex: 1,
      transform: [
        {
          translateX: circle3TranlateX.value,
        },
      ],
    };
  });

  const openCricle = () => {
    circle1TranlateY.value = withSpring(-80);
    circle2TranlateY.value = withSpring(-60);
    circle2TranlateX.value = withSpring(-60);
    circle3TranlateX.value = withSpring(-80);
  };

  const closeCricle = () => {
    circle1TranlateY.value = withTiming(0);
    circle2TranlateY.value = withTiming(0);
    circle2TranlateX.value = withTiming(0);
    circle3TranlateX.value = withTiming(0);
  };

  const handleOpenFilter = () => {
    setModalContent(
      <Filter
        filterData={JSON.parse(filterData)}
        filter={filter}
        setFilter={setFilter}
        handleGetInvoices={handleGetInvoices}
      />
    );
    setShowModal(true);
  };

  const handleShowPopup = async (invoice) => {
    const invoiceDetails = await employeeInvoiceDetails(invoice.invoice_id);
    setModalContent(
      <InvoiceMoreDetails
        handleGetInvoices={handleGetInvoices}
        invoice={invoice}
        invoiceStatusData={invoiceStatusData}
        setInvoices={setInvoices}
        invoiceDetails={invoiceDetails}
      />
    );
    setShowModal(true);
  };

  const handleGetInvoices = async () => {
    try {
      const data = await getEmployeeInvoices(filter);
      const {
        invoces: { invoice_statuses, invoices },
      } = data;
      setInvoiceStatusData(invoice_statuses);
      setInvoices(invoices);
    } catch (error) {
      console.log(error);
    }
  };

  const handleApproveConfirmation = () => {
    setShowSubModal(true);
    setSubModalContent(
      <Confirmation
        title={i18n.t("texts.EmployeeInvoice.approveConfirmation")}
        onApproval={handleApproveInvoices}
      />
    );
  };

  const handleMarkConfirmation = (onSuccess) => {
    setShowSubModal(true);
    setSubModalContent(
      <Confirmation
        title={i18n.t("texts.EmployeeInvoice.paidConfirmation")}
        onApproval={onSuccess}
      />
    );
  };

  const handleApproveInvoices = async () => {
    try {
      const invoicesID = invoices
        .filter((_, index) => marks.includes(index))
        .map(({ invoice_id }) => invoice_id);
      await approvceInvoices(invoicesID);
      setMarks([]);
    } catch (error) {
      console.log(error);
    }
  };

  const handleMarkInvoices = async () => {
    const prevInvoices = [...invoices];
    try {
      const invoicesID = invoices
        .filter((_, index) => marks.includes(index))
        .map(({ invoice_id }) => invoice_id);

      setInvoices((prev) =>
        prev.map((invoice) =>
          invoicesID.includes(invoice.invoice_id)
            ? { ...invoice, is_payed: 1 }
            : invoice
        )
      );
      await markInvoices(invoicesID, true);
      setMarks([]);
    } catch (error) {
      setInvoices(prevInvoices);
      console.log(error);
    }
  };

  const handleUnmarkInvoices = async () => {
    const prevInvoices = [...invoices];

    try {
      const invoicesID = invoices
        .filter((_, index) => marks.includes(index))
        .map(({ invoice_id }) => invoice_id);

      setInvoices((prev) =>
        prev.map((invoice) =>
          invoicesID.includes(invoice.invoice_id)
            ? { ...invoice, is_payed: 0 }
            : invoice
        )
      );
      await markInvoices(invoicesID, false);
      setMarks([]);
    } catch (error) {
      setInvoices(prevInvoices);
      console.log(error);
    }
  };

  useEffect(() => {
    handleGetInvoices();
  }, [filter]);

  useEffect(() => {
    if (marks.length > 0) {
      openCricle();
    } else {
      closeCricle();
    }
  }, [marks]);

  return (
    <View style={styles.container}>
      <Pressable style={styles.filterButton} onPress={handleOpenFilter}>
        <Image source={ICONS.filter} style={styles.filterIcon} />
      </Pressable>
      <AnimatedPressable
        onPress={handleApproveConfirmation}
        style={[styles.filterButton, circle1Style]}
      >
        <Image source={ICONS.accept} style={styles.filterIcon} />
      </AnimatedPressable>
      <AnimatedPressable
        onPress={() => handleMarkConfirmation(handleUnmarkInvoices)}
        style={[styles.filterButton, circle2Style]}
      >
        <Image source={ICONS.notPayed} style={styles.filterIcon} />
      </AnimatedPressable>
      <AnimatedPressable
        onPress={() => handleMarkConfirmation(handleMarkInvoices)}
        style={[styles.filterButton, circle3Style]}
      >
        <Image source={ICONS.payed} style={styles.filterIcon} />
      </AnimatedPressable>
      {invoices.length > 0 ? (
        <ScrollView style={styles.scroller}>
          {invoices.map((invoice, i) => {
            const {
              upload_date,
              expense_area_name,
              amount,
              currency_code,
              is_payed,
              approve_date,
            } = invoice;
            return (
              <React.Fragment key={`${i}`}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  {marks.includes(i) && (
                    <TouchableOpacity
                      style={{
                        padding: 10,
                        paddingHorizontal: 20,
                      }}
                      onPress={() =>
                        setMarks((prev) =>
                          prev.includes(i)
                            ? prev.filter((tg) => tg !== i)
                            : [...prev, i]
                        )
                      }
                    >
                      <AntDesign
                        color={COLORS.primary}
                        name="checkcircle"
                        size={15}
                      />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[
                      styles.buttonContainer,
                      {
                        flex: 1,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 5,
                        paddingLeft: marks.includes(i) ? 0 : 30,
                      },
                    ]}
                    onLongPress={() => {
                      setMarks((prev) =>
                        prev.includes(i)
                          ? prev.filter((tg) => tg !== i)
                          : [...prev, i]
                      );
                    }}
                    onPress={() => {
                      if (marks.length > 0) {
                        setMarks((prev) =>
                          prev.includes(i)
                            ? prev.filter((tg) => tg !== i)
                            : [...prev, i]
                        );
                      } else {
                        handleShowPopup(invoice);
                      }
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      {approve_date ? (
                        <Image
                          source={ICONS.accept}
                          style={styles.invoiceIcon}
                        />
                      ) : null}
                      {is_payed ? (
                        <Image
                          source={ICONS.payed}
                          style={styles.invoiceIcon}
                        />
                      ) : null}
                      <Text>{expense_area_name}</Text>
                    </View>
                    <View
                      style={{
                        flexDirection: "row",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                        }}
                      >
                        {amount}
                      </Text>
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: "bold",
                          margin: 5,
                        }}
                      >
                        {currency_code}
                      </Text>
                    </View>
                    <Text style={styles.uploadData}>
                      {moment(upload_date).endOf("day").format("DD/MM/YYYY")}
                    </Text>
                  </TouchableOpacity>
                </View>
                <Br />
              </React.Fragment>
            );
          })}
        </ScrollView>
      ) : (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingBottom: 30,
          }}
        >
          <Image source={ICONS.noInvoices} style={{ marginLeft: 31 }} />
          <Text
            style={{
              textAlign: "center",
              fontWeight: "bold",
              marginTop: 10,
            }}
          >
            {i18n.t("texts.InvoicesApproval.noInvoices")}
          </Text>
          <Text style={{ textAlign: "center", maxWidth: 250 }}>
            {i18n.t("texts.InvoicesApproval.tryFilter")}
          </Text>
        </View>
      )}
      <Br />
    </View>
  );
};

export default EmplyeeInvoices;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  buttonContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    padding: 15,
    paddingHorizontal: 30,
  },
  filterButton: {
    height: 50,
    width: 50,
    padding: 10,
    backgroundColor: COLORS.primary,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#000000",
    position: "absolute",
    right: 20,
    bottom: 20,
    zIndex: 2,
  },
  filterIcon: {
    height: "100%",
    width: "100%",
    resizeMode: "contain",
  },
  buttonHeaderContainer: {},
  buttonHeader: {
    fontWeight: "bold",
    fontSize: 14,
    textAlign: I18nManager.isRTL ? "right" : "left",
  },
  buttonHeaderID: {
    fontWeight: "500",
    fontSize: 12,
    color: COLORS.darkgray,
    textAlign: I18nManager.isRTL ? "right" : "left",
  },
  scroller: {
    flex: 1,
  },

  uploadData: {
    fontSize: 8,
    fontWeight: "bold",
    position: "absolute",
    right: 5,
    bottom: 0,
    color: "#6f6f6f",
  },

  invoiceIcon: {
    height: 15,
    width: 15,
    resizeMode: "contain",
  },

  //filterComponent
  filterContainer: {
    width: (80 / 100) * THEME.screenWidth,
    backgroundColor: COLORS.white,
    paddingVertical: 20,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  dropdown: {
    height: 30,
    borderBottomColor: "gray",
    borderBottomWidth: 0.5,
  },
  dropDownIcon: {
    marginRight: 5,
  },
  placeholderStyle: {
    fontSize: 12,
  },
  selectedTextStyle: {
    fontSize: 12,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
  rowData: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  iconButton: {
    flex: 1.5,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  icon: {
    height: 25,
    width: 25,
    resizeMode: "contain",
    marginLeft: 10,
  },
  rowDataText: {
    fontSize: 12,
    fontWeight: "500",
    marginRight: 20,
    flex: 1,
    textAlign: "left",
  },
  textInput: {
    fontSize: 12,
    padding: 5,
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 10,
    textAlign: I18nManager.isRTL ? "right" : "left",
  },

  //more info
  moreInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 2,
  },
});
