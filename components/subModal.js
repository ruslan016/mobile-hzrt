import {
  TouchableWithoutFeedback,
  StyleSheet,
  View,
  BackHandler,
  Keyboard,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useModal } from "../context/ModalContext";

const Modal = () => {
  const {
    subModalContent,
    showSubModal,
    setShowSubModal,
    setSubModalContent,
    closeSubModal,
  } = useModal();

  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        setKeyboardVisible(true); // or handle keyboard open
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
        setKeyboardVisible(false); // or handle keyboard close
      }
    );

    // cleanup function
    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const handleModalClose = () => {
    if (isKeyboardVisible) {
      Keyboard.dismiss();
    } else {
      closeSubModal();
    }
  };

  useEffect(() => {
    const backAction = () => {
      setShowSubModal(false);
      setSubModalContent();
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  if (!showSubModal) return null;
  return (
    <View style={styles.modalConainer}>
      <TouchableWithoutFeedback onPress={handleModalClose}>
        <View style={styles.modalConainer}></View>
      </TouchableWithoutFeedback>
      {subModalContent}
    </View>
  );
};

const styles = StyleSheet.create({
  modalConainer: {
    flex: 1,
    position: "absolute",
    backgroundColor: "rgba(0,0,0,0.1)",
    height: "100%",
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default Modal;
