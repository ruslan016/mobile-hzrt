import axios from "axios";
import { Alert } from "react-native";
import { useModal } from "../context/ModalContext";
import API from "./API";
import i18n from "../lan";

let logout = () => {};

const useUtilities = () => {
  const { setLoading } = useModal();

  const changeLogout = (fun) => {
    logout = fun;
  };

  const sendRequest = (
    data,
    successCallback = () => {},
    failureCallback = () => {},
    finallyCallback = () => {},
    ignore = false,
    loading = true,
    ignoreLoading = false
  ) => {
    if (!ignoreLoading) setLoading(true);
    axios
      .post(API.endPoint, data, {
        headers: {
          mobile: true,
        },
      })
      .then((response) => {
        if (response.data.rc !== API.succesCode) {
          if (response.data.message === "invalid user token") {
            return logout();
          }
          if (ignore) {
            return successCallback(response.data);
          }
          if (response.data.rc === API.prevelageCode) {
            throw response.data ?? i18n.t("error.somethingWentWrong");
          }
          Alert.alert(
            response.data?.message ?? i18n.t("error.somethingWentWrong")
          );
          throw response.data?.message ?? i18n.t("error.somethingWentWrong");
        } else successCallback(response.data);
      })
      .catch((error) => {
        console.log(error);
        if (error === "invalid user token") {
          return logout();
        }
        failureCallback(error);
      })
      .finally(() => {
        if (loading && !ignoreLoading) setLoading(false);
        finallyCallback();
      });
  };

  return { sendRequest, changeLogout };
};

export { useUtilities };
