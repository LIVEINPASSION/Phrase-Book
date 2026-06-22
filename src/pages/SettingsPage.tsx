import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { getTheme } from '@/lib/theme';
import { t, setLanguage, getLanguage } from '@/lib/i18n';

type Screen = 'main' | 'add' | 'edit' | 'search' | 'settings';

export default function SettingsPage({ onNavigate, onGoBack }: { onNavigate: (screen: Screen) => void; onGoBack: () => void }) {
  const theme = getTheme();
  const currentLanguage = getLanguage();

  const handleSetLanguage = (lang: 'zh' | 'en') => {
    setLanguage(lang);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: theme.background,
        }}
      >
        <Pressable
          onPress={onGoBack}
          style={{ padding: 4 }}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>
        <Text style={{ fontSize: 18, fontWeight: '700', color: theme.text }}>{t('settings')}</Text>
        <View style={{ width: 30 }} />
      </View>

      <View style={{ padding: 20, gap: 24 }}>
        <View style={{ gap: 12 }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: theme.text }}>{t('interfaceLanguage')}</Text>
          <View style={{ gap: 10 }}>
            <Pressable
              onPress={() => handleSetLanguage('zh')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 20,
                paddingVertical: 16,
                borderRadius: 12,
                backgroundColor: currentLanguage === 'zh' ? theme.accent : theme.card,
                borderWidth: 2,
                borderColor: currentLanguage === 'zh' ? theme.accent : theme.border,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: currentLanguage === 'zh' ? theme.buttonText : theme.text,
                }}
              >
                {t('chinese')}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleSetLanguage('en')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 20,
                paddingVertical: 16,
                borderRadius: 12,
                backgroundColor: currentLanguage === 'en' ? theme.accent : theme.card,
                borderWidth: 2,
                borderColor: currentLanguage === 'en' ? theme.accent : theme.border,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: currentLanguage === 'en' ? theme.buttonText : theme.text,
                }}
              >
                {t('english')}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={{ height: 1, backgroundColor: theme.border }} />

        <View style={{ gap: 12 }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: theme.text }}>{t('about')}</Text>
          <View style={{ gap: 8 }}>
            <Pressable
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 16,
                borderRadius: 12,
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Ionicons name="information-circle" size={20} color={theme.accent} />
                <Text style={{ fontSize: 15, fontWeight: '600', color: theme.text }}>{t('version')}</Text>
              </View>
              <Text style={{ fontSize: 14, color: theme.textTertiary }}>v0.2.0</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}