import React, { useState, createContext, useContext, useEffect } from "react";
import API from "../api/API";
import { useUtilities } from "../api/requests";
import { useUser } from "./UserContext";
import axios from "axios";
import i18n from "../lan";

const dataContext = createContext();
export const useData = () => useContext(dataContext);

function DataContext({ children }) {
  const [data, setData] = useState({});
  const [exchangeRate, setExchangeRate] = useState();
  const [trips, setTrips] = useState([]);
  const [myInvoices, setMyInvoices] = useState([]);
  const [invoiceStatuses, setInvoiceStatuses] = useState();
  const [countries, setCountries] = useState([]);
  const [navigation, setNavigation] = useState();
  const [title, setTitle] = useState(
    i18n.t("titles.drawerNavbar.MainNavigation")
  );

  const { sendRequest } = useUtilities();
  const { user, version, appVersion } = useUser();

  const saveInvoice = ({ invoiceDetails, update }) => {
    const data = {
      request: update ? API.request.updateInvoice : API.request.addInvoice,
      token: user.token,
      ...invoiceDetails,
    };

    return new Promise((resolve, reject) => {
      sendRequest(
        data,
        (data) => {
          resolve(data);
          loadInvoice();
        },
        (err) => {
          reject(err);
        }
      );
    });
  };

  const deleteInvoice = (
    { invoiceID },
    onSuccess = () => {},
    onFailure = () => {},
    onFinally = () => {}
  ) => {
    const data = {
      request: API.request.deleteInvoice,
      token: user.token,
      invoice_id: invoiceID,
    };

    sendRequest(
      data,
      (data) => {
        onSuccess(data);
        loadInvoice();
      },
      (err) => {
        onFailure(err);
      },
      () => {
        onFinally();
      }
    );
  };

  const saveTrip = ({ tripDetails, update }) => {
    const data = {
      request: update ? API.request.updateTrip : API.request.addTrip,
      token: user.token,
      ...tripDetails,
    };

    return new Promise((resolve, reject) => {
      sendRequest(
        data,
        (data) => {
          resolve(data);
          getMyTrips();
        },
        (err) => {
          reject(err);
        }
      );
    });
  };

  const getInvoiceDetails = (invoice_id) => {
    const data = {
      request: API.request.getMyInvoice,
      token: user.token,
      invoice_id,
    };

    return new Promise((res, rej) => {
      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => {
          rej(err);
        }
      );
    });
  };

  const getEntities = () => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.getEntities,
        token: user.token,
      };
      sendRequest(
        data,
        (data) => {
          res(data.entities);
        },
        (err) => {
          rej(err?.message);
        }
      );
    });
  };

  const loadEmployeeInvoice = (filter) => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.invoiceApproval,
        token: user.token,
        ...filter,
      };
      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => {
          rej(err);
        }
      );
    });
  };

  const getEmployeeInvoices = async (filter) => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.getEmployeeInvoices,
        token: user.token,
        ...filter,
      };
      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => {
          rej(err);
        }
      );
    });
  };

  const approvceInvoices = (invoiceIDs) => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.approveInvoices,
        token: user.token,
        invoice_ids: invoiceIDs,
      };
      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => {
          rej(err);
        }
      );
    });
  };

  const markInvoices = (invoiceIDs, status) => {
    return new Promise((res, rej) => {
      const data = {
        request: status
          ? API.request.markInvoicesAsPaid
          : API.request.markInvoicesAsNotPaid,
        token: user.token,
        invoice_ids: invoiceIDs.map((invoiceID) => ({
          invoice_id: invoiceID,
        })),
      };

      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => {
          rej(err);
        }
      );
    });
  };

  const approveUsersInvoices = (requestData) => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.approveUsersInvoices,
        token: user.token,
        ...requestData,
      };

      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => {
          rej(err);
        }
      );
    });
  };

  const markUsersInvoices = (requestData) => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.markUsersInvoices,
        token: user.token,
        ...requestData,
      };

      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => {
          rej(err);
        }
      );
    });
  };

  const updateInvoiceStatus = (statusData) => {
    return new Promise((res, rej) => {
      const data = {
        request: API.request.certifierUpdateInvoice,
        token: user.token,
        ...statusData,
      };

      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => {
          rej(err);
        }
      );
    });
  };

  const employeeInvoiceDetails = (invoice_id) => {
    const data = {
      request: API.request.certifierGetInvoiceData,
      token: user.token,
      invoice_id,
    };

    return new Promise((res, rej) => {
      sendRequest(
        data,
        (data) => {
          res(data);
        },
        (err) => {
          rej(err);
        },
        undefined,
        undefined,
        false
      );
    });
  };

  const provided = {
    data,
    setData,
    exchangeRate,
    saveInvoice,
    deleteInvoice,
    trips,
    myInvoices,
    invoiceStatuses,
    getInvoiceDetails,
    saveTrip,
    countries,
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

  const getMyTrips = () => {
    const data = {
      request: API.request.getMyTrips,
      token: user.token,
    };
    sendRequest(
      data,
      (data) => {
        setTrips(data.trips);
      },
      (err) => {
        setTrips([]);
      }
    );
  };

  const loadInvoice = () => {
    const data = {
      request: API.request.getMyInvoices,
      token: user.token,
      which_month: 0,
    };
    sendRequest(
      data,
      ({ invoices, invoice_statuses }) => {
        setInvoiceStatuses(invoice_statuses);
        const tempInvoice = [...myInvoices];
        tempInvoice[0] = invoices;
        sendRequest(
          { ...data, which_month: 1 },
          ({ invoices }) => {
            tempInvoice[1] = invoices;
            sendRequest(
              { ...data, which_month: 2 },
              ({ invoices }) => {
                tempInvoice[2] = invoices;
                setMyInvoices([...tempInvoice]);
              },
              (err) => {
                console.log(err);
              }
            );
          },
          (err) => {
            console.log(err);
          }
        );
      },
      (err) => {
        console.log(err);
      }
    );
  };

  const getInvoiceData = () => {
    const data = {
      request: API.request.getInfo4AddInvoice,
      token: user.token,
    };
    sendRequest(
      data,
      (data) => {
        setData(data);
      },
      (err) => {
        console.log(err);
      }
    );
  };

  const getCountries = () => {
    const data = {
      request: API.request.getCountriesWithCode,
      token: user.token,
    };
    sendRequest(
      data,
      (data) => {
        setCountries(data.countries);
      },
      (err) => console.log(err)
    );
  };

  const getExchangeRate = () => {
    axios
      .get("https://api.exchangerate-api.com/v4/latest/ILS")
      .then((res) => setExchangeRate(res.data.rates));
  };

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
  }, [user, version]);

  return (
    <dataContext.Provider value={provided}>{children}</dataContext.Provider>
  );
}

export default DataContext;
