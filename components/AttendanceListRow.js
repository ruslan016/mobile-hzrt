import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import moment from "moment";
import TimeRow from "./TimeRow"; // Assuming TimeRow is in the same directory
import { ICONS } from "../contants";
import i18n from "../lan";

const calculateTotalHours = (times) => {
  return times
    .reduce((total, time) => {
      if (!time.end) return total;

      const startTime = moment(time.start, "YYYY-MM-DD HH:mm");
      const endTime = moment(time.end, "YYYY-MM-DD HH:mm");

      return total + endTime.diff(startTime, "hours", true);
    }, 0)
    .toFixed(2);
};

const AttendanceListRow = ({
  date,
  times,
  handleOpenAttendace,
  numberOfEvents,
}) => {
  const [show, setShow] = useState(true);
  const [showedNotes, setShowedNotes] = useState(-1);
  const [showStatus, setShowStatus] = useState(-1);
  return (
    <View>
      <TouchableOpacity
        onPress={() => setShow((prev) => !prev)}
        style={{
          flexDirection: "row",
          width: "100%",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text className="flex-1 text-left text-xs">
          {moment().format("YYYY-MM-DD") === date
            ? i18n.t("texts.today")
            : `${
                i18n.t("texts.weekDays")[moment(date, "YYYY-MM-DD").day()]
              }, ${moment(date, "YYYY-MM-DD").format("DD-MM")}`}
        </Text>
        <Text
          style={{
            flex: 1,
            textAlign: "center",
          }}
        >{`${numberOfEvents} ${i18n.t("texts.moves")}`}</Text>
        <Text
          style={{
            flex: 1,
            textAlign: "right",
          }}
        >
          {calculateTotalHours(times)}
        </Text>
        <Image
          style={{
            height: 10,
            width: 10,
            resizeMode: "contain",
            marginLeft: 10,
            transform: show
              ? [{ rotate: "270deg" }]
              : [{ rotate: I18nManager.isRTL ? "0deg" : "180deg" }],
          }}
          source={ICONS.back}
        />
      </TouchableOpacity>
      {show
        ? times.map((time, index) => (
            <TimeRow
              index={index}
              key={index}
              time={time}
              setShowedNotes={setShowedNotes}
              showedNotes={showedNotes}
              handleOpenAttendace={handleOpenAttendace}
              showStatus={showStatus}
              setShowStatus={setShowStatus}
            />
          ))
        : null}
    </View>
  );
};

export default AttendanceListRow;
