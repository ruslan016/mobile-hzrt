import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useData } from "../context/DataContext";
import i18n from "../lan";
import { useFocusEffect } from "@react-navigation/native";
import { COLORS, ICONS, THEME } from "../contants";
import moment from "moment";
import "moment/locale/he";

import DateTimePicker from "@react-native-community/datetimepicker";
import { useModal } from "../context/ModalContext";
import { useUser } from "../context/UserContext";
import Toast from "react-native-toast-message";
import { useAttendace } from "../context/AttendanceContext";

import AsyncStorage from "@react-native-async-storage/async-storage";
import AttendanceList from "../components/AttendanceList";
import DefficienciesScreen from "../components/DefficienciesScreen";
import HoursSummary from "../components/HoursSummary";
import ManualAttendanceForm from "../components/ManualAttendanceForm";
import DeficienciesList from "../components/DeficienciesList";
import AttendanceApproval from "../components/AttendanceApproval";

//components
const convertToDesiredFormat = (data) => {
  const groupedByDate = data.reduce((acc, item) => {
    const dateKey = moment(item.start).format("YYYY-MM-DD");
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push({
      attendanceID: item._id,
      start: item.start,
      end: item.end,
      notes: item.notes,
      editedStart: item.editedStart,
      editedEnd: item.editedEnd,
      approved: item.approved,
      approvedBy: item.approvedBy,
      approvalDate: item.approvalDate,
      approvalNotes: item.approvalNotes,
      manual: item.manual,
    });
    return acc;
  }, {});

  const result = Object.keys(groupedByDate).map((date) => ({
    date: date,
    times: groupedByDate[date],
  }));

  return result;
};

