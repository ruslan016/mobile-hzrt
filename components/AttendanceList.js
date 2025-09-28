import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import AttendanceListRow from "./AttendanceListRow"; // Assuming AttendanceListRow is in the same directory
import { ICONS, COLORS } from "../contants";
import i18n from "../lan";
import moment from "moment";

const AttendanceList = ({
  attendaces,
  handleOpenAttendace,
  isNext,
  fetchData,
  loading,
  currentDate,
  handleChangeDate,
  cancelFilter,
}) => {
  return (
    <View
      style={{
        flexDirection: "column",
        gap: 10,
      }}
    >
      {attendaces.length > 0 ? (
        attendaces.map((item, index) => {
          return (
            <AttendanceListRow
              key={index}
              date={item.date}
              numberOfEvents={item.times.length}
              times={item.times}
              handleOpenAttendace={handleOpenAttendace}
            />
          );
        })
      ) : loading ? null : (
        <View>
          <Image
            source={ICONS.noInvoices}
            className="h-14 w-14 object-contain m-auto"
          />
          <Text className="text-xs text-center">
            {i18n.t("texts.noAttendance")}
          </Text>
        </View>
      )}
      {loading && <ActivityIndicator color={COLORS.primary} />}
      <View
        style={{
          paddingVertical: 10,
          width: "100%",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 10,
        }}
      >
        <TouchableOpacity
          disabled={loading || !isNext}
          style={{
            opacity: isNext && !loading ? 1 : 0,
          }}
          onPress={fetchData}
        >
          <Text
            style={{
              fontSize: 12,
            }}
          >
            {i18n.t("texts.more")}
          </Text>
        </TouchableOpacity>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Text
            style={{
              fontSize: 12,
            }}
          >
            {i18n.t("texts.moveToDate")}
          </Text>
          <TouchableOpacity
            onPress={handleChangeDate}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              paddingVertical: 5,
              paddingHorizontal: 10,
              borderWidth: 1,
              borderColor: "#00000070",
              borderRadius: 5,
            }}
          >
            <Text
              style={{
                fontSize: 11,
              }}
            >
              {currentDate
                ? moment().format("DD/MM/YYYY") ===
                  currentDate.format("DD/MM/YYYY")
                  ? i18n.t("texts.today")
                  : currentDate.format("DD/MM/YY")
                : i18n.t("texts.all")}
            </Text>
            <Image
              style={{
                height: 20,
                width: 20,
                resizeMode: "contain",
              }}
              source={ICONS.calendar}
            />
          </TouchableOpacity>
          {currentDate && (
            <TouchableOpacity className="py-3 px-2" onPress={cancelFilter}>
              <Image
                style={{
                  height: 10,
                  width: 10,
                  resizeMode: "contain",
                }}
                source={ICONS.close}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

export default AttendanceList;
