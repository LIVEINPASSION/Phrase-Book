import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Entry, getEntryById, LANGUAGES, LanguageCode, updateEntry, deleteEntry } from '@/lib/database';
import { getTheme } from '@/lib/theme';
import { t } from '@/lib/i18n';

export default function EditEntry({ id, onGoBack }: { id: number | undefined; onGoBack: () => void }) {
  const [entry, setEntry] = useState<Entry | null>(null);
  const [content, setContent] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [translation, setTranslation] = useState('');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [level, setLevel] = useState(1);
  const [type, setType] = useState<Entry['type']>('word');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const theme = getTheme();

  const loadEntry = useCallback(async () => {
    if (!id) return;
    const data = await getEntryById(id);
    if (data) {
      setEntry(data);
      setContent(data.content);
      setPhonetic(data.phonetic || '');
      setTranslation(data.translation);
      setLanguage((data.language as LanguageCode) || 'en');
      setLevel(data.level);
      setType(data.type);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadEntry();
  }, [loadEntry]);

  const handleSave = async () => {
    if (!content.trim() || !translation.trim()) {
      setError(t('errorRequired'));
      return;
    }
    setError('');
    setSaving(true);
    try {
      await updateEntry(id!, content.trim(), phonetic.trim(), translation.trim(), language, level, type);
      onGoBack();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(t('deleteConfirm'), t('deleteConfirmMessage', { content: entry?.content }), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: async () => {
        await deleteEntry(id!);
        onGoBack();
      }},
    ]);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  if (!entry) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <Text style={{ color: theme.textTertiary }}>{t('noItems')}</Text>
      </View>
    );
  }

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
        <Text style={{ fontSize: 18, fontWeight: '600', color: theme.text }}>{t('editPhrase')}</Text>
        <View style={{ width: 30 }} />
      </View>

      <KeyboardAvoidingView
        behavior={process.env.EXPO_OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ padding: 24, gap: 24, paddingBottom: 100 }}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        >
          {error ? (
            <Text style={{ fontSize: 13, color: '#DC2626' }}>{error}</Text>
          ) : null}

          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 12, color: theme.textTertiary, fontWeight: '600', letterSpacing: 0.8 }}>
              {t('language')}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {LANGUAGES.map((lang) => (
                <Pressable
                  key={lang.code}
                  onPress={() => setLanguage(lang.code)}
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                    paddingHorizontal: 10,
                    paddingVertical: 12,
                    borderRadius: 10,
                    backgroundColor: language === lang.code ? theme.accent : theme.card,
                    borderWidth: 1,
                    borderColor: language === lang.code ? theme.accent : theme.border,
                  }}
                >
                  <Text style={{ fontSize: 15 }}>{lang.flag}</Text>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '600',
                      color: language === lang.code ? theme.buttonText : theme.text,
                    }}
                  >
                    {lang.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 12, color: theme.textTertiary, fontWeight: '600', letterSpacing: 0.8 }}>
              {t('content')}
            </Text>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder={t('contentPlaceholder')}
              placeholderTextColor={theme.placeholder}
              multiline
              style={{
                fontSize: 16,
                color: theme.text,
                backgroundColor: theme.card,
                borderRadius: 12,
                padding: 16,
                borderWidth: 1,
                borderColor: content ? theme.accent : theme.border,
                minHeight: 56,
              }}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 12, color: theme.textTertiary, fontWeight: '600', letterSpacing: 0.8 }}>
              {t('phonetic')}
            </Text>
            <TextInput
              value={phonetic}
              onChangeText={setPhonetic}
              placeholder={t('phoneticPlaceholder')}
              placeholderTextColor={theme.placeholder}
              style={{
                fontSize: 16,
                color: theme.text,
                backgroundColor: theme.card,
                borderRadius: 12,
                padding: 16,
                borderWidth: 1,
                borderColor: phonetic ? theme.accent : theme.border,
              }}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 12, color: theme.textTertiary, fontWeight: '600', letterSpacing: 0.8 }}>
              {t('translation')}
            </Text>
            <TextInput
              value={translation}
              onChangeText={setTranslation}
              placeholder={t('translationPlaceholder')}
              placeholderTextColor={theme.placeholder}
              multiline
              style={{
                fontSize: 16,
                color: theme.text,
                backgroundColor: theme.card,
                borderRadius: 12,
                padding: 16,
                borderWidth: 1,
                borderColor: translation ? theme.accent : theme.border,
                minHeight: 56,
              }}
            />
          </View>

          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 12, color: theme.textTertiary, fontWeight: '600', letterSpacing: 0.8 }}>
              {t('type')}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['word', 'sentence'] as Entry['type'][]).map((entryType) => (
                <Pressable
                  key={entryType}
                  onPress={() => setType(entryType)}
                  style={{
                    flex: 1,
                    paddingHorizontal: 20,
                    paddingVertical: 14,
                    borderRadius: 12,
                    backgroundColor: type === entryType ? theme.accent : theme.card,
                    borderWidth: 1,
                    borderColor: type === entryType ? theme.accent : theme.border,
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: '600',
                      color: type === entryType ? theme.buttonText : theme.text,
                    }}
                  >
                    {entryType === 'word' ? t('word') : t('sentence')}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 12, color: theme.textTertiary, fontWeight: '600', letterSpacing: 0.8 }}>
              {t('level')}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable
                  key={n}
                  onPress={() => setLevel(n)}
                  style={{
                    flex: 1,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: level === n ? theme.accent : theme.card,
                    borderWidth: 1,
                    borderColor: level === n ? theme.accent : theme.border,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: '600',
                      color: level === n ? theme.buttonText : theme.text,
                    }}
                  >
                    {n}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={{ fontSize: 12, color: theme.textTertiary }}>{t('levelHint')}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={{ paddingHorizontal: 24, paddingVertical: 16, paddingBottom: 32, backgroundColor: theme.background }}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pressable
            onPress={handleDelete}
            style={{
              flex: 1,
              paddingVertical: 14,
              backgroundColor: '#EF4444',
              borderRadius: 20,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#FFFFFF', textAlign: 'center' }}>{t('delete')}</Text>
          </Pressable>
          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={{
              flex: 1,
              paddingVertical: 14,
              backgroundColor: theme.accent,
              borderRadius: 20,
              opacity: saving ? 0.6 : 1,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600', color: theme.buttonText, textAlign: 'center' }}>
              {saving ? t('saving') : t('save')}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}