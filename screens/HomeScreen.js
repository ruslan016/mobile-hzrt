import { useFocusEffect } from "@react-navigation/native";
import React, { useEffect } from "react";
import { ICONS, IMAGES } from "../contants";
import { useData } from "../context/DataContext";
import { useUser } from "../context/UserContext";
import ListScreenTemplate from "./ListScreenTemplate";
import i18n from "../lan";
import { Text } from "react-native";
import { useAttendace } from "../context/AttendanceContext";

const HomeScreen = ({ navigation }) => {
  const { logoutUser, user } = useUser();
  const { setTitle, setNavigation, data } = useData();
  const { attendanceAvailable } = useAttendace();

  const appVersion = "2.2.1";

  useFocusEffect(() => setTitle(i18n.t("titles.drawerNavbar.MainNavigation")));
  const DATA =
    user?.email === "admin"
      ? [
          {
            text: i18n.t("titles.drawerNavbar.attendanceAdmin"),
            icon: ICONS.attendance,
            onPress: () => navigation.navigate("AttendanceAdminScreen"),
          },
          {
            text: i18n.t("titles.drawerNavbar.HelpScreen"),
            icon: ICONS.fix,
            onPress: () => navigation.navigate("HelpScreen"),
          },
        ]
      : attendanceAvailable
      ? [
          {
            text: i18n.t("titles.drawerNavbar.ReportScreen"),
            icon: ICONS.document,
            onPress: () => navigation.navigate("ReportScreen"),
          },
          {
            text: i18n.t("titles.drawerNavbar.MyInvoices"),
            icon: ICONS.repeat,
            onPress: () => navigation.navigate("MyInvoices"),
          },
          {
            text: i18n.t("titles.drawerNavbar.HelpScreen"),
            icon: ICONS.fix,
            onPress: () => navigation.navigate("HelpScreen"),
          },
          {
            text: i18n.t("titles.drawerNavbar.attendance"),
            icon: ICONS.attendance,
            onPress: () => navigation.navigate("AttendanceScreen"),
          },
        ]
      : [
          {
            text: i18n.t("titles.drawerNavbar.ReportScreen"),
            icon: ICONS.document,
            onPress: () => navigation.navigate("ReportScreen"),
          },
          {
            text: i18n.t("titles.drawerNavbar.MyInvoices"),
            icon: ICONS.repeat,
            onPress: () => navigation.navigate("MyInvoices"),
          },
          {
            text: i18n.t("titles.drawerNavbar.HelpScreen"),
            icon: ICONS.fix,
            onPress: () => navigation.navigate("HelpScreen"),
          },
        ];
  if (attendanceAvailable && user?.type === 3)
    DATA.push({
      text: i18n.t("texts.attendanceDashboard"),
      icon: ICONS.dashboard,
      onPress: () => navigation.navigate("AttendanceDashboardScreen"),
    });
  if (attendanceAvailable && user?.type === 3)
    DATA.push({
      text: i18n.t("titles.drawerNavbar.InvoicesApproval"),
      icon: ICONS.approve,
      onPress: () => navigation.navigate("InvoicesApproval"),
    });

  if (data?.has_trips) {
    DATA.push({
      text: i18n.t("titles.drawerNavbar.MyTrips"),
      icon: ICONS.flight,
      onPress: () => navigation.navigate("MyTrips"),
    });
  }

  DATA.push({
    text: i18n.t("buttons.logout"),
    icon: ICONS.logout,
    onPress: logoutUser,
  });

  useEffect(() => {
    setNavigation(navigation);
  }, []);

  return (
    <>
      <ListScreenTemplate data={DATA} image={IMAGES.home} />
      <Text className="bg-white text-xs text-right px-2">V.{appVersion}</Text>
    </>
  );
};

export default HomeScreen;
