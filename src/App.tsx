import { useState, useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { getNavigationState, subscribe, navigate, goBack } from '@/lib/navigation';
import { getTheme } from '@/lib/theme';
import { subscribeToLanguage } from '@/lib/i18n';
import MainList from '@/pages/MainList';
import AddEntry from '@/pages/AddEntry';
import EditEntry from '@/pages/EditEntry';
import SearchPage from '@/pages/SearchPage';
import SettingsPage from '@/pages/SettingsPage';

const theme = getTheme();

export default function App() {
  const [navState, setNavState] = useState(getNavigationState());
  const [, forceUpdate] = useState({});
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const unsubscribeNav = subscribe(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 80,
        useNativeDriver: true,
      }).start(() => {
        setNavState(getNavigationState());
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }).start();
      });
    });
    const unsubscribeLang = subscribeToLanguage(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 80,
        useNativeDriver: true,
      }).start(() => {
        forceUpdate({});
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }).start();
      });
    });
    return () => {
      unsubscribeNav();
      unsubscribeLang();
    };
  }, [fadeAnim]);

  const { screen, params } = navState;

  const handleNavigate = (target: typeof screen, p?: { id?: number }) => {
    navigate(target, p);
  };

  const handleGoBack = () => {
    goBack();
  };

  const renderScreen = () => {
    switch (screen) {
      case 'main':
        return <MainList onNavigate={handleNavigate} />;
      case 'add':
        return <AddEntry onGoBack={handleGoBack} />;
      case 'edit':
        return <EditEntry id={params?.id} onGoBack={handleGoBack} />;
      case 'search':
        return <SearchPage onNavigate={handleNavigate} onGoBack={handleGoBack} />;
      case 'settings':
        return <SettingsPage onNavigate={handleNavigate} onGoBack={handleGoBack} />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        <StatusBar style="dark" />
        <Animated.View
          style={{
            flex: 1,
            opacity: fadeAnim,
            transform: [
              {
                translateX: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
            ],
          }}
        >
          {renderScreen()}
        </Animated.View>
      </View>
    </SafeAreaProvider>
  );
}