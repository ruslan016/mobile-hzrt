import React, { useState } from "react";
import { View, Text, TouchableOpacity, TextInput, Image } from "react-native";
import moment from "moment";
import { useAttendace } from "../context/AttendanceContext";
import Toast from "react-native-toast-message";
import { COLORS, ICONS } from "../contants";
import i18n from "../lan";

const TimeRow = ({
  time,
  handleOpenAttendace,
  showedNotes,
  setShowedNotes,
  index,
  showStatus,
  setShowStatus,
}) => {
  const [notes, setNotes] = useState(time.notes);
  const [loading, setLoading] = useState(false);
  const { AddAttendanceNotes } = useAttendace();

  const handleAddNotes = async () => {
    try {
      setLoading(true);
      await AddAttendanceNotes(time.attendanceID, notes);
      Toast.show({
        type: "success",
        text1: "הערות נשמרו בהצלחה 🎉",
      });
      setShowedNotes(-1);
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
  };

  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          width: "100%",
          justifyContent: "space-between",
          alignItems: "center",
          paddingVertical: 5,
        }}
      >
        <Text
          style={{
            flex: 1,
            textAlign: "left",
            fontSize: 12,
            fontWeight: "bold",
          }}
        >
          {moment(time.start, "YYYY-MM-DD HH:mm").format("HH:mm")}
          {time.editedStart ? "*" : ""} -{" "}
          {time.end
            ? moment(time.end, "YYYY-MM-DD HH:mm").format("HH:mm")
            : "--"}
          {time.end && time.editedEnd ? "*" : ""}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Text
            style={{
              textAlign: "right",
              fontSize: 12,
              fontWeight: "bold",
            }}
          >
            {time.end
              ? moment(time.end, "YYYY-MM-DD HH:mm")
                  .diff(moment(time.start, "YYYY-MM-DD HH:mm"), "hours", true)
                  .toFixed(2)
              : "--/--"}
          </Text>
          <TouchableOpacity
            disabled={
              !time.manual ? false : time.approved === -1 ? false : true
            }
            onPress={() =>
              setShowedNotes((prev) => (prev === index ? -1 : index))
            }
          >
            <Image
              style={{
                height: 20,
                width: 20,
                resizeMode: "contain",
                opacity: !time.manual ? 1 : time.approved === -1 ? 1 : 0,
              }}
              source={ICONS.message}
            />
          </TouchableOpacity>
          <TouchableOpacity
            disabled={
              !time.manual
                ? false
                : time.end
                ? time.approved === -1
                  ? false
                  : true
                : true
            }
            onPress={() => {
              handleOpenAttendace(time.attendanceID, time.start, time.end);
            }}
          >
            <Image
              style={{
                height: 20,
                width: 20,
                resizeMode: "contain",
                opacity: !time.manual
                  ? 1
                  : time.end
                  ? time.approved === -1
                    ? 1
                    : 0
                  : 0,
              }}
              source={ICONS.edit}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              setShowStatus((prev) => (prev === index ? -1 : index))
            }
          >
            <Text className="text-xs w-28 text-right">
              {!time.manual
                ? ""
                : time.end
                ? time.approved === 1
                  ? `${i18n.t("texts.attendanceStatus")[2]} ✅`
                  : time.approved === 0
                  ? `${i18n.t("texts.attendanceStatus")[1]} ❌`
                  : `${i18n.t("texts.attendanceStatus")[0]} ⏳`
                : ""}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      {!time.manual
        ? null
        : showStatus === index && (
            <View className="justify-center items-center mt-2">
              <Text className="text-xs font-semibold text-left">
                {i18n.t("texts.attendanceStatus")[time.approved + 1]}
              </Text>
              {time.approved === 1 && (
                <View className="w-full">
                  <Text className="text-xs text-left mt-5">{`${i18n.t(
                    "texts.approvedBy"
                  )}: ${time.approvedBy}`}</Text>
                </View>
              )}
              {time.approved === 0 && (
                <View className="w-full">
                  <Text className="text-xs text-left mt-5">{`${i18n.t(
                    "texts.declinedBy"
                  )}: ${time.approvedBy}`}</Text>
                  <Text className="text-xs text-left">
                    {i18n.t("texts.notes")}
                  </Text>
                  <Text className="text-xs text-left">
                    {time.approvalNotes}
                  </Text>
                </View>
              )}
              <View
                style={{
                  height: 1,
                  width: "100%",
                  backgroundColor: COLORS.lightgray,
                  marginBottom: 10,
                  marginTop: 20,
                  marginHorizontal: "auto",
                }}
              />
            </View>
          )}
      {showedNotes === index && (
        <View
          style={{
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <TextInput
            style={{
              justifyContent: "flex-start",
              borderColor: "gray",
              borderWidth: 1,
              padding: 10,
              borderRadius: 5,
              backgroundColor: "white",
              width: "100%",
              textAlign: I18nManager.isRTL ? "right" : "left",
            }}
            underlineColorAndroid="transparent"
            placeholder={i18n.t(`texts.notes`)}
            placeholderTextColor="grey"
            value={notes}
            onChangeText={(text) => setNotes(text)}
          />
          <TouchableOpacity
            onPress={handleAddNotes}
            disabled={loading}
            style={{
              backgroundColor: COLORS.primary,
              padding: 10,
              borderRadius: 5,
              justifyContent: "center",
              alignItems: "center",
              marginTop: 10,
              width: "100%",
            }}
          >
            <Text>{i18n.t("texts.save")}</Text>
          </TouchableOpacity>
          <View
            style={{
              height: 1,
              width: "100%",
              backgroundColor: COLORS.lightgray,
              marginBottom: 10,
              marginTop: 20,
              marginHorizontal: "auto",
            }}
          />
        </View>
      )}
    </View>
  );
};

export default TimeRow;
