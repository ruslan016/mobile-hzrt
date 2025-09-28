import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

//screens
import HomeScreen from "../screens/HomeScreen";
import ReportScreen from "../screens/ReportScreen";
import ReportDetails from "../screens/ReportDetails";
import LoginScreen from "../screens/LoginScreen";
import MyInvoices from "../screens/MyInvoices";
import HelpScreen from "../screens/HelpScreen";
import TermOfUse from "../screens/TermOfUseScreen";
import AboutScreen from "../screens/AboutScreen";
import TripDetails from "../screens/TripDetails";
import MyTrips from "../screens/MyTrips";
import NewUpdate from "../screens/NewUpdate";

//lan
import i18n from "../lan";
import InvoicesApproval from "../screens/InvoicesApproval";
import EmplyeeInvoices from "../screens/EmplyeeInvoices";
import SplashScreen from "../screens/SplashScreen";
import AttendanceScreen from "../screens/AttendanceScreen";
import AttendanceDashboardScreen from "../screens/AttendanceDashboardScreen";
import AttendanceApprovalScreen from "../screens/AttendanceApprovalScreen";
import AttendanceAdminScreen from "../screens/AttendanceAdminScreen";

const Stack = createNativeStackNavigator();

const MainNavigation = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        // headerShown: Platform.OS === "ios" ? true : false,
        headerShown: false,
        animation: "slide_from_right", // This will apply to all screens unless overridden
      }}
    >
      <Stack.Screen
        options={{ headerShown: false, animation: "none" }}
        name="HomeScreen"
        component={HomeScreen}
      />
      <Stack.Screen
        options={{ headerShown: false, animation: "none" }}
        name="SplashScreen"
        component={SplashScreen}
      />
      <Stack.Screen
        options={{
          title: i18n.t("titles.mainNavbar.ReportScreen"),
        }}
        name="ReportScreen"
        component={ReportScreen}
      />
      <Stack.Screen name="InvoicesApproval" component={InvoicesApproval} />
      <Stack.Screen name="EmployeeInvoices" component={EmplyeeInvoices} />
      <Stack.Screen
        options={{
          title: i18n.t("titles.mainNavbar.ReportDetails"),
        }}
        name="ReportDetails"
        component={ReportDetails}
      />
      <Stack.Screen
        options={{
          title: i18n.t("titles.mainNavbar.TripDetails"),
        }}
        name="TripDetails"
        component={TripDetails}
      />
      <Stack.Screen
        options={{
          title: i18n.t("titles.mainNavbar.MyTrips"),
        }}
        name="MyTrips"
        component={MyTrips}
      />
      <Stack.Screen
        options={{
          title: i18n.t("titles.mainNavbar.MyTrips"),
        }}
        name="newUpdate"
        component={NewUpdate}
      />
      <Stack.Screen
        options={{
          title: i18n.t("titles.mainNavbar.MyInvoices"),
        }}
        name="MyInvoices"
        component={MyInvoices}
      />
      <Stack.Screen
        options={{
          title: i18n.t("titles.mainNavbar.HelpScreen"),
        }}
        name="HelpScreen"
        component={HelpScreen}
      />
      <Stack.Screen
        options={{
          title: i18n.t("titles.drawerNavbar.attendance"),
        }}
        name="AttendanceScreen"
        component={AttendanceScreen}
      />
      <Stack.Screen
        options={{
          title: i18n.t("texts.attendanceDashboard"),
        }}
        name="AttendanceDashboardScreen"
        component={AttendanceDashboardScreen}
      />
      <Stack.Screen
        options={{
          title: i18n.t("texts.attendanceApproval"),
        }}
        name="AttendanceApprovalScreen"
        component={AttendanceApprovalScreen}
      />
      <Stack.Screen
        options={{
          title: i18n.t("texts.attendanceAdmin"),
        }}
        name="AttendanceAdminScreen"
        component={AttendanceAdminScreen}
      />
      <Stack.Screen
        options={{
          title: i18n.t("titles.mainNavbar.AboutScreen"),
        }}
        name="AboutScreen"
        component={AboutScreen}
      />
      <Stack.Screen
        options={{ headerShown: false, animation: "none" }}
        name="LoginScreen"
        component={LoginScreen}
      />
      <Stack.Screen
        options={{ headerShown: false, animation: "none" }}
        name="NewUpdate"
        component={NewUpdate}
      />
      <Stack.Screen
        options={{
          title: i18n.t("titles.mainNavbar.TermsOfUseScreen"),
        }}
        name="TermsOfUseScreen"
        component={TermOfUse}
      />
    </Stack.Navigator>
  );
};

export default MainNavigation;
