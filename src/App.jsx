import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext.jsx';
import LoginScreen from './components/LoginScreen.jsx';
import AppShell from './components/AppShell.jsx';
import BackendBanner from './components/BackendBanner.jsx';

function Inner() {
  const { currentUser } = useApp();
  return (
    <>
      {!currentUser ? <LoginScreen /> : <AppShell />}
      <BackendBanner />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Inner />
    </AppProvider>
  );
}
