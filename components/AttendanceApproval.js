import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image, TextInput } from "react-native";
import { useModal } from "../context/ModalContext";
import Confirmation from "../components/Confirmation";
import Toast from "react-native-toast-message";
import { COLORS, ICONS } from "../contants";
import i18n from "../lan";
import moment from "moment";
import { useAttendace } from "../context/AttendanceContext";

const AttendanceApprovalRow = ({ handleApproveAttendace, attendance }) => {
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
      await confirmMovement(
        i18n.t("texts.youSureYouWantToApproveThisMovement")
      );
      await handleApproveAttendace(attendance._id, 1, "", attendance.eventType);
      Toast.show({
        type: "success",
        text1: i18n.t("texts.attendanceApproved"),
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

  const handleReject = async () => {
    try {
      setLoading(true);
      await confirmMovement(i18n.t("texts.youSureYouWantToRejectThisMovement"));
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
      <Text className="text-xs font-bold text-center">{attendance.email}</Text>
      <Text className="text-xs font-bold text-gray-700 text-center">
        {attendance.eventType === 4
          ? i18n.t("texts." + attendance.type)
          : `${moment(attendance.start, "YYYY-MM-DD HH:mm").format("HH:mm")} s${
              attendance.editedStart ? "*" : ""
            } - ${moment(attendance.end, "YYYY-MM-DD HH:mm").format("HH:mm")} ${
              attendance.editedEnd ? "*" : ""
            }`}
      </Text>
      {attendance.notes && (
        <View>
          <Text className="text-xs font-bold">Notes: </Text>
          <Text className="text-xs font-light">{attendance.notes}</Text>
        </View>
      )}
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

const AttendanceApproval = ({ userUnapprovedAttendances }) => {
  const { changeApprovalStatus } = useAttendace();
  const [unApprovedAttendances, setUnApprovedAttendances] = useState(
    userUnapprovedAttendances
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
    <>
      {unApprovedAttendances.map((attendance, index) => (
        <AttendanceApprovalRow
          key={index}
          handleApproveAttendace={handleApproveAttendace}
          attendance={attendance}
        />
      ))}
    </>
  );
};

export default AttendanceApproval;
