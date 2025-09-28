import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useAttendace } from "../context/AttendanceContext";
import { useModal } from "../context/ModalContext";
import Toast from "react-native-toast-message";
import { COLORS, ICONS, THEME } from "../contants";
import i18n from "../lan";
import moment from "moment";
import Confirmation from "./Confirmation";

const data = {
  vacation: "vacations",
  haldVacationDay: "vacations",
  reserves: "soldier",
  sickDay: "thermometer",
  kidSickDay: "thermometer",
  pregnancy: "thermometer",
};

const DeficienciesList = ({ deficiencies, handleOpenDeficiencies }) => {
  const [loading, setLoading] = useState(false);
  const { deleteDeficiency } = useAttendace();
  const { setShowSubModal, setSubModalContent } = useModal();

  const deleteConfirmation = (id) => {
    setShowSubModal(true);
    setSubModalContent(
      <Confirmation
        title={i18n.t("texts.areYouSureYouWantToDeleteEvent")}
        onApproval={async () => {
          try {
            setLoading(true);
            await deleteDeficiency(id);
            setShowSubModal(false);
            Toast.show({
              type: "success",
              text1: "הפקודה נמחקה בהצלחה",
            });
          } catch (error) {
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
        }}
        onCancel={() => {
          setShowSubModal(false);
        }}
      />
    );
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      horizontal={true}
      contentContainerStyle={{
        minWidth:
          deficiencies.length * (100 + 20) > THEME.screenWidth
            ? deficiencies.length * (100 + 20)
            : THEME.screenWidth,
      }}
      style={{
        marginTop: 10,
      }}
    >
      {deficiencies.map((deficiency, index) => {
        return (
          <View
            key={index}
            style={{
              padding: 10,
              borderRadius: 10,
              backgroundColor: COLORS.lightgray,
              justifyContent: "space-between",
              alignItems: "center",
              paddingVertical: 10,
              marginRight: index === deficiencies.length - 1 ? 0 : 20,
              width: 100,
            }}
          >
            <TouchableOpacity
              style={{
                position: "absolute",
                top: 5,
                right: 5,
                zIndex: 9999,
                backgroundColor: "indianred",
                padding: 5,
                borderRadius: 20,
              }}
              onPress={() => deleteConfirmation(deficiency._id)}
              disabled={loading}
            >
              <Image
                style={{
                  height: 10,
                  width: 10,
                  resizeMode: "contain",
                  tintColor: COLORS.white,
                }}
                source={ICONS.close}
              />
            </TouchableOpacity>
            {deficiency.approved === -1 && (
              <View
                style={{
                  position: "absolute",
                  top: 5,
                  left: 5,
                  zIndex: 9999,
                  backgroundColor: "indianred",
                  padding: 0,
                  borderRadius: 20,
                }}
              >
                <Image
                  style={{
                    height: 23,
                    width: 23,
                    resizeMode: "contain",
                    tintColor: COLORS.white,
                  }}
                  source={ICONS.round}
                />
              </View>
            )}
            {deficiency.approved === 0 && (
              <TouchableOpacity
                onPress={() => {
                  Alert.alert(
                    i18n.t("texts.declineReason"),
                    deficiency.approvalNotes
                  );
                }}
                style={{
                  position: "absolute",
                  top: 5,
                  left: 5,
                  zIndex: 9999,
                  backgroundColor: "indianred",
                  padding: 0,
                  borderRadius: 20,
                }}
              >
                <Image
                  style={{
                    height: 23,
                    width: 23,
                    resizeMode: "contain",
                    tintColor: COLORS.white,
                  }}
                  source={ICONS.round}
                />
              </TouchableOpacity>
            )}
            <View
              style={{
                alignItems: "center",
              }}
            >
              <Image
                style={{
                  height: 30,
                  width: 30,
                  resizeMode: "contain",
                }}
                source={ICONS[data[deficiency.type]]}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "bold",
                  marginTop: 5,
                  textAlign: "center",
                }}
                numberOfLines={3}
              >
                {i18n.t("texts." + deficiency.type)}
              </Text>
            </View>
            {deficiency.approvedBy &&
            (deficiency.type === "sickDay" ||
              deficiency.type === "kidSickDay") ? (
              <Text className="text-[10px] py-2 text-right">
                {deficiency.approved === 1
                  ? `${i18n.t("texts.attendanceStatus")[2]}  ✅`
                  : deficiency.approved === 0
                  ? `${i18n.t("texts.attendanceStatus")[1]}  ❌`
                  : `${i18n.t("texts.attendanceStatus")[0]}  ⏳`}
              </Text>
            ) : (
              <TouchableOpacity
                disabled={loading}
                onPress={() => handleOpenDeficiencies(deficiency)}
                className="items-center gap-1"
              >
                <Text className="text-[10px] text-red-500 text-center font-bold mb-1">
                  {deficiency.approved === -1
                    ? i18n.t("texts.missingFile")
                    : ""}
                </Text>
                <Image
                  className="h-4 w-4 mb-1"
                  source={deficiency.approved === -1 ? ICONS.file : ICONS.edit}
                />
              </TouchableOpacity>
            )}
            <Text
              style={{
                fontSize: 10,
                fontWeight: "bold",
                textAlign: "center",
              }}
            >
              {moment(deficiency.from).format("DD.MM") ===
              moment(deficiency.to).format("DD.MM")
                ? moment(deficiency.from).format("DD.MM")
                : `${moment(deficiency.from).format("DD.MM")} - ${moment(
                    deficiency.to
                  ).format("DD.MM")}`}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
};

export default DeficienciesList;
