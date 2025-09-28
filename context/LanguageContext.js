import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import { getLocales } from "expo-localization";
import { I18n } from "i18n-js";
import * as Updates from "expo-updates";

const translations = {
  en: require("../lan/en.json"),
  iw: require("../lan/he.json"),
  ar: require("../lan/ar.json"),
};

const languages = {
  iw: "hebrew",
  en: "english",
  ar: "arabic",
};

const i18n = new I18n(translations);
i18n.enableFallback = true;
i18n.missingTranslation = () => null;
i18n.missingTranslation.get = () => null;

const languageContext = createContext();
export const useLanugage = () => useContext(languageContext);

const LanguageContext = ({ children, setForceReload }) => {
  const [language, setLanguage] = useState();

  useEffect(() => {
    if (language) {
      i18n.locale = language;
      changeUITemplate(changeTemplate.current !== language);
    }
  }, [language]);

  useEffect(() => {
    getDeviceLangauge();
  }, []);
  return (
    <languageContext.Provider value={provided}>
      {children}
    </languageContext.Provider>
  );
};

export default LanguageContext;
