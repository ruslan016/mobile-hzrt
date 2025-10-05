import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState, createContext, useContext, useEffect, useCallback } from "react";
import { NativeModules, Platform } from "react-native";
import API, { setToken, setOnUnauthorized } from "../api/API";
import { sendRequest, setLogoutHandler } from "../api/requests"; // ✅ используем новый requests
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

  const { setLoading } = useModal();
  const navigation = useNavigation();

  const getUserLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      console.log("Permission to access location was denied");
      return null;
    }
    let location = await Location.getCurrentPositionAsync({});
    return location;
  };

  const logoutUser = useCallback(() => {
    return new Promise((res) => {
      setUser(undefined);
      AsyncStorage.removeItem("userAuth");
      setToken(null).finally(() => res());
    });
  }, []);

  const forgotPassword = (email) => {
    return new Promise((res, rej) => {
      // ✅ REST: нужен явный action
      const data = {
        action: "/forgot_password",
        email,
        language: deviceLanguage,
      };
      sendRequest(data, res, rej);
    });
  };

  const changePassword = (user_id, temp_password, password) => {
    return new Promise((res, rej) => {
      // ✅ REST: явный action
      const data = {
        action: "/change_password",
        user_id,
        temp_password,
        password,
        language: deviceLanguage,
      };
      sendRequest(
          data,
          (payload) => res(payload),
          (err) => rej(err)
      );
    });
  };

  const loginUser = (email, password, remember) => {
    return new Promise((res, rej) => {
      // ✅ REST: логинимся на /login (Symfony)
      const data = {
        action: "/login",
        email,
        password,
      };

      // debug для проблемных символов в email
      console.log("--- DEBUGGING EMAIL DIFFERENCE ---");
      console.log("Raw Email:", email);
      console.log("Visible:", [...email]);
      console.log("Char Codes:", [...email].map((c) => c.charCodeAt(0)));

      sendRequest(
          data,
          (payload) => {
            // ожидаем структуру от бекенда (rc=0, token, first_name, last_name, type, need_change_password, user_id)
            const {
              first_name,
              last_name,
              token,
              user_id,
              need_change_password,
              type,
            } = payload || {};

            const u = {
              first_name,
              last_name,
              email,
              token,
              type,
            };

            if (token) {
              setToken(token).catch(() => {});
            }

            if (need_change_password) {
              return res(user_id);
            }

            setUser({ ...u });
            AsyncStorage.setItem("lastLogin", email);

            const p = remember
                ? AsyncStorage.setItem("userAuth", JSON.stringify(u))
                : AsyncStorage.removeItem("userAuth");

            p.then(res).catch(rej);
          },
          (err) => rej(err)
      );
    });
  };

  const getVersionData = () => {
    try {
      // ✅ REST: явный action
      const data = {
        action: "/get_app_version",
        platform: Platform.OS,
      };
      sendRequest(
          data,
          (payload) => {
            setVersion(payload);
          },
          (err) => {
            console.warn("get_app_version failed", err);
          },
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
    // Привязываем глобальный обработчик 401/invalid-token к UI-логауту
    setLogoutHandler(logoutUser);
    setOnUnauthorized(logoutUser); // можно оставить для совместимости

    AsyncStorage.getItem("userAuth")
        .then((data) => {
          if (data) {
            const tempUser = JSON.parse(data);
            setUser({ ...tempUser });
          }
        })
        .catch(console.log);

    getVersionData();
  }, [logoutUser]);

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
        routes: [{ name: "NewUpdate" }],
      });
    } else {
      if (user?.token) {
        navigation.reset({
          index: 0,
          routes: [{ name: "HomeScreen" }],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: "LoginScreen" }],
        });
      }
    }
  }, [user, version, appVersion]);

  return (
      <userContext.Provider value={provided}>{children}</userContext.Provider>
  );
}

export default UserContext;
