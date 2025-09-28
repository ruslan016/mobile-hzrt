import React, { useEffect, useRef } from "react";
import { WebView } from "react-native-webview";
import { useModal } from "../context/ModalContext";

const WebViewer = ({ uri, injectJS = "()=>{}" }) => {
  const webviewRef = useRef(null);
  const { setLoading } = useModal();

  const handleNavigation = (navigationEvent) => {
    // check for the link to block
    if (navigationEvent.url.startsWith(navigationEvent.url)) {
      // Returning false will block the navigation
      return false;
    }
    return true;
  };

  const handleLoadEnd = () => {
    setLoading(false);
    webviewRef.current.injectJavaScript(injectJS);
  };

  return (
    <WebView
      ref={webviewRef}
      onLoadEnd={handleLoadEnd}
      onLoadStart={() => setLoading(true)}
      onShouldStartLoadWithRequest={handleNavigation}
      source={{ uri }}
    />
  );
};

export default WebViewer;
