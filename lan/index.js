import { getLocales } from "expo-localization";
import { I18n } from "i18n-js";
import { I18nManager, Platform } from "react-native";

// Set the key-value pairs for the different languages you want to support.
const translations = {
  en: require("./en.json"),
  iw: require("./he.json"),
  he: require("./he.json"),
};

const i18n = new I18n(translations);

// Set the locale once at the beginning of your app.
i18n.locale = getLocales()[0].languageCode;
i18n.enableFallback = true;

const isRTL = ["he", "iw"];

if (isRTL.includes(getLocales()[0].languageCode)) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
  I18nManager.isRTL = true;
} else {
  I18nManager.allowRTL(false);
  I18nManager.forceRTL(false);
  I18nManager.isRTL = false;
}

// console.log(getLocales()[0].languageCode, I18nManager.isRTL);

export default i18n;
