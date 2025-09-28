import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Keyboard,
  Image,
  KeyboardAvoidingView,
  ScrollView,
  Alert,
  Button,
  Platform,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS, ICONS, IMAGES } from "../contants";
import BouncyCheckbox from "react-native-bouncy-checkbox";
import { useUser } from "../context/UserContext";
import { useModal } from "../context/ModalContext";
import i18n from "../lan";
import { I18nManager } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ResetPasswordModal = () => {
  const [email, setEmail] = useState("");
  const { forgotPassword } = useUser();

  const handleForgotPassword = async () => {
    try {
      await forgotPassword(email);
    } catch (error) {
      Alert.alert(error);
    }
  };

  return (
    <View
      style={{
        padding: 20,
        backgroundColor: COLORS.white,
        height: 200,
        width: 350,
        borderRadius: 10,
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,

        elevation: 5,
        justifyContent: "space-between",
      }}
    >
      <Text style={{ fontWeight: "bold", textAlign: "center" }}>
        {i18n.t("titles.resetPass")}{" "}
      </Text>
      <TextInput
        placeholder={i18n.t("inputField.email")}
        style={[
          styles.inputText,
          {
            borderWidth: 1,
          },
        ]}
        value={email}
        onChangeText={setEmail}
      />
      <Button onPress={handleForgotPassword} title={i18n.t("buttons.submit")} />
    </View>
  );
};

