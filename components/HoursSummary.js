import React from "react";
import { View, Text } from "react-native";
import i18n from "../lan";

const HoursSummary = ({ summary }) => {
  const data = [
    "today",
    "yesterday",
    "thisWeek",
    "pastWeek",
    "thisMonth",
    "pastMonth",
    "thisYear",
    "pastYear",
  ];

  const chunkData = (array, chunkSize) => {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  };

  const chunkedData = chunkData(data, 2);

  return (
    <View
      style={{
        width: "100%",
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "flex-start",
        marginTop: 20,
      }}
    >
      {chunkedData.map((items, index) => {
        return (
          <View
            key={index}
            style={{
              paddingVertical: 5,
              width: "100%",
              flexDirection: "row",
            }}
          >
            {items.map((item) => {
              return (
                <View
                  key={item}
                  style={{
                    width: "50%",
                    flexDirection: "row",
                    gap: 5,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                    }}
                  >
                    {i18n.t(`texts.${item}`)}:
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "bold",
                    }}
                  >
                    {`${summary[item]?.toFixed(2)}`}
                  </Text>
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
};

export default HoursSummary;
