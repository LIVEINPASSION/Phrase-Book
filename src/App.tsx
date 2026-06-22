import { useState, useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { getNavigationState, subscribe, navigate, goBack } from '@/lib/navigation';
import MainList from '@/pages/MainList';
import AddEntry from '@/pages/AddEntry';
import EditEntry from '@/pages/EditEntry';
import SearchPage from '@/pages/SearchPage';

export default function App() {
  const [navState, setNavState] = useState(getNavigationState());

  useEffect(() => {
    const unsubscribe = subscribe(() => {
      setNavState(getNavigationState());
    });
    return unsubscribe;
  }, []);

  const { screen, params } = navState;

  const handleNavigate = useCallback((target: typeof screen, p?: { id?: number }) => {
    navigate(target, p);
  }, []);

  const handleGoBack = useCallback(() => {
    goBack();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#F9F9F6' }}>
      <StatusBar style="dark" />
      {screen === 'main' && <MainList onNavigate={handleNavigate} />}
      {screen === 'add' && <AddEntry onGoBack={handleGoBack} />}
      {screen === 'edit' && <EditEntry id={params?.id} onGoBack={handleGoBack} />}
      {screen === 'search' && <SearchPage onNavigate={handleNavigate} onGoBack={handleGoBack} />}
    </View>
  );
}
