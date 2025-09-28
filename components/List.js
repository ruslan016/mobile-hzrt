import { ScrollView, View } from "react-native";
import React from "react";
import ListButton from "./ListButton";
import Br from "./Br";

const List = ({ data }) => {
  return (
    <ScrollView>
      {data.map(({ text, icon, onPress }, i) => (
        <View key={i.toString()}>
          <ListButton text={text} icon={icon} onPress={onPress} />
          {i !== data.length - 1 && <Br />}
        </View>
      ))}
    </ScrollView>
  );
};

export default List;