const AttendanceScreen = ({ route }) => {
  const email = route.params?.email;
  const name = route.params?.name;
  const unApprovedAttendances = route.params?.unapprovedAttendances;

  const { setTitle } = useData();
  const { setShowModal, setModalContent, showModal, showSubModal } = useModal();
  const { getMyAttendances, getDeficiencies, submitAttendance } =
    useAttendace();
  const { user } = useUser();

  const [attendances, setAttendances] = useState([]);
  const [originalAttendances, setOriginalAttendances] = useState([]);
  const [summary, setSummary] = useState([]);
  const [deficiencies, setDeficiencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deficienciesLoading, setDeficienciesLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(null);
  const [status, setStatus] = useState(false);
  const [showStart, setShowStart] = useState(false);
  const [isNext, setIsNext] = useState(true);
  const [lastAttendance, setLastAttendance] = useState(null);

  useFocusEffect(() =>
    setTitle(email ? name : `${i18n.t("titles.drawerNavbar.attendance")}`)
  );

  const handleOpenDeficiencies = (deficiency) => {
    setModalContent(
      <DefficienciesScreen
        attendances={originalAttendances}
        deficiency={deficiency}
        email={email}
        deficiencies={deficiencies}
      />
    );
    setShowModal(true);
  };

  const onChangeStart = async (event, selectedDate) => {
    const currentDate = selectedDate || new Date();
    setCurrentDate(moment(currentDate));
    setShowStart(false);
  };

  const onChangeStartA = async (event, selectedDate) => {
    const currentDate = selectedDate || new Date();
    setCurrentDate(moment(currentDate));
    setShowStart(false);
  };

  const handleStartAttendace = async () => {
    const startTime = moment().format("YYYY-MM-DD HH:mm");
    const newTimeRow = {
      start: startTime,
    };
    //check if start is between or equal to deficienecy.from and deficiency.to
    const exists = deficiencies.find(
      (deficiency) =>
        moment(startTime)
          .startOf("day")
          .isBetween(
            moment(deficiency.from).startOf("day"),
            moment(deficiency.to).startOf("day"),
            null,
            "[]"
          ) ||
        moment(startTime)
          .startOf("day")
          .isSame(moment(deficiency.from).startOf("day"))
    );

    if (exists)
      return Toast.show({
        type: "error",
        text1: i18n.t("texts.youCantSubmitAnAttendanceWhenThereIsDeficiency"),
      });

    setOriginalAttendances((prev) => [newTimeRow, ...prev]);
    await AsyncStorage.setItem(
      email ? (email === user.email ? "a_s" : `${email}_a_s`) : "a_s",
      startTime
    );
    setStatus(true);
  };

  const handleEndAttendance = async () => {
    const startTime = await AsyncStorage.getItem(
      email ? (email === user.email ? "a_s" : `${email}_a_s`) : "a_s"
    );
    await AsyncStorage.removeItem(
      email ? (email === user.email ? "a_s" : `${email}_a_s`) : "a_s"
    );
    const endTime = moment().format("YYYY-MM-DD HH:mm");
    const newAttendance = await submitAttendance(
      startTime,
      endTime,
      "",
      "",
      email || user.email,
      undefined,
      undefined,
      undefined,
      false
    );

    setOriginalAttendances((prev) => {
      const newAttendances = [...prev];
      const missingEndAttendanceIndex = newAttendances.findIndex(
        (attendance) => !attendance.end
      );

      if (missingEndAttendanceIndex !== -1) {
        newAttendances[missingEndAttendanceIndex] = newAttendance;
      } else {
        newAttendances.unshift(newAttendance);
      }

      return newAttendances;
    });

    setStatus(false);
  };

  const handleEdit = (attendaceID, startTimeEdit, endTimeEdit) => {
    const date = moment(startTimeEdit, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD");
    setModalContent(
      <ManualAttendanceForm
        email={email}
        edit={attendaceID}
        editDate={date}
        editStartTime={startTimeEdit}
        editEndTime={endTimeEdit}
        setOriginalAttendances={setOriginalAttendances}
        deficiencies={deficiencies}
      />
    );
    setShowModal(true);
  };

  const handleOpenManualAttendace = () => {
    setModalContent(
      <ManualAttendanceForm
        email={email}
        deficiencies={deficiencies}
        setOriginalAttendances={setOriginalAttendances}
      />
    );
    setShowModal(true);
  };

  const fetchData = async (reset) => {
    setLoading(true);
    try {
      const lstAttrance = reset ? null : lastAttendance;
      const { data, summary } = await getMyAttendances(
        email,
        lstAttrance,
        currentDate
      );
      const { attendances: newAttendances, isNext, lastId } = data;

      setLastAttendance(lastId);
      setOriginalAttendances((prev) =>
        reset ? [...newAttendances] : [...prev, ...newAttendances]
      );
      setIsNext(isNext);
      setSummary({ ...summary });

      const startTimeString = await AsyncStorage.getItem(
        email ? (email === user.email ? "a_s" : `${email}_a_s`) : "a_s"
      );
      if (startTimeString) {
        setStatus(true);
        setOriginalAttendances((prev) => [
          {
            start: startTimeString,
          },
          ...prev,
        ]);
      }
    } catch (error) {
      console.log(error);
    }
    setLoading(false);
  };

  const fetchDeficiencies = async () => {
    setDeficienciesLoading(true);
    return setTimeout(async () => {
      const deficiencies = await getDeficiencies(email);
      setDeficiencies(deficiencies);
      setDeficienciesLoading(false);
    }, 500);
  };

  useEffect(() => {
    fetchData(true);
  }, [currentDate]);

  useEffect(() => {
    setAttendances(convertToDesiredFormat(originalAttendances));
  }, [originalAttendances]);

  useEffect(() => {
    if (!showSubModal && !showModal) {
      const timeout = fetchDeficiencies();
      return () => clearTimeout(timeout);
    }
  }, [showSubModal, showModal, email]);

  return (
    <TouchableWithoutFeedback
      className="flex-1 bg-white"
      onPress={() => setShowStart(false)}
    >
      <ScrollView className="bg-white">
        <View className="px-5">
          <View
            style={[
              styles.row,
              {
                flexDirection: "column",
                paddingTop: 0,
              },
            ]}
          >
            <View
              style={[
                styles.row,
                {
                  borderBottomWidth: 0,
                  width: "100%",
                },
              ]}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <Image
                  style={styles.buttonTitleIcon}
                  source={ICONS.attendance}
                />
                <Text style={styles.rowTitle}>
                  {attendances.length > 0
                    ? i18n.t("titles.drawerNavbar.attendance")
                    : i18n.t("texts.noAttendance")}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  gap: 10,
                }}
              >
                {loading ? (
                  <ActivityIndicator />
                ) : (
                  <>
                    <TouchableOpacity
                      onPress={() => handleOpenManualAttendace()}
                      style={styles.button}
                    >
                      <Image style={styles.buttonIcon} source={ICONS.edit} />
                    </TouchableOpacity>
                    {status ? (
                      <TouchableOpacity
                        onPress={() => handleEndAttendance()}
                        style={[
                          styles.button,
                          {
                            backgroundColor: "indianred",
                          },
                        ]}
                      >
                        <Image
                          style={[
                            styles.buttonIcon,
                            {
                              tintColor: COLORS.white,
                            },
                          ]}
                          source={ICONS.stop}
                        />
                        <Text
                          style={[
                            styles.buttonText,
                            {
                              color: COLORS.white,
                            },
                          ]}
                        >
                          {i18n.t("texts.stop")}
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={() => handleStartAttendace()}
                        style={styles.button}
                      >
                        <Image style={styles.buttonIcon} source={ICONS.start} />
                        <Text style={styles.buttonText}>
                          {i18n.t("texts.start")}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>
            </View>
            <AttendanceList
              fetchData={() => fetchData(false)}
              isNext={isNext}
              handleChangeDate={() => setShowStart(true)}
              currentDate={currentDate}
              handleOpenAttendace={handleEdit}
              cancelFilter={() => setCurrentDate(null)}
              attendaces={attendances}
              loading={loading}
            />
          </View>
          {showStart && (
            <View
              style={{
                position: "absolute",
                backgroundColor: "white",
                zIndex: 9999,
                top: "50%",
                height: 200,
                transform: [{ translateY: -100 }],
              }}
            >
              {Platform.OS === "ios" ? (
                <DateTimePicker
                  value={currentDate?.toDate() || new Date()}
                  mode={"date"}
                  display={"spinner"}
                  onChange={onChangeStart}
                />
              ) : (
                <DateTimePicker
                  value={currentDate?.toDate() || new Date()}
                  mode={"date"}
                  display={"default"}
                  onChange={onChangeStartA}
                />
              )}
            </View>
          )}
          <View
            style={[
              styles.row,
              {
                flexDirection: "column",
              },
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                width: "100%",
                justifyContent: "space-between",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <Image
                  style={styles.buttonTitleIcon}
                  source={ICONS.cancelAttendance}
                />
                <Text style={styles.rowTitle}>
                  {deficiencies.length > 0
                    ? i18n.t("texts.deficiencies")
                    : i18n.t("texts.noDeficiencies")}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  gap: 10,
                }}
              >
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleOpenDeficiencies()}
                >
                  <Image style={styles.buttonIcon} source={ICONS.add} />
                  <Text style={styles.buttonText}>{i18n.t("texts.add")}</Text>
                </TouchableOpacity>
              </View>
            </View>
            {deficienciesLoading ? (
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <ActivityIndicator />
              </View>
            ) : (
              <DeficienciesList
                deficiencies={deficiencies}
                handleOpenDeficiencies={handleOpenDeficiencies}
              />
            )}
          </View>
          <View
            style={{
              borderBottomWidth: 1,
              borderBottomColor: COLORS.lightgray,
              paddingVertical: 20,
              justifyContent: "flex-start",
              alignItems: "flex-start",
              marginLeft: Platform.OS === "ios" ? 20 : 0,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Image style={styles.buttonTitleIcon} source={ICONS.chart} />
              <Text style={styles.rowTitle}>
                {i18n.t("texts.hoursSummary")}
              </Text>
            </View>
            {loading ? (
              <View
                style={{
                  paddingVertical: 20,
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <ActivityIndicator />
              </View>
            ) : (
              <HoursSummary summary={summary} />
            )}
          </View>
          {email ? (
            <View className="py-4">
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <Image style={styles.buttonTitleIcon} source={ICONS.check} />
                <Text style={styles.rowTitle}>
                  {attendances.length > 0
                    ? i18n.t("texts.attendanceApproval")
                    : i18n.t("texts.noAttendanceApproval")}
                </Text>
              </View>
              <AttendanceApproval
                userUnapprovedAttendances={unApprovedAttendances}
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </TouchableWithoutFeedback>
  );
};

export default AttendanceScreen;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightgray,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.darkgray,
  },
  buttonTitleIcon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 10,
    borderRadius: 5,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  buttonIcon: {
    width: 10,
    height: 10,
    resizeMode: "contain",
  },
  buttonText: {
    color: "#3f3f3f",
    fontSize: 10,
    fontWeight: "700",
  },
  // Deffeniencies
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
  filterContainer: {
    width: (80 / 100) * THEME.screenWidth,
    backgroundColor: COLORS.white,
    paddingVertical: 20,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
});
