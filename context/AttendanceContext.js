import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "./UserContext";

const BASE_URL = "https://hzrit.easetech.info/api";
// const BASE_URL = "http://192.168.1.240:8840/api";

const attendanceContext = createContext();
export const useAttendace = () => useContext(attendanceContext);

const AttendanceContext = ({ children }) => {
  const { user } = useUser();

  const [attendanceAvailable, setAttendanceAvailable] = useState(false);

  const getMyAttendances = async (email = user.email, lastId, currentDate) => {
    try {
      const {
        data: { data, summary },
      } = await axios.get(`${BASE_URL}/attendance`, {
        params: {
          email,
          lastId,
          currentDate,
        },
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      return { data, summary };
    } catch (error) {
      return {
        data: {
          attendances: [],
          isNext: false,
        },
        summary: {
          total: 0,
          attended: 0,
          late: 0,
          absent: 0,
          missing: 0,
        },
      };
    }
  };

  const checkIfAttendanceExists = async (email = user.email, date) => {
    try {
      const { data } = await axios.get(`${BASE_URL}/attendance/exists`, {
        params: {
          email,
          date,
        },
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      return data.exists;
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  const submitAttendance = async (
    start,
    end,
    locationStart,
    locationEnd,
    email = user.email,
    editedStart = false,
    editedEnd = false,
    eventType = 0,
    manual = true
  ) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL}/attendance/new`,
        {
          email,
          start,
          end,
          locationStart,
          locationEnd,
          editedStart,
          editedEnd,
          eventType,
          manual,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      return data;
    } catch (error) {
      console.log(error);
      return;
    }
  };

  const getSubjects = async (email = user.email) => {
    try {
      const { data } = await axios.get(`${BASE_URL}/attendance/subjects`, {
        params: {
          email,
        },
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      return data;
    } catch (error) {
      return [];
    }
  };

  const createSubject = async (
    details,
    representative,
    deadline,
    email = user.email
  ) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL}/attendance/subject`,
        {
          email,
          details,
          representative,
          deadline,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      return data;
    } catch (error) {
      return [];
    }
  };

  const editAttendance = (id, start, end, editedStart, editedEnd) => {
    return axios.put(
      `${BASE_URL}/attendance/edit`,
      {
        id,
        start,
        end,
        editedStart,
        editedEnd,
      },
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );
  };

  const AddAttendanceNotes = (id, notes) => {
    return axios.post(
      `${BASE_URL}/attendance/notes`,
      {
        id,
        notes,
      },
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );
  };

  const getDeficiencies = async (email = user.email) => {
    try {
      const { data } = await axios.get(`${BASE_URL}/attendance/deficiencies`, {
        params: {
          email,
        },
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      return data;
    } catch (error) {
      return [];
    }
  };

  const createDeficiency = async (
    from,
    to,
    notes,
    type,
    email = user.email,
    document,
    ID
  ) => {
    const formData = new FormData();
    formData.append("email", email);
    formData.append("from", from);
    formData.append("to", to);
    formData.append("notes", notes);
    formData.append("type", type);
    if (ID) formData.append("id", ID);

    if (document.length > 0) {
      document.forEach((file) => {
        if (typeof file === "string") return;
        const fileData = file.assets[0];
        formData.append("file", {
          uri: fileData.uri,
          type: fileData.mimeType,
          name: fileData.name,
        });
      });
    }

    return axios.post(`${BASE_URL}/attendance/deficiency`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${user.token}`,
      },
    });
  };

  const deleteDeficiency = (id) => {
    return axios.delete(`${BASE_URL}/attendance/deficiency`, {
      data: { id },
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    });
  };

  const getBusinessEmails = async () => {
    try {
      const { data } = await axios.get(`${BASE_URL}/attendance/bussiness`, {
        params: {
          email: user.email,
        },
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      return data;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getUnapprovedAttendances = async (
    email = user.email,
    filtered = false
  ) => {
    try {
      const { data } = await axios.get(`${BASE_URL}/attendance/unapproved`, {
        params: {
          email,
          filtered,
        },
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      return data;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const changeApprovalStatus = (id, status, approvalNotes, eventType) => {
    return axios.post(
      `${BASE_URL}/attendance/approve`,
      {
        id,
        approved: status,
        approvedBy: user.email,
        approvalNotes: approvalNotes,
        eventType,
      },
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );
  };

  const uploadDeficiencyMissingFile = (formData) => {
    return axios.post(`${BASE_URL}/attendance/deficiency`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${user.token}`,
      },
    });
  };

  const getDeficiency = async (id) => {
    try {
      const { data } = await axios.get(`${BASE_URL}/attendance/deficiency`, {
        params: {
          id,
        },
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      return data;
    } catch (error) {
      console.log(error);
      return null;
    }
  };

  const getAllAttendances = async (email = user.email, firstDay, lastDay) => {
    try {
      const res = await axios.get(`${BASE_URL}/attendance/invoices`, {
        params: {
          email,
          firstDay,
          lastDay,
        },
        responseType: "arraybuffer",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      return res;
    } catch (error) {
      //get error status code
      let message =
        error?.response?.data?.message || "משהו השתבש, יש לפנות למחלקת השכר.";
      if (error.response.status === 404) {
        message = "אין נתונים לתקופה זו.";
      }
      throw new Error(message);
    }
  };

  const getBusinessesNames = async () => {
    try {
      const { data } = await axios.get(
        `${BASE_URL}/attendance/businesses_names`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      return data;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getApprovedBusinesses = async () => {
    try {
      const { data } = await axios.get(`${BASE_URL}/attendance/approved`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      return data;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const addApprovedBusiness = (business) => {
    return axios.post(
      `${BASE_URL}/attendance/approved`,
      {
        business,
      },
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );
  };

  const removeApprovedBusiness = (business) => {
    return axios.delete(`${BASE_URL}/attendance/approved`, {
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
      data: {
        business,
      },
    });
  };

  const doesHaveAttendancePermission = async () => {
    try {
      const {
        data: { exists },
      } = await axios.get(`${BASE_URL}/attendance/permission`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      return exists;
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  const provided = {
    getSubjects,
    createSubject,
    getMyAttendances,
    submitAttendance,
    editAttendance,
    getDeficiencies,
    createDeficiency,
    deleteDeficiency,
    getBusinessEmails,
    AddAttendanceNotes,
    checkIfAttendanceExists,
    getUnapprovedAttendances,
    changeApprovalStatus,
    uploadDeficiencyMissingFile,
    getDeficiency,
    getAllAttendances,
    getBusinessesNames,
    getApprovedBusinesses,
    addApprovedBusiness,
    removeApprovedBusiness,
    attendanceAvailable,
  };

  useEffect(() => {
    const checkPermission = async () => {
      const permission = await doesHaveAttendancePermission();
      setAttendanceAvailable(permission);
    };

    if (user?.token) checkPermission();
  }, [user]);

  return (
    <attendanceContext.Provider value={provided}>
      {children}
    </attendanceContext.Provider>
  );
};

export default AttendanceContext;
