import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import React, { useEffect, useState } from "react";
import { COLORS, ICONS, THEME } from "../contants";
import { TextInput } from "react-native-gesture-handler";
import i18n from "../lan";
import { useAttendace } from "../context/AttendanceContext";
import moment from "moment";
import Toast from "react-native-toast-message";
import { useModal } from "../context/ModalContext";

const Confirmation = ({ title, onApproval, onCancel }) => {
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
      <Text style={{ fontWeight: "500", fontSize: 16, textAlign: "left" }}>
        {title}
      </Text>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          gap: 10,
        }}
      >
        <TouchableOpacity
          style={{
            flex: 1,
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
        <TouchableOpacity
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: COLORS.primary,
            borderRadius: 5,
            padding: 10,
            marginTop: 10,
          }}
          onPress={onCancel}
        >
          <Text>{i18n.t("buttons.cancel")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const AttendanceApprovalRow = ({
  handleApproveAttendace,
  attendance,
  displayName,
}) => {
  const [show, setShow] = useState(-1);
  const [approvalNotes, setApprovalNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const { setShowSubModal, setSubModalContent } = useModal();

  const confirmMovement = (title) => {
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

  const handleSuccess = async () => {
    try {
      setLoading(true);
      try {
        await confirmMovement(
          i18n.t("texts.youSureYouWantToApproveThisMovement")
        );
      } catch (error) {
        return;
      }
      await handleApproveAttendace(attendance._id, 1, "", attendance.eventType);
      Toast.show({
        type: "success",
        text1: i18n.t("texts.success"),
        text2: i18n.t("texts.attendanceApproved"),
      });
      setShow(-1);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: i18n.t("texts.error"),
        text2: i18n.t("texts.errorOccurred"),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      setLoading(true);
      try {
        await confirmMovement(
          i18n.t("texts.youSureYouWantToRejectThisMovement")
        );
      } catch (error) {
        return;
      }
      await handleApproveAttendace(
        attendance._id,
        0,
        approvalNotes,
        attendance.eventType
      );
      Toast.show({
        type: "success",
        text1: i18n.t("texts.attendanceRejected"),
      });
      setShow(-1);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: i18n.t("texts.errorOccurred"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="border-b border-b-gray-300 pt-4">
      <Text className="text-xs font-bold text-center">{displayName}</Text>
      <Text className="text-xs font-bold text-gray-700 text-center">
        {attendance.eventType === 4
          ? i18n.t("texts." + attendance.type)
          : `${moment(attendance.start, "YYYY-MM-DD HH:mm").format("HH:mm")}${
              attendance.editedStart ? "*" : ""
            } - ${moment(attendance.end, "YYYY-MM-DD HH:mm").format("HH:mm")}${
              attendance.editedEnd ? "*" : ""
            }`}
      </Text>
      <View className="flex flex-row py-4 justify-between px-2 items-center">
        <View className="flex flex-row justify-center items-center gap-2">
          <Text className="text-xs font-bold text-gray-700">
            {moment(attendance.start, "YYYY-MM-DD HH:mm").format("DD/MM/YY")}
          </Text>
          <Text className="text-xs font-bold text-gray-700">|</Text>
          <Text className="text-xs font-bold text-gray-700">
            {i18n.t("texts.attendanceType")[attendance.eventType * 1]}
          </Text>
        </View>
        <View className="flex flex-row justify-center items-center gap-2">
          <TouchableOpacity disabled={loading} onPress={handleSuccess}>
            <Image className="h-5 w-5 object-contain" source={ICONS.like} />
          </TouchableOpacity>
          <TouchableOpacity
            disabled={loading}
            onPress={() => setShow((prev) => (prev === 0 ? -1 : 0))}
          >
            <Image className="h-5 w-5 object-contain" source={ICONS.dislike} />
          </TouchableOpacity>
          {attendance.notes && (
            <TouchableOpacity
              disabled={loading}
              onPress={() => setShow((prev) => (prev === 1 ? -1 : 1))}
            >
              <Image className="h-5 w-5 object-contain" source={ICONS.round} />
            </TouchableOpacity>
          )}
        </View>
      </View>
      {show === 0 ? (
        <TextInput
          multiline
          className="border border-gray-300 rounded-lg p-2 mx-2 mb-4"
          value={approvalNotes}
          onChangeText={setApprovalNotes}
        />
      ) : show === 1 ? (
        <Text className="mb-4 mx-2 px-2 py-2 border border-gray-300 rounded">
          {attendance.notes}
        </Text>
      ) : null}
      {show === 0 ? (
        <View className="flex flex-row items-center justify-end px-2 gap-2 mb-4">
          <TouchableOpacity
            disabled={loading}
            className="bg-main-1 p-2 rounded-lg"
            onPress={() => setShow(-1)}
          >
            <Text className="text-dark text-xs font-bold text-center">
              {i18n.t("buttons.cancel")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={loading}
            onPress={handleReject}
            className="bg-main-1 p-2 rounded-lg"
          >
            <Text className="text-dark text-xs font-bold text-center">
              {i18n.t("buttons.submit")}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
};

const AttendanceApprovalScreen = ({ route }) => {
  const { changeApprovalStatus } = useAttendace();
  const params = route.params;
  const emails = params.emails;
  const [unApprovedAttendances, setUnApprovedAttendances] = useState(
    params.unapprovedAttendances
  );

  const handleApproveAttendace = async (
    id,
    status,
    approvalNotes,
    eventType
  ) => {
    await changeApprovalStatus(id, status, approvalNotes, eventType);
    setUnApprovedAttendances((prev) =>
      prev.filter((attendance) => attendance._id !== id)
    );
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {unApprovedAttendances.map((attendance, index) => {
        const email = emails.find((email) => email.email === attendance.email);
        const displayName = `${email.firstName} ${email.lastName}`;
        return (
          <AttendanceApprovalRow
            key={index}
            handleApproveAttendace={handleApproveAttendace}
            attendance={attendance}
            displayName={displayName}
          />
        );
      })}
    </ScrollView>
  );
};

export default AttendanceApprovalScreen;

const styles = StyleSheet.create({
  filterContainer: {
    width: (80 / 100) * THEME.screenWidth,
    backgroundColor: COLORS.white,
    paddingVertical: 20,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
});
