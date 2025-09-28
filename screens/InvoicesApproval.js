import {
  I18nManager,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Pressable,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useData } from "../context/DataContext";
import i18n from "../lan";
import { useFocusEffect } from "@react-navigation/native";
import { COLORS, ICONS, THEME } from "../contants";
import Br from "../components/Br";
import { useModal } from "../context/ModalContext";
import { Dropdown } from "react-native-element-dropdown";
import AntDesign from "@expo/vector-icons/AntDesign";
import moment from "moment";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Alert } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const getDate = (data) => {
  return moment(data).endOf("day").format("DD/MM/YYYY");
};

const InvoiceMoreDetails = ({
  invoice,
  expenses,
  filter,
  navigate,
  filterData,
}) => {
  const { setShowModal } = useModal();

  const {
    employee_number,
    entity_id,
    entity_name,
    id_number,
    inv_num,
    inv_rem,
    invoices_num_per_expense_area,
    is_trip,
    name,
    total_approved_with_vat,
    total_num_of_invoices,
    total_per_expense_area,
    total_with_vat,
    total_without_vat,
    user_id,
  } = invoice;

  const invoiceFilter = {
    is_trip: is_trip ? "1" : "0",
    user_id,
    by_invoce_date: filter.by_invoce_date,
    filter_trip_id: "",
    to_date: filter.to_date,
    from_date: filter.from_date,
    filter_status: filter.filter_status,
    filter_expense_area_id: filter.filter_expense_area_id,
    filter_minimum_amount: filter.filter_minimum_amount,
    name,
  };

  const handlePress = () => {
    setShowModal(false);
    navigate("EmployeeInvoices", {
      filter: JSON.stringify(invoiceFilter),
      filterData: JSON.stringify(filterData),
    });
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
      <View style={styles.moreInfoRow}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {i18n.t("texts.InvoicesApproval.name")}
          </Text>
        </View>
        <Text>{name ?? "--"}</Text>
      </View>
      <View style={styles.moreInfoRow}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {i18n.t("texts.InvoicesApproval.employeeName")}
          </Text>
        </View>
        <Text>{employee_number ?? "--"}</Text>
      </View>
      <View style={styles.moreInfoRow}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {i18n.t("texts.InvoicesApproval.id")}
          </Text>
        </View>
        <Text>{id_number ?? "--"}</Text>
      </View>
      <View style={styles.moreInfoRow}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {i18n.t("texts.InvoicesApproval.corporateEntity")}
          </Text>
        </View>
        <Text>{entity_name ?? "--"}</Text>
      </View>
      <View style={styles.moreInfoRow}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {i18n.t("texts.InvoicesApproval.totalRequiredToBeApproved")}
          </Text>
        </View>
        <Text>{total_approved_with_vat ?? "--"}</Text>
      </View>
      <View style={styles.moreInfoRow}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {i18n.t("texts.InvoicesApproval.totalApprovedWithVAT")}
          </Text>
        </View>
        <Text>{total_with_vat ?? "--"}</Text>
      </View>
      <View style={styles.moreInfoRow}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {i18n.t("texts.InvoicesApproval.foreignInvoices")}
          </Text>
        </View>
        <Text>{total_approved_with_vat ?? "--"}</Text>
      </View>
      <View style={styles.moreInfoRow}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {i18n.t("texts.InvoicesApproval.trips")}
          </Text>
        </View>
        <Text>{is_trip ? "V" : "X"}</Text>
      </View>
      {Object.keys(total_per_expense_area).map((expenseID) => {
        const expense = expenses.find(({ expense_area_id }) => {
          return expense_area_id == expenseID;
        });
        if (!expense) return null;
        return (
          <View key={`${expenseID}`} style={styles.moreInfoRow}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Text style={{ fontWeight: "bold" }}>{expense?.name ?? ""}</Text>
            </View>
            <Text>{total_per_expense_area[expenseID]}</Text>
          </View>
        );
      })}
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
        onPress={handlePress}
      >
        <Text>{i18n.t("texts.InvoicesApproval.invoiceDetails")}</Text>
      </TouchableOpacity>
    </View>
  );
};

