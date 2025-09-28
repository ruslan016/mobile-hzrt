import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
} from "react-native";
import React from "react";
import { COLORS } from "../contants";
import ImageViewer from "react-native-image-zoom-viewer";
import i18n from "../lan";
import { useModal } from "../context/ModalContext";

const ConfirmImage = ({ image, setImage }) => {
  const { setShowModal } = useModal();
  return (
    <View style={styles.cointaner}>
      <ImageViewer
        style={{
          height: "80%",
          width: "100%",
        }}
        imageUrls={[{ url: image?.uri }]}
        renderIndicator={() => null}
      />
      <Text
        style={{
          fontWeight: "bold",
          textAlign: "center",
          color: "white",
          padding: 20,
        }}
      >
        {i18n.t("texts.confirmImage")}
      </Text>
      <View style={styles.confirmMessage}>
        <TouchableOpacity
          onPress={() => {
            setImage({ ...image });
            setShowModal(false);
          }}
          style={[styles.buttonContainer, { marginBottom: 10 }]}
        >
          <Text style={styles.buttonText}>{i18n.t("buttons.confirm")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setShowModal(false)}
          style={styles.buttonContainer}
        >
          <Text style={styles.buttonText}>{i18n.t("buttons.cancel")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ConfirmImage;

const styles = StyleSheet.create({
  cointaner: {
    flex: 1,
    backgroundColor: "black",
    width: "100%",
    paddingTop: Platform.OS === "android" ? 25 : 0,
  },
  imageCover: {
    width: "100%",
    height: "80%",
    resizeMode: "contain",
  },
  buttonContainer: {
    backgroundColor: COLORS.primary,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "black",
    fontWeight: "bold",
  },
});
