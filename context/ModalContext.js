import React, { useState, createContext, useContext, useEffect } from "react";
import LoadingScreen from "../screens/LoadingScreen";

const modalContext = createContext();
export const useModal = () => useContext(modalContext);

function ModalContext({ children }) {
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState();
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState(0);

  const [showSubModal, setShowSubModal] = useState(false);
  const [subModalContent, setSubModalContent] = useState();

  const closeModal = () => {
    setShowModal(false);
    setModalContent();
    setModalType(0);
  };

  const closeSubModal = () => {
    setShowSubModal(false);
    setSubModalContent();
  };

  const provided = {
    showModal,
    setShowModal,
    modalContent,
    setModalContent,
    setLoading,
    modalType,
    setModalType,
    closeModal,
    showSubModal,
    setShowSubModal,
    subModalContent,
    setSubModalContent,
    closeSubModal,
    loading,
  };

  useEffect(() => {
    let timer;

    if (loading) {
      setModalContent(<LoadingScreen />);
      setShowModal(true);
    } else {
      // Set a timeout to delay the state change
      timer = setTimeout(() => {
        setShowSubModal(false);
        setShowModal(false);
      }, 1000); // Delay of 0.5 seconds
    }

    // Cleanup function
    return () => {
      if (timer) {
        clearTimeout(timer); // Clear the timeout if the component unmounts
      }
    };
  }, [loading]);

  return (
    <modalContext.Provider value={provided}>{children}</modalContext.Provider>
  );
}

export default ModalContext;