const ChangePass = ({ user_id, pass }) => {
  const [tempPass, setTempPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [error, setError] = useState("");

  const { changePassword } = useUser();

  const handleChangePassword = async () => {
    try {
      if (tempPass !== pass) {
        return setError(i18n.t("error.tempPass"));
      }
      if (newPass !== confirmPass) {
        return setError(i18n.t("error.pass"));
      }
      setError("");
      await changePassword(user_id, tempPass, newPass);
    } catch (error) {
      Alert.alert(error);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View
        style={{
          backgroundColor: "white",
          justifyContent: "center",
          alignItems: "center",
          width: "80%",
          paddingTop: 50,
          paddingBottom: 40,
          borderRadius: 10,
        }}
      >
        <Text
          style={{
            fontWeight: "bold",
            fontSize: 20,
            textAlign: "center",
            marginBottom: 30,
          }}
        >
          {i18n.t("texts.login.changePass")}
        </Text>
        <TextInput
          style={[
            styles.inputText,
            {
              borderWidth: 1,
              borderColor: COLORS.primary,
              width: "80%",
            },
          ]}
          placeholder={i18n.t("inputField.tempPass")}
          value={tempPass}
          onChangeText={setTempPass}
          secureTextEntry={true}
        />
        <TextInput
          style={[
            styles.inputText,
            {
              borderWidth: 1,
              borderColor: COLORS.primary,
              width: "80%",
            },
          ]}
          placeholder={i18n.t("inputField.newPass")}
          value={newPass}
          onChangeText={setNewPass}
          secureTextEntry={true}
        />
        <TextInput
          style={[
            styles.inputText,
            {
              borderWidth: 1,
              borderColor: COLORS.primary,
              width: "80%",
            },
          ]}
          placeholder={i18n.t("inputField.confirmPass")}
          value={confirmPass}
          onChangeText={setConfirmPass}
          secureTextEntry={true}
        />
        <Text>{error}</Text>
        <TouchableOpacity
          disabled={
            tempPass.length === 0 ||
            newPass.length === 0 ||
            confirmPass.length === 0
          }
          onPress={handleChangePassword}
          style={{ marginTop: 40 }}
        >
          <LinearGradient
            // Button Linear Gradient
            colors={
              tempPass.length === 0 ||
              newPass.length === 0 ||
              confirmPass.length === 0
                ? ["#7D7D7D", "#696969"]
                : ["#F26969", "#FD6B68"]
            }
            style={{ padding: 20, borderRadius: 10, paddingHorizontal: 50 }}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.text}>{i18n.t("buttons.submit")}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
};

const LoginScreen = ({ navigation }) => {
  const [agree, setAgree] = useState(false);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [remember, setRemember] = useState(true);
  const inputRef = useRef();

  const { loginUser } = useUser();
  const { setShowModal, setModalContent } = useModal();

  const handleLogin = async () => {
    try {
      const user_id = await loginUser(email.toLowerCase(), pass, remember);
      if (user_id) {
        setTimeout(() => {
          setModalContent(<ChangePass pass={pass} user_id={user_id} />);
          setShowModal(true);
        }, 2000);
      }
    } catch (error) {}
  };

  const resetPassword = () => {
    setShowModal(true);
    setModalContent(<ResetPasswordModal />);
  };

  const checkValidity = () => {
    return email.length === 0 || pass.length === 0 || !agree;
  };

  const getLastLogin = async () => {
    try {
      const email = await AsyncStorage.getItem("lastLogin");
      setEmail(email ?? "");
    } catch (error) {
      console.log(error);
      setEmail("");
    }
  };

  useEffect(() => {
    getLastLogin();
  }, []);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.containerBorder}>
        <View style={styles.container}>
          <View className="flex-1">
            <View className="py-20 flex items-center justify-center">
              <Image className="h-20 w-20" source={ICONS.logo} />
            </View>
            <View>
              <View>
                <TextInput
                  style={styles.inputText}
                  placeholder={i18n.t("inputField.email")}
                  value={email}
                  onChangeText={setEmail}
                  onSubmitEditing={() => inputRef.current.focus()}
                />
                <TextInput
                  style={styles.inputText}
                  placeholder={i18n.t("inputField.pass")}
                  value={pass}
                  onChangeText={setPass}
                  secureTextEntry={true}
                  ref={inputRef}
                />
                <View style={styles.rememberME}>
                  <BouncyCheckbox
                    size={15}
                    fillColor="lightgray"
                    unfillColor="#FFFFFF"
                    text={i18n.t("inputField.remember")}
                    style={{
                      flexDirection: "row",
                    }}
                    iconStyle={{
                      borderColor: "lightgray",
                      padding: 0,
                      margin: 0,
                      borderRadius: 2,
                    }}
                    textStyle={{
                      textDecorationLine: "none",
                      fontWeight: "bold",
                      fontSize: 12,
                      marginRight: 10,
                    }}
                    innerIconStyle={{ borderWidth: 2, borderRadius: 2 }}
                    isChecked={remember}
                    disableBuiltInState
                    onPress={() => setRemember((prev) => !prev)}
                  />
                  <TouchableOpacity onPress={resetPassword}>
                    <Text style={styles.recover}>
                      {i18n.t("buttons.forgotPass")}
                    </Text>
                  </TouchableOpacity>
                </View>
                <View className="px-2 mt-5">
                  <View className="flex-row items-center mb-2">
                    <BouncyCheckbox
                      size={15}
                      fillColor="lightgreen"
                      unfillColor="#FFFFFF"
                      text={i18n.t("inputField.iAgree")}
                      style={{
                        flexDirection: "row",
                      }}
                      iconStyle={{
                        borderColor: "lightgreen",
                      }}
                      textStyle={{
                        textDecorationLine: "none",
                        marginRight: 5,
                        marginLeft: -10,
                        fontSize: 14,
                      }}
                      innerIconStyle={{ borderWidth: 2 }}
                      isChecked={agree}
                      disableBuiltInState
                      onPress={() => setAgree((prev) => !prev)}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate("TermsOfUseScreen", {
                          noHeader: true,
                        })
                      }
                    >
                      <Text className="text-xs font-semibold">
                        {i18n.t("buttons.termOfUse")}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    onPress={handleLogin}
                    className="bg-main-1 py-3 flex items-center justify-center mb-5 rounded"
                    disabled={checkValidity()}
                    style={{
                      opacity: checkValidity() ? 0.4 : 1,
                    }}
                  >
                    <Text style={styles.text}>{i18n.t("buttons.connect")}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
          {/* <View className="flex-row items-center mb-2 mt-auto">
            <BouncyCheckbox
              size={20}
              fillColor="lightgreen"
              unfillColor="#FFFFFF"
              text={i18n.t("inputField.iAgree")}
              style={{
                flexDirection: "row",
              }}
              iconStyle={{ borderColor: "lightgreen" }}
              textStyle={{
                textDecorationLine: "none",
                marginRight: 5,
                marginLeft: -10,
              }}
              innerIconStyle={{ borderWidth: 2 }}
              isChecked={agree}
              disableBuiltInState
              onPress={() => setAgree((prev) => !prev)}
            />
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("TermsOfUseScreen", {
                  noHeader: true,
                })
              }>
              <Text className="text-xs font-semibold">
                {i18n.t("buttons.termOfUse")}
              </Text>
            </TouchableOpacity>
          </View> */}
          {/* <TouchableOpacity
            onPress={handleLogin}
            className="bg-main-1 py-4 mt-0 flex items-center justify-center mb-5"
            disabled={checkValidity()}
            style={{
              opacity: checkValidity() ? 0.4 : 1,
            }}>
            <Text style={styles.text}>{i18n.t("buttons.connect")}</Text>
          </TouchableOpacity> */}
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  containerBorder: {
    flex: 1,
    backgroundColor: "white",
    padding: 10,
  },
  bannerContainer: {
    height: 300,
    width: "100%",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  banner: {
    resizeMode: "contain",
    height: "100%",
    width: "100%",
  },
  container: {
    flex: 1,
    backgroundColor: "#F1F1F8",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 15,
  },
  body: {
    flex: 5,
    justifyContent: "space-between",
  },
  inputText: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: "white",
    margin: 7,
    borderRadius: 10,
    fontSize: 14,
    fontWeight: "400",
    textAlign: I18nManager.isRTL ? "right" : "left",
  },
  termsClick: {
    color: "dodgerblue",
    fontWeight: "bold",
  },
  button: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
  },
  text: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  rememberME: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    alignItems: "flex-start",
    marginBottom: 20,
  },
  recover: {
    fontSize: 11,
    fontWeight: "bold",
    color: "darkgray",
    textAlign: "right",
  },
  rememberMEText: {},
});
