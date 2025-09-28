import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import i18n from "../lan";

const Confirmation = ({ title, onApproval, onCancel }) => {
  return (
    <View className="bg-white max-w-xs p-4 rounded-lg space-y-4">
      <Text className="text-base font-semibold text-left text-darkgray">
        {title}
      </Text>
      <View className="flex flex-row justify-between items-center w-full space-x-4">
        {onApproval && (
          <TouchableOpacity
            className="flex-1 justify-center items-center bg-main-1 rounded-md p-2 mt-2"
            onPress={onApproval}
          >
            <Text>{i18n.t("buttons.confirm")}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          className="flex-1 justify-center items-center bg-main-1 rounded-md p-2 mt-2"
          onPress={onCancel}
        >
          <Text>{i18n.t("buttons.cancel")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Confirmation;
