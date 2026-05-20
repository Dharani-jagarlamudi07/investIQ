import React, { createContext, useContext, useState } from 'react';

const VideoContext = createContext();

export const VideoProvider = ({ children }) => {
  const [globalVideoUrl, setGlobalVideoUrl] = useState(null);
  const [globalVideoName, setGlobalVideoName] = useState(null);
  const [reconstructionReport, setReconstructionReport] = useState(null);
  const [cctvReport, setCctvReport] = useState(null);

  const updateGlobalVideo = (url, name) => {
    setGlobalVideoUrl(url);
    setGlobalVideoName(name);
  };

  const updateReport = (report) => {
    setReconstructionReport(report);
  };

  const updateCctvReport = (report) => {
    setCctvReport(report);
  };

  const clearGlobalData = () => {
    setGlobalVideoUrl(null);
    setGlobalVideoName(null);
    setReconstructionReport(null);
    setCctvReport(null);
  };

  return (
    <VideoContext.Provider value={{ 
      globalVideoUrl, 
      globalVideoName, 
      reconstructionReport,
      cctvReport,
      updateGlobalVideo, 
      updateReport,
      updateCctvReport,
      clearGlobalData 
    }}>
      {children}
    </VideoContext.Provider>
  );
};

export const useVideo = () => {
  const context = useContext(VideoContext);
  if (!context) {
    throw new Error('useVideo must be used within a VideoProvider');
  }
  return context;
};
