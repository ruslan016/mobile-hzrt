import { Dimensions } from "react-native";
import { getLocales } from "expo-localization";
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const IMAGES = {
  login: require("./assets/images/login.png"),
  home: require("./assets/images/home.png"),
  report: require("./assets/images/report.png"),
  reportDetails: require("./assets/images/reportDetails.png"),
  help: require("./assets/images/help.png"),
};

const ICONS = {
  document: require("./assets/icons/document.png"),
  repeat: require("./assets/icons/repeat.png"),
  fix: require("./assets/icons/fix.png"),
  logout: require("./assets/icons/logout.png"),
  loading: require("./assets/icons/loading.gif"),
  calendar: require("./assets/icons/calendar.png"),
  message: require("./assets/icons/message.png"),
  close: require("./assets/icons/close.png"),
  mail: require("./assets/icons/mail.png"),
  about: require("./assets/icons/about.png"),
  rightArrow:
    getLocales()[0].textDirection === "rtl"
      ? require("./assets/icons/left-arrow.png")
      : require("./assets/icons/right-arrow.png"),
  termsOfUse: require("./assets/icons/terms-of-use.png"),
  add: require("./assets/icons/add.png"),
  menu: require("./assets/icons/menu.png"),
  flight: require("./assets/icons/flight.png"),
  info: require("./assets/icons/info.png"),
  error: require("./assets/icons/error.png"),
  errorMessage: require("./assets/icons/errorMessage.png"),
  status: require("./assets/icons/status.png"),
  edit: require("./assets/icons/edit.png"),
  remove: require("./assets/icons/remove.png"),
  back: require("./assets/icons/back.png"),
  logo: require("./assets/icons/logo.png"),
  approve: require("./assets/icons/approve.png"),
  filter: require("./assets/icons/filter.png"),
  noInvoices: require("./assets/icons/noInvoices.png"),
  accept: require("./assets/icons/accept.png"),
  notPayed: require("./assets/icons/notPayed.png"),
  payed: require("./assets/icons/payed.png"),
  attendance: require("./assets/icons/attendance.png"),
  start: require("./assets/icons/start.png"),
  stop: require("./assets/icons/stop.png"),
  cancelAttendance: require("./assets/icons/cancelAttendance.png"),
  soldier: require("./assets/icons/soldier.png"),
  vacations: require("./assets/icons/vacations.png"),
  thermometer: require("./assets/icons/thermometer.png"),
  chart: require("./assets/icons/chart.png"),
  list: require("./assets/icons/list.png"),
  user: require("./assets/icons/user.png"),
  checkin: require("./assets/icons/checkin.png"),
  checkout: require("./assets/icons/checkout.png"),
  total: require("./assets/icons/total.png"),
  click: require("./assets/icons/click.png"),
  check: require("./assets/icons/check.png"),
  dashboard: require("./assets/icons/dashboard.png"),
  like: require("./assets/icons/like.png"),
  dislike: require("./assets/icons/dislike.png"),
  round: require("./assets/icons/round.png"),
  file: require("./assets/icons/file.png"),
  noInvoices: require("./assets/icons/empty_state_invoices.png"),
};

const COLORS = {
  primary: "#92E3A9",
  white: "white",
  lightgray: "lightgray",
  lightgreen: "lightgreen",
  darkgray: "#2F4F4F",
  transparent: "transparent",
};

const THEME = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
};

export { IMAGES, ICONS, THEME, COLORS };
