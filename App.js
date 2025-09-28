import "react-native-gesture-handler";
import { StyleSheet, SafeAreaView, Platform } from "react-native";
import React, { useEffect } from "react";
import ModalContext from "./context/ModalContext";
import Modal from "./components/modal";
import SubModal from "./components/subModal";
import UserContext from "./context/UserContext";
import DataContext from "./context/DataContext";
import { StatusBar } from "expo-status-bar";
import DrawerNavigation from "./navigation/DrawerNavigation";
import { NavigationContainer } from "@react-navigation/native";
import * as Updates from "expo-updates";
import AttendanceContext from "./context/AttendanceContext";
import Toast from "react-native-toast-message";
import axios from "axios";

// Keep the JS handler only
import { setJSExceptionHandler } from "react-native-exception-handler";

const sendLogToLogflare = async (
  sourceId,
  accessToken,
  logEntry,
  metadata = {}
) => {
  try {
    const response = await axios.post(
      `https://api.logflare.app/logs`,
      {
        source: sourceId,
        log_entry: logEntry,
        metadata: metadata,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    console.log("Logflare response:", response.data);
  } catch (error) {
    console.error("Logflare error:", error?.response?.data || error.message);
  }
};

const jsErrorHandler = async (error, isFatal) => {
  try {
    await sendLogToLogflare(
      "3cb2af4e-c0d8-40d2-9ff1-18ffe5ac6a4a",
      "HO3jb9UwQG4R",
      error.message,
      {
        name: error.name,
        message: error.message,
        stack: error.stack,
        isFatal,
      }
    );
  } catch (error) {
    console.log("Failed to send JS error to Logflare:", error);
  }
};

// Apply only the JS error handler
setJSExceptionHandler(jsErrorHandler, true);

const originalConsoleError = console.error;
console.error = async (...args) => {
  try {
    await sendLogToLogflare(
      "3cb2af4e-c0d8-40d2-9ff1-18ffe5ac6a4a",
      "HO3jb9UwQG4R",
      args.join(" "),
      {
        type: "console.error",
      }
    );
  } catch (error) {
    console.log("Failed to send console.error to Logflare:", error);
  }

  originalConsoleError(...args);
};

const App = () => {
  const onFetchUpdateAsync = async () => {
    try {
      const update = await Updates.checkForUpdateAsync();
      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();
        await Updates.reloadAsync();
      }
    } catch (error) {
      console.log("Error fetching latest updates");
    }
  };

  useEffect(() => {
    onFetchUpdateAsync();
  }, []);

  return (
    <NavigationContainer>
      <ModalContext>
        <UserContext>
          <DataContext>
            <AttendanceContext>
              <StatusBar style="dark" />
              <SafeAreaView style={styles.droidSafeArea}>
                <DrawerNavigation />
              </SafeAreaView>
              <Modal />
              <SubModal />
              <Toast />
            </AttendanceContext>
          </DataContext>
        </UserContext>
      </ModalContext>
    </NavigationContainer>
  );
};

export default App;

const styles = StyleSheet.create({
  droidSafeArea: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? 25 : 0,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  statusBar: {
    justifyContent: "center",
    alignItems: "flex-end",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  barButton: {
    height: 50,
    width: 50,
    padding: 10,
  },
  barIcon: {
    height: "100%",
    width: "100%",
    resizeMode: "contain",
  },
});