const Filter = ({ filterData, filter, setFilter }) => {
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

  const handleSubmit = () => {
    if (
      !moment(startDate)
        .endOf("day")
        .isSameOrBefore(moment(endDate).endOf("day"))
    ) {
      return Alert.alert(i18n.t("error.date"));
    }

    const filter = {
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

    setFilter(filter);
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

const InvoicesApproval = ({ navigation }) => {
  const {
    setTitle,
    getEntities,
    loadEmployeeInvoice,
    approveUsersInvoices,
    markUsersInvoices,
  } = useData();
  const { setShowModal, setModalContent, setShowSubModal, setSubModalContent } =
    useModal();

  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [marks, setMarks] = useState([]);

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
    circle2TranlateX.value = withSpring(I18nManager.isRTL ? 60 : -60);
    circle3TranlateX.value = withSpring(I18nManager.isRTL ? 80 : -80);
  };

  const closeCricle = () => {
    circle1TranlateY.value = withTiming(0);
    circle2TranlateY.value = withTiming(0);
    circle2TranlateX.value = withTiming(0);
    circle3TranlateX.value = withTiming(0);
  };

  const [filter, setFilter] = useState({
    from_date: moment(new Date()).endOf("day").toDate(),
    to_date: moment(new Date()).endOf("day").toDate(),
    by_invoce_date: "0",
    to_date_approve: "0",
    filter_status: "0",
    filter_entity_id: "0",
    filter_expense_area_id: "0",
    is_paid: "0",
    is_in_progress: "0",
    "in progress invoices": "0",
    approved_by: "0",
    approved_in_range: "0",
    filter_minimum_amount: "0",
  });

  const [filterData, setFilterData] = useState({});

  const handleGetInvoices = async () => {
    try {
      const data = await loadEmployeeInvoice(filter);
      setExpenses(data.expense_areas);
      setInvoices(data.invoces.invoices_summary);
    } catch (error) {
      console.log(error);
      // Alert.alert(i18n.t("error.somethingWentWrong"));
    }
  };

  const handleOpenFilter = () => {
    setModalContent(
      <Filter filterData={filterData} filter={filter} setFilter={setFilter} />
    );
    setShowModal(true);
  };

  useFocusEffect(() =>
    setTitle(i18n.t("titles.drawerNavbar.InvoicesApproval"))
  );

  const getChildren = (object, data) => {
    // Safeguard against null or undefined object
    if (!object) return;

    const children = object.children;
    const objectData = {};
    objectData.label = object.name;
    objectData.value = object.entity_id;
    data.push(objectData);
    // Check if children is an object and has keys
    if (
      children &&
      typeof children === "object" &&
      Object.keys(children).length > 0
    ) {
      Object.keys(children).forEach((key) => {
        getChildren(children[key], data);
      });
    }
  };

  const handleGetData = async () => {
    const filterData = {};
    try {
      //get entities
      const entities = await getEntities();
      const entitiesData = [];
      Object.values(entities).forEach((entity) => {
        getChildren(entity, entitiesData);
      });
      filterData.company = entitiesData;

      //get expenses
      filterData.expenses = expenses.map(({ expense_area_id, name }) => ({
        label: name,
        value: expense_area_id,
      }));

      //get byDate
      filterData.byDate = [
        {
          label: i18n.t("texts.InvoicesApproval.byDate0"),
          value: "0",
        },
        {
          label: i18n.t("texts.InvoicesApproval.byDate1"),
          value: "1",
        },
        {
          label: i18n.t("texts.InvoicesApproval.byDate2"),
          value: "2",
        },
      ];

      //isPayed
      filterData.isPayed = [
        {
          label: i18n.t("texts.InvoicesApproval.notPayed"),
          value: "1",
        },
        {
          label: i18n.t("texts.InvoicesApproval.isPayed"),
          value: "2",
        },
      ];

      //inProgress
      filterData.inProgress = [
        {
          label: i18n.t("texts.InvoicesApproval.notInProgress"),
          value: "1",
        },
        {
          label: i18n.t("texts.InvoicesApproval.inProgress"),
          value: "2",
        },
      ];

      //inProgress
      filterData.approvedBy = [
        {
          label: i18n.t("texts.InvoicesApproval.admin"),
          value: "1",
        },
        {
          label: i18n.t("texts.InvoicesApproval.other"),
          value: "2",
        },
      ];

      //status
      filterData.status = [
        {
          label: i18n.t("texts.InvoicesApproval.waitiForApproval"),
          value: "1",
        },
        {
          label: i18n.t("texts.InvoicesApproval.isApproved"),
          value: "2",
        },
        {
          label: i18n.t("texts.InvoicesApproval.parcialApproval"),
          value: "3",
        },
        {
          label: i18n.t("texts.InvoicesApproval.declined"),
          value: "4",
        },
      ];

      setFilterData(filterData);
    } catch (error) {
      console.error("Error fetching entities:", error);
    }
  };

  const handleShowPopup = (invoice) => {
    setShowModal(true);
    setModalContent(
      <InvoiceMoreDetails
        invoice={invoice}
        expenses={expenses}
        filter={filter}
        navigate={navigation.navigate}
        filterData={filterData}
      />
    );
  };

  const handleApproveConfirmation = () => {
    setShowSubModal(true);
    setSubModalContent(
      <Confirmation
        title={i18n.t("texts.EmployeeInvoice.approveConfirmation")}
        onApproval={handleApproveUsersInvoices}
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

  const handleApproveUsersInvoices = async () => {
    try {
      const filteredInvoices = invoices
        .filter((_, index) => marks.includes(index))
        .map(({ user_id, is_trip }) => ({
          user_id,
          is_trip: `${is_trip * 1}`,
        }));

      const {
        from_date,
        to_date,
        filter_entity_id,
        filter_expense_area_id,
        filter_minimum_amount,
        filter_status,
      } = filter;

      const requestData = {
        from_date,
        to_date,
        filter_entity_id,
        filter_expense_area_id,
        filter_minimum_amount,
        filter_status,
        employees: filteredInvoices,
      };

      await approveUsersInvoices(requestData);
      setMarks([]);
    } catch (error) {
      console.log(error);
    }
  };

  const handleMarkUsersInvoices = async () => {
    try {
      const filteredInvoices = invoices
        .filter((_, index) => marks.includes(index))
        .map(({ user_id, is_trip }) => ({
          id: user_id,
          is_trip: `${is_trip * 1}`,
        }));

      const {
        from_date,
        to_date,
        filter_entity_id,
        filter_expense_area_id,
        filter_minimum_amount,
        filter_status,
      } = filter;

      const requestData = {
        from_date,
        to_date,
        filter_entity_id,
        filter_expense_area_id,
        filter_minimum_amount,
        filter_status,
        is_paid: "1",
        invoices: filteredInvoices,
      };

      await markUsersInvoices(requestData);
      setMarks([]);
    } catch (error) {
      console.log(error);
    }
  };

  const handleUnmarkUsersInvoices = async () => {
    try {
      const filteredInvoices = invoices
        .filter((_, index) => marks.includes(index))
        .map(({ user_id, is_trip }) => ({
          id: user_id,
          is_trip: `${is_trip * 1}`,
        }));

      const {
        from_date,
        to_date,
        filter_entity_id,
        filter_expense_area_id,
        filter_minimum_amount,
        filter_status,
      } = filter;

      const requestData = {
        from_date,
        to_date,
        filter_entity_id,
        filter_expense_area_id,
        filter_minimum_amount,
        filter_status,
        is_paid: "0",
        invoices: filteredInvoices,
      };

      await markUsersInvoices(requestData);
      setMarks([]);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    handleGetData();
  }, [expenses]);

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
        style={[styles.filterButton, circle1Style]}
        onPress={handleApproveConfirmation}
      >
        <Image source={ICONS.accept} style={styles.filterIcon} />
      </AnimatedPressable>
      <AnimatedPressable
        onPress={() => handleMarkConfirmation(handleUnmarkUsersInvoices)}
        style={[styles.filterButton, circle2Style]}
      >
        <Image source={ICONS.notPayed} style={styles.filterIcon} />
      </AnimatedPressable>
      <AnimatedPressable
        onPress={() => handleMarkConfirmation(handleMarkUsersInvoices)}
        style={[styles.filterButton, circle3Style]}
      >
        <Image source={ICONS.payed} style={styles.filterIcon} />
      </AnimatedPressable>
      {invoices.length > 0 ? (
        <ScrollView style={styles.scroller}>
          {invoices.map((invoice, i) => {
            const { name, id_number } = invoice;
            return (
              <React.Fragment key={`${id_number}_${i}`}>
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
                    key={`${name}-${id_number}`}
                    style={[
                      styles.buttonContainer,
                      {
                        flex: 1,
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
                    <View>
                      <Text style={styles.buttonHeader}>{name}</Text>
                      <Text style={styles.buttonHeaderID}>{id_number}</Text>
                    </View>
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
          <Image
            source={ICONS.noInvoices}
            className="h-64 w-64 object-contain ml-10"
          />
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

export default InvoicesApproval;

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
