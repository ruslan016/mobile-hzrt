import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { useUser } from "../context/UserContext";
import ReportScreen from "../screens/ReportScreen";
import MyInvoices from "../screens/MyInvoices";
import HelpScreen from "../screens/HelpScreen";
import MainNavigation from "./MainNavigation";
import { COLORS, ICONS } from "../contants";
import { I18nManager, Image, Text, TouchableOpacity } from "react-native";
import MyTrips from "../screens/MyTrips";
import { useData } from "../context/DataContext";
import i18n from "../lan";
import InvoicesApproval from "../screens/InvoicesApproval";
import AttendanceScreen from "../screens/AttendanceScreen";
import AttendanceDashboardScreen from "../screens/AttendanceDashboardScreen";
import AttendanceAdminScreen from "../screens/AttendanceAdminScreen";
import { useAttendace } from "../context/AttendanceContext";

const Drawer = createDrawerNavigator();

const DrawerNavigation = () => {
  const { logoutUser, user, version, appVersion } = useUser();
  const { title, navigation, data } = useData();
  const { attendanceAvailable } = useAttendace();

  return (
    <Drawer.Navigator
      initialRouteName={i18n.t("titles.drawerNavbar.MainNavigation")}
      screenOptions={{
        drawerPosition: I18nManager.isRTL ? "right" : "left",
        drawerType: "slide",
        drawerStyle: {
          justifyContent: "center",
          width: "100%",
        },
        drawerLabelStyle: {
          textAlign: "left",
        },
        headerLeft: (props) => (
          <TouchableOpacity
            style={{ marginLeft: 10, height: 50, width: 50, padding: 15 }}
            onPress={() => navigation.openDrawer()}
          >
            <Image
              source={ICONS.menu}
              style={{
                height: "100%",
                width: "100%",
                resizeMode: "contain",
              }}
            />
          </TouchableOpacity>
        ),
        drawerActiveBackgroundColor: COLORS.transparent,
        drawerActiveTintColor: COLORS.darkgray,
        itemStyle: { marginVertical: 5, backgroundColor: "blue" },
        swipeEnabled:
          version?.app_version === appVersion
            ? user?.token
              ? true
              : false
            : false,
        headerShown:
          version?.app_version === appVersion
            ? user?.token
              ? true
              : false
            : false,
        headerTitleAlign: "center",
        headerTitleStyle: { display: "none" },
        headerRight: () =>
          title !== i18n.t("titles.drawerNavbar.MainNavigation") && (
            <TouchableOpacity
              style={{
                height: 50,
                width: 50,
                padding: 15,
                margin: 10,
              }}
              onPress={() => navigation.goBack()}
            >
              <Image
                style={{
                  height: "100%",
                  width: "100%",
                  resizeMode: "contain",
                }}
                source={ICONS.rightArrow}
              />
            </TouchableOpacity>
          ),
        headerTitle: () => (
          <Text
            style={{
              textAlign: "center",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            {title}
          </Text>
        ),
      }}
      drawerContent={(props) => {
        return (
          <DrawerContentScrollView {...props}>
            <DrawerItemList {...props} />
            <TouchableOpacity
              style={{
                marginVertical: 5,
                paddingHorizontal: 20,
                paddingVertical: 10,
              }}
              onPress={() => {
                logoutUser();
                navigation.closeDrawer();
              }}
            >
              <Text
                style={{
                  fontWeight: "bold",
                  color: COLORS.darkgray,
                  textAlign: "left",
                }}
              >
                {i18n.t("buttons.logout")}
              </Text>
            </TouchableOpacity>
          </DrawerContentScrollView>
        );
      }}
    >
      <Drawer.Screen
        options={{
          drawerItemStyle: { display: "none" },
        }}
        name={i18n.t("titles.drawerNavbar.MainNavigation")}
        component={MainNavigation}
      />
      {user?.email === "admin" ? (
        <>
          <Drawer.Screen
            name={i18n.t("titles.drawerNavbar.attendanceAdmin")}
            component={AttendanceAdminScreen}
          />
        </>
      ) : (
        <>
          <Drawer.Screen
            name={i18n.t("titles.drawerNavbar.ReportScreen")}
            component={ReportScreen}
          />
          <Drawer.Screen
            name={i18n.t("titles.drawerNavbar.MyInvoices")}
            component={MyInvoices}
          />
          {user?.type === 3 && (
            <Drawer.Screen
              name={i18n.t("titles.drawerNavbar.InvoicesApproval")}
              component={InvoicesApproval}
            />
          )}
          {attendanceAvailable && (
            <Drawer.Screen
              name={i18n.t("titles.drawerNavbar.attendance")}
              component={AttendanceScreen}
            />
          )}
          {attendanceAvailable && user?.type === 3 && (
            <Drawer.Screen
              name={i18n.t("texts.attendanceDashboard")}
              component={AttendanceDashboardScreen}
            />
          )}
          {data?.has_trips && (
            <Drawer.Screen
              name={i18n.t("titles.drawerNavbar.MyTrips")}
              component={MyTrips}
            />
          )}
        </>
      )}
      <Drawer.Screen
        name={i18n.t("titles.drawerNavbar.HelpScreen")}
        component={HelpScreen}
      />
    </Drawer.Navigator>
  );
};

export default DrawerNavigation;
