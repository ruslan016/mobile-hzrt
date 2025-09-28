import { Button, StyleSheet, Text, View } from "react-native";
import React from "react";
import { useModal } from "../context/ModalContext";
import { COLORS } from "../contants";
import * as ImagePicker from "expo-image-picker";
import i18n from "../lan";
import ConfirmImage from "../screens/ConfirmImage";

const PickImageModal = ({ setImage, invoiceText }) => {
  const { setShowModal, setModalContent, setLoading } = useModal();

  const openCamera = async () => {
    // Ask the user for the permission to access the camera
    try {
      setLoading(true);
      const permissionResult =
        await ImagePicker.requestCameraPermissionsAsync();

      if (permissionResult.granted === false) {
        alert("You've refused to allow this appp to access your camera!");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        base64: true,
      });

      if (!result.canceled) {
        let image = {
          uri: result.assets[0].uri,
          img: result.assets[0].base64,
          invoiceText,
        };
        setModalContent(<ConfirmImage image={image} setImage={setImage} />);
      } else {
        setShowModal(false);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  const showImagePicker = async () => {
    // Ask the user for the permission to access the media library
    try {
      setLoading(true);
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.granted === false) {
        alert("You've refused to allow this appp to access your photos!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        base64: true,
      });

      if (!result.canceled) {
        let image = {
          uri: result.assets[0].uri,
          img: result.assets[0].base64,
          invoiceText,
        };
        setModalContent(<ConfirmImage image={image} setImage={setImage} />);
      } else {
        setShowModal(false);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={{ fontWeight: "bold", textAlign: "center" }}>
        {i18n.t("texts.invoiceDetails.cameraMessage")}
      </Text>
      <Button
        style={styles.button}
        title={i18n.t("texts.invoiceDetails.gallery")}
        onPress={showImagePicker}
      />
      <Button
        style={styles.button}
        title={i18n.t("texts.invoiceDetails.camera")}
        onPress={openCamera}
      />
    </View>
  );
};

export default PickImageModal;

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    width: "90%",
    height: 200,
    justifyContent: "space-evenly",
    paddingHorizontal: 30,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,

    elevation: 5,
  },
});
