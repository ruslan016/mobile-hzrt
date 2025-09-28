import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  StyleSheet,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import moment from "moment";
import Toast from "react-native-toast-message";
import { COLORS, ICONS, THEME } from "../contants";
import i18n from "../lan";
import { useAttendace } from "../context/AttendanceContext";
import { useModal } from "../context/ModalContext";
import Confirmation from "./Confirmation"; // Add the proper path to the Confirmation component

const ManualAttendanceForm = ({
  email,
  edit,
  editDate,
  editStartTime,
  editEndTime,
  setOriginalAttendances,
  deficiencies,
}) => {
  const { setShowModal, setSubModalContent, setShowSubModal } = useModal();
  const { checkIfAttendanceExists, submitAttendance, editAttendance } =
    useAttendace();

  const [tempStartTime, setTempStartTime] = useState(moment());
  const [tempEndTime, setTempEndTime] = useState(moment());
  const [startTime, setStartTime] = useState(
    editStartTime ? moment(editStartTime, "YYYY-MM-DD HH:mm") : null
  );
  const [endTime, setEndTime] = useState(
    editEndTime ? moment(editEndTime, "YYYY-MM-DD HH:mm") : null
  );
  const [showStart, setShowStart] = useState(false);
  const [showEnd, setShowEnd] = useState(false);
  const [currentDate, setCurrentDate] = useState(
    editDate ? moment(editDate, "YYYY-MM-DD") : null
  );
  const [tempDate, setTempDate] = useState(moment());
  const [showDate, setShowDate] = useState(false);

  const confirmSubmition = (title) => {
    return new Promise((res, rej) => {
      setShowSubModal(true);
      setSubModalContent(
        <Confirmation
          title={title}
          onApproval={() => {
            res();
            setShowSubModal(false);
          }}
          onCancel={() => {
            rej();
            setShowSubModal(false);
          }}
        />
      );
    });
  };

  const confirmAttendance = () => {
    return new Promise((res, rej) => {
      setShowSubModal(true);
      setSubModalContent(
        <Confirmation
          title={i18n.t("texts.areYouSureYouWantToSaveAttendance")}
          onApproval={() => {
            res();
            setShowSubModal(false);
          }}
          onCancel={() => {
            rej();
            setShowSubModal(false);
          }}
        />
      );
    });
  };

  const onChangeDate = async (event, selectedDate) => {
    const currentDate = selectedDate || new Date();
    setTempDate(moment(currentDate));
  };

  const onChangeStartTime = async (event, selectedDate) => {
    const currentDate = selectedDate || new Date();
    setTempStartTime(moment(currentDate));
  };

  const handleStartTimeSubmition = async () => {
    setStartTime(tempStartTime);
    setShowStart(false);
    setTempDate(moment());
  };

  const onChangeEndTime = async (event, selectedDate) => {
    const currentDate = selectedDate || new Date();
    setTempEndTime(moment(currentDate));
  };

  const handleEndTimeSubmition = async () => {
    setEndTime(tempEndTime);
    setShowEnd(false);
    setTempDate(moment());
  };

  const handleDateSubmition = async () => {
    const exists = await checkIfAttendanceExists(
      email,
      moment(tempDate).format("YYYY-MM-DD")
    );
    if (!exists) {
      try {
        const title = i18n.t("texts.noEventFound");
        await confirmSubmition(title);
        setCurrentDate(moment(tempDate));
      } catch (error) {
        console.log(error);
        return;
      }
    } else {
      try {
        await confirmSubmition(i18n.t("texts.eventFound"));
        setCurrentDate(moment(tempDate));
      } catch (error) {
        console.log(error);
        return;
      }
    }
    setCurrentDate(tempDate);
    setShowDate(false);
    setTempDate(moment());
  };

  const onChangeDateA = async (event, selectedDate) => {
    const currentDate = selectedDate || new Date();
    setShowDate(false);
    if (event.type === "set") {
      const exists = await checkIfAttendanceExists(
        email,
        moment(currentDate).format("YYYY-MM-DD")
      );
      if (!exists) {
        try {
          const title = i18n.t("texts.noEventFound");
          await confirmSubmition(title);
          setCurrentDate(moment(tempDate));
        } catch (error) {
          console.log(error);
          return;
        }
      } else {
        try {
          await confirmSubmition(i18n.t("texts.eventFound"));
          setCurrentDate(moment(tempDate));
        } catch (error) {
          console.log(error);
          return;
        }
      }
      setCurrentDate(moment(currentDate));
    }
  };

  const onChangeStartTimeA = async (event, selectedDate) => {
    const currentDate = selectedDate || new Date();
    setShowStart(false);
    if (event.type === "set") {
      setStartTime(moment(currentDate));
    }
  };

  const onChangeEndTimeA = async (event, selectedDate) => {
    const currentDate = selectedDate || new Date();
    setShowEnd(false);
    if (event.type === "set") {
      setEndTime(moment(currentDate));
    }
  };

  const handleSubmit = async () => {
    try {
      if (!startTime || !endTime) {
        return Toast.show({
          type: "error",
          text1: "אנא מלא את כל השדות",
        });
      }

      //"YYYY-MM-DD HH:mm"
      const stringDate = currentDate.format("YYYY-MM-DD");
      const stringStartTime = `${stringDate} ${startTime.format("HH:mm")}`;
      const stringEndTime = `${stringDate} ${endTime.format("HH:mm")}`;

      if (startTime.isSameOrAfter(endTime)) {
        return Toast.show({
          type: "error",
          text1: "תאריך הסיום חייב להיות אחרי תאריך ההתחלה",
        });
      }
      try {
        await confirmAttendance();
      } catch (error) {
        return;
      }

      const deficiencyExists = deficiencies.some((deficiency) => {
        const from = moment(deficiency.from).startOf("day");
        const to = moment(deficiency.to).startOf("day");
        const start = moment(stringStartTime).startOf("day");
        const end = moment(stringEndTime).startOf("day");
        const overlap =
          (start.isSameOrAfter(from) && start.isSameOrBefore(to)) || // Start is within an existing period
          (end.isSameOrAfter(from) && end.isSameOrBefore(to)) || // End is within an existing period
          (start.isBefore(from) && end.isAfter(to)); // New period encompasses an existing period

        return overlap;
      });

      if (deficiencyExists)
        return Toast.show({
          type: "error",
          text1: i18n.t("texts.youCantSubmitAnAttendanceWhenThereIsDeficiency"),
        });

      const exists = await checkIfAttendanceExists(
        email,
        moment(currentDate).format("YYYY-MM-DD")
      );

      if (edit) {
        const { data } = await editAttendance(
          edit,
          stringStartTime,
          stringEndTime,
          stringStartTime !== editStartTime,
          stringEndTime !== editEndTime
        );
        setOriginalAttendances((prev) =>
          prev.map((item) => (item._id === edit ? data : item))
        );
        Toast.show({
          type: "success",
          text1: "התנועה עודכנה בהצלחה וממתינה לאישור סופי",
        });
      } else {
        const newAttendance = await submitAttendance(
          stringStartTime,
          stringEndTime,
          "",
          "",
          email,
          true,
          true,
          exists ? 2 : 1
        );
        setOriginalAttendances((prev) => [newAttendance, ...prev]);
        Toast.show({
          type: "success",
          text1: "התנועה נקלטה במערכת וממתינה לאישור סופי",
        });
      }
      setShowModal(false);
    } catch (error) {
      const message =
        error?.response?.data?.message || "משהו השתבש, יש לפנות למחלקת השכר.";
      Toast.show({
        type: "error",
        text1: message,
      });
    }
  };

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
        setShowStart(false);
        setShowEnd(false);
        setShowDate(false);
      }}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.white,
          width: THEME.screenWidth,
          paddingHorizontal: 20,
          paddingTop: 30,
          paddingBottom: 50,
        }}
      >
        <View
          style={{
            paddingVertical: 20,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {i18n.t("titles.drawerNavbar.attendance")}
          </Text>
          <TouchableOpacity
            style={{
              height: 50,
              width: 50,
              padding: 15,
              position: "absolute",
              left: 0,
              // right: I18nManager.isRTL && 0,
            }}
            onPress={() => setShowModal(false)}
          >
            <Image
              style={{
                height: "100%",
                width: "100%",
                resizeMode: "contain",
              }}
              source={ICONS.back}
            />
          </TouchableOpacity>
        </View>
        <View
          style={{
            padding: 10,
          }}
        >
          <TouchableOpacity
            disabled={edit ? true : false}
            onPress={() => setShowDate(true)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              paddingVertical: 20,
              paddingHorizontal: 10,
              borderWidth: 1,
              borderColor: "#00000070",
              borderRadius: 5,
              opacity: edit ? 0.5 : 1,
            }}
          >
            <Text
              style={{
                fontSize: 20,
              }}
            >
              {currentDate
                ? currentDate.format("DD.MM.YYYY")
                : i18n.t("texts.chooseTheDesiredDate")}
            </Text>
            <Image
              style={{
                height: 40,
                width: 40,
                resizeMode: "contain",
              }}
              source={ICONS.calendar}
            />
          </TouchableOpacity>
        </View>

        {currentDate && (
          <View
            style={{
              flexDirection: "row",
              padding: 10,
              gap: 20,
              marginTop: 30,
            }}
          >
            <View
              style={{
                flex: 1,
                borderRightWidth: 1,
                paddingRight: 20,
                borderColor: COLORS.lightgray,
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  textAlign: "left",
                }}
              >
                {i18n.t("texts.checkin")}
              </Text>
              <TouchableOpacity
                onPress={() => setShowStart(true)}
                style={{
                  flexDirection: "row",
                  gap: 10,
                  borderWidth: 1,
                  borderColor: COLORS.lightgray,
                  paddingVertical: 10,
                  paddingHorizontal: 20,
                  marginTop: 10,
                  borderRadius: 5,
                }}
              >
                <Image
                  style={{
                    height: 20,
                    width: 20,
                    resizeMode: "contain",
                    tintColor: COLORS.dark,
                  }}
                  source={ICONS.checkin}
                />
                <Text
                  style={{
                    textAlign: "left",
                  }}
                >
                  {startTime
                    ? startTime.format("HH:mm")
                    : i18n.t("texts.pickATime")}
                </Text>
              </TouchableOpacity>
            </View>
            <View
              style={{
                flex: 1,
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  textAlign: "left",
                }}
              >
                {i18n.t("texts.checkout")}
              </Text>
              <TouchableOpacity
                onPress={() => setShowEnd(true)}
                style={{
                  flexDirection: "row",
                  gap: 10,
                  borderWidth: 1,
                  borderColor: COLORS.lightgray,
                  paddingVertical: 10,
                  paddingHorizontal: 20,
                  marginTop: 10,
                  borderRadius: 5,
                }}
              >
                <Image
                  style={{
                    height: 20,
                    width: 20,
                    resizeMode: "contain",
                    tintColor: COLORS.dark,
                  }}
                  source={ICONS.checkin}
                />
                <Text
                  style={{
                    textAlign: "left",
                  }}
                >
                  {endTime
                    ? endTime.format("HH:mm")
                    : i18n.t("texts.pickATime")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {showDate && (
          <View
            style={{
              position: "absolute",
              backgroundColor:
                Platform.OS === "ios" ? "#00000070" : "transparent",
              zIndex: 9999,
              top: 0,
              width: THEME.screenWidth,
              left: 0,
              height: THEME.screenHeight,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 120,
            }}
          >
            {Platform.OS === "ios" ? (
              <View
                style={{
                  backgroundColor: COLORS.white,
                  padding: 20,
                  borderRadius: 10,
                  width: THEME.screenWidth - 40,
                }}
              >
                <DateTimePicker
                  value={tempDate?.toDate() || new Date()}
                  mode={"date"}
                  display={"spinner"}
                  onChange={onChangeDate}
                />
                <TouchableOpacity
                  onPress={handleDateSubmition}
                  style={{
                    padding: 10,
                    backgroundColor: COLORS.primary,
                    width: "100%",
                  }}
                >
                  <Text
                    style={{
                      textAlign: "center",
                      fontSize: 20,
                    }}
                  >
                    {i18n.t("buttons.submit")}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <DateTimePicker
                value={currentDate?.toDate() || new Date()}
                mode={"date"}
                display={"default"}
                onChange={onChangeDateA}
              />
            )}
          </View>
        )}

        {showStart && (
          <View
            style={{
              position: "absolute",
              backgroundColor:
                Platform.OS === "ios" ? "#00000070" : "transparent",
              zIndex: 9999,
              top: 0,
              width: THEME.screenWidth,
              left: 0,
              height: THEME.screenHeight,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 120,
            }}
          >
            {Platform.OS === "ios" ? (
              <View
                style={{
                  backgroundColor: COLORS.white,
                  padding: 20,
                  borderRadius: 10,
                  width: THEME.screenWidth - 40,
                }}
              >
                <DateTimePicker
                  value={startTime?.toDate() || new Date()}
                  mode={"time"}
                  display={"spinner"}
                  onChange={onChangeStartTime}
                />
                <TouchableOpacity
                  onPress={handleStartTimeSubmition}
                  style={{
                    padding: 10,
                    backgroundColor: COLORS.primary,
                    width: "100%",
                  }}
                >
                  <Text
                    style={{
                      textAlign: "center",
                      fontSize: 20,
                    }}
                  >
                    {i18n.t("buttons.submit")}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <DateTimePicker
                value={startTime?.toDate() || new Date()}
                mode={"time"}
                display={"default"}
                onChange={onChangeStartTimeA}
              />
            )}
          </View>
        )}

        {showEnd && (
          <View
            style={{
              position: "absolute",
              backgroundColor:
                Platform.OS === "ios" ? "#00000070" : "transparent",
              zIndex: 9999,
              top: 0,
              width: THEME.screenWidth,
              left: 0,
              height: THEME.screenHeight,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 120,
            }}
          >
            {Platform.OS === "ios" ? (
              <View
                style={{
                  backgroundColor: COLORS.white,
                  padding: 20,
                  borderRadius: 10,
                  width: THEME.screenWidth - 40,
                }}
              >
                <DateTimePicker
                  value={endTime?.toDate() || new Date()}
                  mode={"time"}
                  display={"spinner"}
                  onChange={onChangeEndTime}
                />
                <TouchableOpacity
                  onPress={handleEndTimeSubmition}
                  style={{
                    padding: 10,
                    backgroundColor: COLORS.primary,
                    width: "100%",
                  }}
                >
                  <Text
                    style={{
                      textAlign: "center",
                      fontSize: 20,
                    }}
                  >
                    {i18n.t("buttons.submit")}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <DateTimePicker
                value={endTime?.toDate() || new Date()}
                mode={"time"}
                display={"default"}
                onChange={onChangeEndTimeA}
              />
            )}
          </View>
        )}
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
          }}
        >
          <TouchableOpacity
            disabled={!currentDate || showStart || showEnd}
            style={{
              padding: 10,
              backgroundColor: COLORS.primary,
              borderRadius: 5,
              marginTop: 20,
              opacity: !currentDate || showStart || showEnd ? 0.5 : 1,
            }}
            onPress={handleSubmit}
          >
            <Text
              style={{
                textAlign: "center",
                fontSize: 20,
                color: COLORS.dark,
                fontWeight: "bold",
              }}
            >
              {i18n.t("buttons.submit")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default ManualAttendanceForm;
