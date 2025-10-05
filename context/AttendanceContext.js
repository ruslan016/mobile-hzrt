// contexts/AttendanceContext.js
// Attendance context (React Native):
// - Uses the shared api client (http) from api/API.js (Authorization is handled by interceptors).
// - Exposes a consistent API for attendance-related screens.
// - Fetches a role/business-driven configuration (exists/role/caps/ui) from /attendance/permission.

import { createContext, useContext, useEffect, useState } from "react";
import { http } from "../api/API";
import { useUser } from "./UserContext";

const attendanceContext = createContext();
export const useAttendace = () => useContext(attendanceContext);

const AttendanceContext = ({ children }) => {
  const { user } = useUser();

  // Extended config returned by the backend:
  // { exists: boolean, role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE', caps: {...}, ui: {...} }
  const [attendanceConfig, setAttendanceConfig] = useState({ exists: false });

  // Legacy boolean flag derived from the config
  const attendanceAvailable = !!attendanceConfig?.exists;

  // -------------------------------------------------
  // Config / Permissions
  // -------------------------------------------------
  const loadAttendanceConfig = async () => {
    try {
      // GET /api/attendance/permission → { exists, role, caps:{}, ui:{} }
      const { data } = await http.get("/attendance/permission");
      setAttendanceConfig(data || { exists: false });
    } catch (e) {
      console.log(e);
      setAttendanceConfig({ exists: false });
    }
  };

  // -------------------------------------------------
  // Queries (GET)
  // -------------------------------------------------
  const getMyAttendances = async (email = user?.email, lastId, currentDate) => {
    try {
      // Returns: { data: { attendances, isNext, grouped? }, summary }
      const {
        data: { data, summary },
      } = await http.get("/attendance", {
        params: { email, lastId, currentDate },
      });
      return { data, summary };
    } catch {
      // Safe fallback for UI
      return {
        data: { attendances: [], isNext: false },
        summary: { total: 0, attended: 0, late: 0, absent: 0, missing: 0 },
      };
    }
  };

  const checkIfAttendanceExists = async (email = user?.email, date) => {
    try {
      // GET /attendance/exists?email=&date=YYYY-MM-DD
      const { data } = await http.get("/attendance/exists", {
        params: { email, date },
      });
      return data.exists;
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  const getSubjects = async (email = user?.email) => {
    try {
      const { data } = await http.get("/attendance/subjects", { params: { email } });
      return data;
    } catch {
      return [];
    }
  };

  const getDeficiencies = async (email = user?.email) => {
    try {
      const { data } = await http.get("/attendance/deficiencies", { params: { email } });
      return data;
    } catch {
      return [];
    }
  };

  const getBusinessEmails = async () => {
    try {
      // Note: preserved "bussiness" path for compatibility
      const { data } = await http.get("/attendance/bussiness", {
        params: { email: user?.email },
      });
      return data;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getUnapprovedAttendances = async (email = user?.email, filtered = false) => {
    try {
      const { data } = await http.get("/attendance/unapproved", {
        params: { email, filtered },
      });
      return data;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getDeficiency = async (id) => {
    try {
      const { data } = await http.get("/attendance/deficiency", { params: { id } });
      return data;
    } catch (error) {
      console.log(error);
      return null;
    }
  };

  const getAllAttendances = async (email = user?.email, firstDay, lastDay) => {
    try {
      // CSV/Excel export as arraybuffer
      const res = await http.get("/attendance/invoices", {
        params: { email, firstDay, lastDay },
        responseType: "arraybuffer",
      });
      return res;
    } catch (error) {
      let message =
          error?.response?.data?.message || "משהו השתבש, יש לפנות למחלקת השכר.";
      if (error?.response?.status === 404) {
        message = "אין נתונים לתקופה זו.";
      }
      throw new Error(message);
    }
  };

  const getBusinessesNames = async () => {
    try {
      const { data } = await http.get("/attendance/businesses_names");
      return data;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  const getApprovedBusinesses = async () => {
    try {
      const { data } = await http.get("/attendance/approved");
      return data;
    } catch (error) {
      console.log(error);
      return [];
    }
  };

  // -------------------------------------------------
  // Mutations (POST/PUT/DELETE)
  // -------------------------------------------------
  const submitAttendance = async (
      start,
      end,
      locationStart,
      locationEnd,
      email = user?.email,
      editedStart = false,
      editedEnd = false,
      eventType = 0,
      manual = true
  ) => {
    try {
      const { data } = await http.post("/attendance/new", {
        email,
        start,
        end,
        locationStart,
        locationEnd,
        editedStart,
        editedEnd,
        eventType,
        manual,
      });
      return data;
    } catch (error) {
      console.log(error);
      return;
    }
  };

  const createSubject = async (details, representative, deadline, email = user?.email) => {
    try {
      const { data } = await http.post("/attendance/subject", {
        email,
        details,
        representative,
        deadline,
      });
      return data;
    } catch {
      return [];
    }
  };

  const editAttendance = (id, start, end, editedStart, editedEnd) => {
    return http.put("/attendance/edit", { id, start, end, editedStart, editedEnd });
  };

  const AddAttendanceNotes = (id, notes) => {
    return http.post("/attendance/notes", { id, notes });
  };

  const createDeficiency = async (
      from,
      to,
      notes,
      type,
      email = user?.email,
      document,
      ID
  ) => {
    // Build multipart form-data (RN style)
    const formData = new FormData();
    formData.append("email", email);
    formData.append("from", from);
    formData.append("to", to);
    formData.append("notes", notes);
    formData.append("type", type);
    if (ID) formData.append("id", ID);

    if (document?.length > 0) {
      document.forEach((file) => {
        if (typeof file === "string") return;
        const fileData = file?.assets?.[0];
        if (!fileData) return;
        formData.append("file", {
          uri: fileData.uri,
          type: fileData.mimeType,
          name: fileData.name,
        });
      });
    }

    // Axios will handle boundary and Content-Type for FormData automatically
    return http.post("/attendance/deficiency", formData);
  };

  const uploadDeficiencyMissingFile = (formData) => {
    // Generic helper for uploading an additional missing file
    return http.post("/attendance/deficiency", formData);
  };

  const deleteDeficiency = (id) => {
    return http.delete("/attendance/deficiency", { data: { id } });
  };

  const changeApprovalStatus = (id, status, approvalNotes, eventType) => {
    // Manager/Admin only (server validates capabilities)
    return http.post("/attendance/approve", {
      id,
      approved: status,
      approvedBy: user?.email,
      approvalNotes,
      eventType,
    });
  };

  const addApprovedBusiness = (business) => {
    // Admin only (server validates capabilities)
    return http.post("/attendance/approved", { business });
  };

  const removeApprovedBusiness = (business) => {
    // Admin only (server validates capabilities)
    return http.delete("/attendance/approved", { data: { business } });
  };

  // -------------------------------------------------
  // Boot: fetch config once the user token is present
  // -------------------------------------------------
  useEffect(() => {
    if (user?.token) loadAttendanceConfig();
  }, [user?.token]);

  // -------------------------------------------------
  // Value exposed to the app
  // -------------------------------------------------
  const provided = {
    // Config and simple availability flag
    attendanceAvailable,
    attendanceConfig,

    // Queries
    getMyAttendances,
    checkIfAttendanceExists,
    getSubjects,
    getDeficiencies,
    getBusinessEmails,
    getUnapprovedAttendances,
    getDeficiency,
    getAllAttendances,
    getBusinessesNames,
    getApprovedBusinesses,

    // Mutations
    submitAttendance,
    createSubject,
    editAttendance,
    AddAttendanceNotes,
    createDeficiency,
    uploadDeficiencyMissingFile,
    deleteDeficiency,
    changeApprovalStatus,
    addApprovedBusiness,
    removeApprovedBusiness,
  };

  return (
      <attendanceContext.Provider value={provided}>
        {children}
      </attendanceContext.Provider>
  );
};

export default AttendanceContext;
