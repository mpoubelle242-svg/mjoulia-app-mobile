import React, { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import AppNavigator from './src/navigation/AppNavigator';
import { store, persistor } from './src/store';
import { loadStoredAuth } from './src/store/authSlice';

function AppContent() {
  const dispatch = useDispatch();

  useEffect(() => {
    // Charger l'authentification stockée au démarrage
    dispatch(loadStoredAuth());
  }, [dispatch]);

  return <AppNavigator />;
}

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppContent />
      </PersistGate>
    </Provider>
  );
}