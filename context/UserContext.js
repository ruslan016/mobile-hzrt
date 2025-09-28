import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState, createContext, useContext, useEffect } from "react";
import { NativeModules, Platform } from "react-native";
import API from "../api/API";
import { useUtilities } from "../api/requests";
import { useModal } from "./ModalContext";
import { useNavigation } from "@react-navigation/native";

import * as Location from "expo-location";

const userContext = createContext();
export const useUser = () => useContext(userContext);

const appVersion = "1.0.0";

let deviceLanguage = "en";

try {
  if (Platform.OS === "ios") {
    const settings = NativeModules.SettingsManager?.settings;
    deviceLanguage =
      settings?.AppleLocale || settings?.AppleLanguages?.[0] || "en";
  } else if (Platform.OS === "android") {
    deviceLanguage = NativeModules.I18nManager?.localeIdentifier || "en";
  }
} catch (e) {
  console.warn("Could not detect device language:", e);
}

function UserContext({ children }) {
  const [user, setUser] = useState();
  const [version, setVersion] = useState();

  const { sendRequest, changeLogout } = useUtilities();
  const { setLoading } = useModal();

  const getUserLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      console.log("Permission to access location was denied");
      return null;
    }

    let location = await Location.getCurrentPositionAsync({});
    return location;
  };

  const navigation = useNavigation();

  const logoutUser = () => {
    return new Promise((res, rej) => {
      setUser();
      AsyncStorage.removeItem("userAuth");
      res();
    });
  };

  const forgotPassword = (email) => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.forgotPassword,
        email,
        language: deviceLanguage,
      };
      sendRequest(data, res, rej);
    });
  };

  const changePassword = (user_id, temp_password, password) => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.changePassword,
        user_id,
        temp_password,
        password,
        language: deviceLanguage,
      };
      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => rej(err)
      );
    });
  };

  const loginUser = (email, password, remember) => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.login,
        email,
        password,
      };

      console.log("--- DEBUGGING EMAIL DIFFERENCE ---");
      console.log("Raw Email:", email);
      console.log("Visible:", [...email]);
      console.log(
        "Char Codes:",
        [...email].map((c) => c.charCodeAt(0))
      );

      console.log(email, password);
      sendRequest(
        data,
        (data) => {
          const {
            first_name,
            last_name,
            token,
            user_id,
            need_change_password,
            type,
          } = data;
          const user = {
            first_name,
            last_name,
            email,
            token,
            type,
          };
          if (need_change_password) {
            // setLoading(false);
            return res(user_id);
          }

          setUser({
            ...user,
          });

          AsyncStorage.setItem("lastLogin", email);

          AsyncStorage.setItem(
            "userAuth",
            remember ? JSON.stringify(user) : null
          )
            .then(res)
            .catch(rej);
        },
        (err) => rej(err)
      );
    });
  };

  const getVersionData = () => {
    try {
      const data = {
        request: API.request.getAppVersion,
      };
      sendRequest(
        data,
        (data) => {
          setVersion(data);
        },
        (err) => {},
        undefined,
        undefined,
        undefined,
        true
      );
    } catch (error) {
      console.log(error);
    }
  };

  const provided = {
    user,
    setUser,
    loginUser,
    logoutUser,
    forgotPassword,
    changePassword,
    version,
    appVersion,
    getUserLocation,
  };

  useEffect(() => {
    changeLogout(logoutUser);
    AsyncStorage.getItem("userAuth")
      .then((user) => {
        if (user) {
          const tempUser = JSON.parse(user);
          setUser({
            ...tempUser,
          });
        }
      })
      .catch(console.log);
    getVersionData();
  }, []);

  useEffect(() => {
    if (!version?.app_version) {
      setLoading(true);
      return;
    } else {
      setLoading(false);
    }

    if (version?.app_version !== appVersion) {
      return navigation.reset({
        index: 0,
        routes: [
          {
            name: "NewUpdate",
          },
        ],
      });
    } else {
      if (user?.token) {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: "HomeScreen",
            },
          ],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: "LoginScreen",
            },
          ],
        });
      }
    }
  }, [user, version, appVersion]);

  return (
    <userContext.Provider value={provided}>{children}</userContext.Provider>
  );
}

export default UserContext;
