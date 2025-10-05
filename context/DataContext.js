import React, { useState, createContext, useContext, useEffect, useCallback } from "react";
import API from "../api/API";
import { sendRequest } from "../api/requests"; // ✅ больше НЕ useUtilities
import { useUser } from "./UserContext";
import i18n from "../lan";

const dataContext = createContext();
export const useData = () => useContext(dataContext);

// Small helper: build action path from API.request.* (e.g. 'get_my_trips' -> '/get_my_trips')
const toAction = (name) => `/${String(name || "").replace(/^\/+/, "")}`;

function DataContext({ children }) {
  const [data, setData] = useState({});
  const [exchangeRate, setExchangeRate] = useState();
  const [trips, setTrips] = useState([]);
  const [myInvoices, setMyInvoices] = useState([]);
  const [invoiceStatuses, setInvoiceStatuses] = useState();
  const [countries, setCountries] = useState([]);
  const [navigation, setNavigation] = useState();
  const [title, setTitle] = useState(i18n.t("titles.drawerNavbar.MainNavigation"));

  const { user, version, appVersion } = useUser();

  // ---------- Mutations & actions (REST) ----------

  const saveInvoice = ({ invoiceDetails, update }) => {
    const action = update ? API.request.updateInvoice : API.request.addInvoice;
    const payload = { action: toAction(action), ...invoiceDetails };
    return new Promise((resolve, reject) => {
      sendRequest(
          payload,
          (res) => { resolve(res); loadInvoice(); },
          reject
      );
    });
  };

  const deleteInvoice = ({ invoiceID }, onSuccess = () => {}, onFailure = () => {}, onFinally = () => {}) => {
    const payload = {
      action: toAction(API.request.deleteInvoice),
      invoice_id: invoiceID,
    };
    sendRequest(payload, (res) => { onSuccess(res); loadInvoice(); }, onFailure, onFinally);
  };

  const saveTrip = ({ tripDetails, update }) => {
    const action = update ? API.request.updateTrip : API.request.addTrip;
    const payload = { action: toAction(action), ...tripDetails };
    return new Promise((resolve, reject) => {
      sendRequest(payload, (res) => { resolve(res); getMyTrips(); }, reject);
    });
  };

  const getInvoiceDetails = (invoice_id) => {
    const payload = {
      action: toAction(API.request.getMyInvoice),
      invoice_id,
    };
    return new Promise((res, rej) => sendRequest(payload, res, rej));
  };

  const getEntities = () => {
    const payload = { action: toAction(API.request.getEntities) };
    return new Promise((res, rej) => {
      sendRequest(
          payload,
          (data) => res(data.entities),
          (err) => rej(err?.message)
      );
    });
  };

  const loadEmployeeInvoice = (filter) =>
      new Promise((res, rej) =>
          sendRequest({ action: toAction(API.request.invoiceApproval), ...filter }, res, rej)
      );

  const getEmployeeInvoices = (filter) =>
      new Promise((res, rej) =>
          sendRequest({ action: toAction(API.request.getEmployeeInvoices), ...filter }, res, rej)
      );

  const approvceInvoices = (invoiceIDs) =>
      new Promise((res, rej) =>
          sendRequest({ action: toAction(API.request.approveInvoices), invoice_ids: invoiceIDs }, res, rej)
      );

  const markInvoices = (invoiceIDs, status) => {
    const action = status ? API.request.markInvoicesAsPaid : API.request.markInvoicesAsNotPaid;
    const payload = {
      action: toAction(action),
      invoice_ids: invoiceIDs.map((invoice_id) => ({ invoice_id })),
    };
    return new Promise((res, rej) => sendRequest(payload, res, rej));
  };

  const approveUsersInvoices = (requestData) =>
      new Promise((res, rej) =>
          sendRequest({ action: toAction(API.request.approveUsersInvoices), ...requestData }, res, rej)
      );

  const markUsersInvoices = (requestData) =>
      new Promise((res, rej) =>
          sendRequest({ action: toAction(API.request.markUsersInvoices), ...requestData }, res, rej)
      );

  const updateInvoiceStatus = (statusData) =>
      new Promise((res, rej) =>
          sendRequest({ action: toAction(API.request.certifierUpdateInvoice), ...statusData }, res, rej)
      );

  const employeeInvoiceDetails = (invoice_id) =>
      new Promise((res, rej) =>
          sendRequest(
              { action: toAction(API.request.certifierGetInvoiceData), invoice_id },
              res,
              rej,
              undefined,
              undefined,
              false
          )
      );

  // ---------- Loaders (REST) ----------

  const getMyTrips = useCallback(() => {
    const payload = { action: toAction(API.request.getMyTrips) };
    sendRequest(payload, (res) => setTrips(res.trips), () => setTrips([]));
  }, []);

  const loadInvoice = useCallback(() => {
    const base = { action: toAction(API.request.getMyInvoices), which_month: 0 };
    sendRequest(
        base,
        ({ invoices, invoice_statuses }) => {
          setInvoiceStatuses(invoice_statuses);
          const temp = [];
          temp[0] = invoices;
          sendRequest(
              { ...base, which_month: 1 },
              ({ invoices }) => {
                temp[1] = invoices;
                sendRequest(
                    { ...base, which_month: 2 },
                    ({ invoices }) => {
                      temp[2] = invoices;
                      setMyInvoices([...temp]);
                    },
                    (err) => console.log(err)
                );
              },
              (err) => console.log(err)
          );
        },
        (err) => console.log(err)
    );
  }, []);

  const getInvoiceData = useCallback(() => {
    const payload = { action: toAction(API.request.getInfo4AddInvoice) };
    sendRequest(payload, (res) => setData(res), (err) => console.log(err));
  }, []);

  const getCountries = useCallback(() => {
    const payload = { action: toAction(API.request.getCountriesWithCode) };
    sendRequest(payload, (res) => setCountries(res.countries || []), (err) => console.log(err));
  }, []);

  // External public API (left as-is)
  const getExchangeRate = async () => {
    try {
      const r = await fetch("https://api.exchangerate-api.com/v4/latest/ILS");
      const j = await r.json();
      setExchangeRate(j.rates);
    } catch (e) {
      console.log("exchange rate fetch failed", e);
    }
  };

  // ---------- Boot ----------

  useEffect(() => {
    if (user?.token && version?.app_version === appVersion) {
      getInvoiceData();
      getExchangeRate();
      getMyTrips();
      loadInvoice();
      getCountries();
    } else {
      setData({});
    }
  }, [user, version, getInvoiceData, getMyTrips, loadInvoice, getCountries]);

  const provided = {
    data,
    setData,
    exchangeRate,

    trips,
    getMyTrips,

    myInvoices,
    invoiceStatuses,
    loadInvoice,

    countries,
    getCountries,

    saveInvoice,
    deleteInvoice,

    getInvoiceDetails,
    saveTrip,

    navigation,
    setNavigation,

    title,
    setTitle,

    getEntities,
    loadEmployeeInvoice,
    getEmployeeInvoices,
    approvceInvoices,
    approveUsersInvoices,
    markUsersInvoices,
    markInvoices,
    updateInvoiceStatus,
    employeeInvoiceDetails,
  };

  return <dataContext.Provider value={provided}>{children}</dataContext.Provider>;
}

export default DataContext;
