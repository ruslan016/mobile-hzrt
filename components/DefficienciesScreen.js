import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  I18nManager,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import moment from "moment";
import Toast from "react-native-toast-message";
import * as DocumentPicker from "expo-document-picker";
import { useModal } from "../context/ModalContext";
import { useAttendace } from "../context/AttendanceContext";
import { COLORS, ICONS, THEME } from "../contants";
import i18n from "../lan";
import Confirmation from "./Confirmation";

const data = {
  vacation: "vacations",
  haldVacationDay: "vacations",
  reserves: "soldier",
  sickDay: "thermometer",
  kidSickDay: "thermometer",
  pregnancy: "thermometer",
};

const DefficienciesScreen = ({
  deficiency,
  email,
  deficiencies,
  attendances,
}) => {
  const keys = Object.keys(data);
  const firstHalfKeys = keys.slice(0, 3);
  const secondHalfKeys = keys.slice(3, 6);

  const { setShowModal, setShowSubModal, setSubModalContent } = useModal();
  const { createDeficiency } = useAttendace();

  const [selectedDocuments, setSelectedDocuments] = useState(
    deficiency?.files || []
  );
  const [reason, setReason] = useState(deficiency?.type || "vacation");
  const [startShow, setStartShow] = useState(false);
  const [startText, setStartText] = useState(
    deficiency?.from
      ? moment(deficiency.from).format("DD/MM/YYYY")
      : moment().endOf("day").format("DD/MM/YYYY")
  );
  const [startDate, setStartDate] = useState(
    moment(deficiency?.from).endOf("day").toDate() ||
      moment(new Date()).endOf("day").toDate()
  );
  const [endShow, setEndShow] = useState(false);
  const [endText, setEndText] = useState(
    deficiency?.to
      ? moment(deficiency.to).format("DD/MM/YYYY")
      : moment().endOf("day").format("DD/MM/YYYY")
  );
  const [endDate, setEndDate] = useState(
    moment(deficiency?.to).endOf("day").toDate() ||
      moment(new Date()).endOf("day").toDate()
  );

  const [note, setNote] = useState(deficiency?.notes || "");

  const [loading, setLoading] = useState(false);

  const confirmDeficiency = () => {
    return new Promise((res, rej) => {
      setShowSubModal(true);
      setSubModalContent(
        <Confirmation
          title={i18n.t(
            "texts.itsAdviceabledToUploadIllnessApprovalAreYouSure"
          )}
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

  const pickDocument = async () => {
    try {
      let result = await DocumentPicker.getDocumentAsync({});
      if (!result.canceled) {
        setSelectedDocuments((prev) => [...prev, result]);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const onStartChange = (event, selectedDate) => {
    const currentDate = selectedDate || startDate;
    setStartShow(false);
    setStartDate(currentDate);
    setStartText(moment(currentDate).endOf("day").format("DD/MM/YYYY"));
  };

  const onEndChange = (event, selectedDate) => {
    const currentDate = selectedDate || endDate;
    setEndShow(false);
    setEndDate(currentDate);
    setEndText(moment(currentDate).endOf("day").format("DD/MM/YYYY"));
  };

  const confirmAttendance = () => {
    return new Promise((res, rej) => {
      setShowSubModal(true);
      setSubModalContent(
        <Confirmation
          title={i18n.t("texts.deficiencyOverlappingErrorConfirmation")}
          onApproval={null}
          onCancel={() => {
            rej();
            setShowSubModal(false);
          }}
        />
      );
    });
  };

  const handleSave = async () => {
    try {
      if (!reason || !startDate || !endDate) {
        return Toast.show({
          type: "error",
          text1: "אנא מלא את כל השדות",
        });
      }
      setLoading(true);
      for (const df of deficiencies) {
        const from = new Date(df.from).setHours(0, 0, 0, 0);
        const to = new Date(df.to).setHours(0, 0, 0, 0);
        const start = new Date(startDate).setHours(0, 0, 0, 0);
        const end = new Date(endDate).setHours(0, 0, 0, 0);

        const deficencyId = deficiency?._id || null;
        if (deficencyId) {
          if (start <= from && end >= to && df?._id !== deficiency?._id) {
            try {
              await confirmAttendance();
              return;
            } catch (error) {
              return null;
            }
          }
        } else {
          if (start <= to && end >= from) {
            try {
              await confirmAttendance();
              return;
            } catch (error) {
              return null;
            }
          }
        }
      }

      let waitingForApproval = false;

      if (reason === "sickDay" || reason === "kidSickDay") {
        if (selectedDocuments.length === 0) {
          try {
            await confirmDeficiency();
            waitingForApproval = true;
          } catch (error) {
            return;
          }
        }
      }

      const attendanceExists = attendances.some((attendance) => {
        const from = moment(attendance.start).startOf("day");
        const to = attendance.end
          ? moment(attendance.end).startOf("day")
          : moment().startOf("day"); // Use current time if 'end' is not defined
        const start = moment(startDate).startOf("day");
        const end = moment(endDate).startOf("day");
        const overlap =
          (start.isSameOrAfter(from) && start.isSameOrBefore(to)) || // Start is within an existing attendance period
          (end.isSameOrAfter(from) && end.isSameOrBefore(to)) || // End is within an existing attendance period
          (start.isBefore(from) && end.isAfter(to)); // New period encompasses an existing attendance period

        return overlap;
      });

      if (attendanceExists)
        return Toast.show({
          type: "error",
          text1: i18n.t("texts.youCantSubmitAnDeficiencyWhenThereIsAttendance"),
        });

      await createDeficiency(
        moment(startDate).format("YYYY-MM-DD HH:mm"),
        moment(endDate).format("YYYY-MM-DD HH:mm"),
        note,
        reason,
        email,
        selectedDocuments,
        deficiency?._id
      );

      setShowModal(false);
      Toast.show({
        type: "success",
        text1: waitingForApproval
          ? "היעדרות טרם אושרה יש לצרף אישור מחלה"
          : deficiency?._id
          ? "ההיעדרות עודכנה בהצלחה 🎉"
          : "ההיעדרות נשמרת בהצלחה 🎉",
      });
    } catch (error) {
      console.log(error);
      const data = error?.response?.data;
      if (data?.message) {
        Toast.show({
          type: "error",
          text1: data.message,
        });
      } else {
        Toast.show({
          type: "error",
          text1: "משהו השתבש, יש לפנות למחלקת השכר.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={{
        flex: 1,
      }}
      className="h-screen bg-white"
    >
      <TouchableWithoutFeedback
        onPress={() => {
          Keyboard.dismiss();
          setEndShow(false);
          setStartShow(false);
        }}
      >
        <KeyboardAvoidingView
          keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
          behavior={"position"}
          enabled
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
                {i18n.t("texts.deficiencies")}
              </Text>
              <TouchableOpacity
                style={{
                  height: 50,
                  width: 50,
                  padding: 15,
                  position: "absolute",
                  left: 0,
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
            <View style={styles.rowData}>
              <Text style={styles.rowDataText}>
                {i18n.t("texts.tripDetails.startDate")}
              </Text>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => setStartShow(true)}
              >
                <Text>{startText}</Text>
                <Image style={styles.icon} source={ICONS.calendar} />
              </TouchableOpacity>
            </View>
            {startShow && (
              <DateTimePicker
                testID="dateTimePicker"
                value={startDate}
                mode={"date"}
                display={Platform.OS === "ios" ? "inline" : "default"}
                onChange={onStartChange}
                style={{
                  flex: 1,
                  backgroundColor: "white",
                  position: "absolute",
                  backgroundColor: "white",
                  zIndex: 9999,
                  left: 5,
                  top: 100,
                }}
              />
            )}
            <View style={styles.rowData}>
              <Text style={styles.rowDataText}>
                {i18n.t("texts.tripDetails.endDate")}
              </Text>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => setEndShow(true)}
              >
                <Text>{endText}</Text>
                <Image style={styles.icon} source={ICONS.calendar} />
              </TouchableOpacity>
            </View>
            {endShow && (
              <DateTimePicker
                testID="dateTimePicker"
                value={endDate}
                mode={"date"}
                display={Platform.OS === "ios" ? "inline" : "default"}
                onChange={onEndChange}
                style={{
                  flex: 1,
                  backgroundColor: "white",
                  position: "absolute",
                  backgroundColor: "white",
                  zIndex: 9999,
                  left: 5,
                  top: 100,
                }}
              />
            )}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
                marginTop: 20,
              }}
            >
              {firstHalfKeys.map((key) => (
                <TouchableOpacity
                  key={key}
                  style={{
                    flex: 1,
                    padding: 10,
                    borderRadius: 10,
                    shadowColor: "#000",
                    shadowOffset: {
                      width: 0,
                      height: 4,
                    },
                    shadowOpacity: 0.32,
                    shadowRadius: 5.46,

                    elevation: 9,
                    backgroundColor: reason === key ? COLORS.primary : "white",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 10,
                    flexGrow: 1,
                    minHeight: 115,
                  }}
                  onPress={() => setReason(key)}
                >
                  <Image
                    style={{
                      height: 40,
                      width: 40,
                      resizeMode: "contain",
                    }}
                    source={ICONS[data[key]]}
                  />
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "bold",
                      textAlign: "center",
                    }}
                    numberOfLines={3}
                  >
                    {i18n.t("texts." + key)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
                marginTop: 20,
              }}
            >
              {secondHalfKeys.map((key) => (
                <TouchableOpacity
                  key={key}
                  style={{
                    flex: 1,
                    padding: 10,
                    borderRadius: 10,
                    shadowColor: "#000",
                    shadowOffset: {
                      width: 0,
                      height: 4,
                    },
                    shadowOpacity: 0.32,
                    shadowRadius: 5.46,

                    elevation: 9,
                    backgroundColor: reason === key ? COLORS.primary : "white",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 10,
                    flexGrow: 1,
                    minHeight: 115,
                  }}
                  onPress={() => setReason(key)}
                >
                  <Image
                    style={{
                      height: 40,
                      width: 40,
                      resizeMode: "contain",
                    }}
                    source={ICONS[data[key]]}
                  />
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "bold",
                      textAlign: "center",
                    }}
                  >
                    {i18n.t("texts." + key)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={{
                justifyContent: "flex-start",
                borderColor: COLORS.lightgray,
                borderWidth: 1,
                padding: 10,
                textAlignVertical: "top",
                borderRadius: 5,
                marginTop: 30,
                backgroundColor: "white",
                height: 100, // Explicitly set a height
                textAlign: I18nManager.isRTL ? "right" : "left",
              }}
              underlineColorAndroid="transparent"
              placeholder={i18n.t(`texts.note`)}
              placeholderTextColor="grey"
              numberOfLines={4}
              multiline={true}
              value={note}
              onChangeText={(text) => setNote(text)}
            />
            {(reason === "sickDay" || reason === "kidSickDay") && (
              <View>
                <TouchableOpacity
                  onPress={pickDocument}
                  className="flex-row items-center justify-center mt-2 gap-2 py-4"
                >
                  <Image
                    className="h-7 w-7 object-contain"
                    source={ICONS.file}
                  />
                  <Text
                    numberOfLines={1}
                    className="text-xs font-semibold max-w-[200px]"
                  >
                    {i18n.t("texts.IllnessApproval")}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            {(reason === "sickDay" || reason === "kidSickDay") &&
              selectedDocuments.map((document, index) => {
                //check if document is string or object
                const documentName =
                  typeof document === "string"
                    ? document.split("/")[document.split("/").length - 1]
                    : document.assets[0].name;
                return (
                  <View
                    key={index}
                    className="flex flex-row items-center justify-between w-full max-w-[200px] m-auto"
                  >
                    <Text
                      numberOfLines={1}
                      className="text-xs font-semibold mb-2 max-w-[150px]"
                    >
                      {documentName}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        setSelectedDocuments((prev) =>
                          prev.filter((_, i) => i !== index)
                        )
                      }
                      className="h-5 w-5 bg-red-500 rounded-full flex items-center justify-center ml-2"
                    >
                      <Image
                        className="h-2 w-2"
                        style={{
                          tintColor: "white",
                        }}
                        source={ICONS.close}
                      />
                    </TouchableOpacity>
                  </View>
                );
              })}
            <View>
              <TouchableOpacity
                style={{
                  opacity: reason ? 1 : 0.5,
                  backgroundColor: COLORS.primary,
                  padding: 20,
                  borderRadius: 5,
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: 20,
                }}
                disabled={!reason || loading}
                onPress={handleSave}
              >
                <Text
                  style={{
                    fontWeight: "bold",
                  }}
                >
                  {i18n.t("texts.saveDeficiencies")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </ScrollView>
  );
};

const styles = {
  rowData: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  rowDataText: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
  iconButton: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1.5,
  },
  icon: {
    height: 30,
    width: 30,
    resizeMode: "contain",
    marginLeft: 10,
  },
  reasonContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 20,
  },
  reasonButton: (isSelected) => ({
    flex: 1,
    backgroundColor: isSelected ? COLORS.primary : COLORS.white,
    alignItems: "center",
    padding: 10,
    margin: 5,
    borderRadius: 5,
  }),
  reasonIcon: {
    height: 40,
    width: 40,
    resizeMode: "contain",
  },
  reasonText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  noteInput: {
    marginTop: 20,
    padding: 10,
    borderColor: COLORS.lightgray,
    borderWidth: 1,
    borderRadius: 5,
    height: 100,
  },
  fileContainer: {
    marginTop: 20,
  },
  fileButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  fileIcon: {
    height: 20,
    width: 20,
    marginRight: 5,
  },
  fileText: {
    fontSize: 14,
  },
  fileItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  fileName: {
    fontSize: 12,
  },
  fileRemoveButton: {
    backgroundColor: "red",
    padding: 5,
    borderRadius: 20,
  },
  fileRemoveIcon: {
    height: 10,
    width: 10,
    tintColor: COLORS.white,
  },
  saveButton: {
    marginTop: 20,
    padding: 15,
    backgroundColor: COLORS.primary,
    borderRadius: 5,
    alignItems: "center",
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
  },
};

export default DefficienciesScreen;
