import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Entry, LANGUAGES, LanguageCode, searchEntries } from '@/lib/database';
import { getTheme } from '@/lib/theme';
import { t } from '@/lib/i18n';

type Screen = 'main' | 'add' | 'edit' | 'search';

function getLanguage(code: LanguageCode) {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}

function EntryCard({ entry, onEdit }: { entry: Entry; onEdit: (id: number) => void }) {
  const theme = getTheme();
  const language = getLanguage(entry.language);

  return (
    <Pressable
      onPress={() => onEdit(entry.id)}
      style={{
        backgroundColor: theme.card,
        borderRadius: 12,
        padding: 16,
        borderWidth: 0.5,
        borderColor: theme.border,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
        <Text style={{ fontSize: 20 }}>{language.flag}</Text>
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={{ fontSize: 17, fontWeight: '600', color: theme.text }}
            numberOfLines={1}
          >
            {entry.content}
          </Text>
          {entry.phonetic ? (
            <Text style={{ fontSize: 12, color: theme.textTertiary }}>
              /{entry.phonetic}/
            </Text>
          ) : null}
          <Text
            style={{ fontSize: 13, color: theme.textSecondary }}
            numberOfLines={2}
          >
            {entry.translation}
          </Text>
        </View>
        <View style={{ width: 60, flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 3 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <View
                key={n}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: n <= entry.level ? theme.accent : theme.border,
                }}
              />
            ))}
          </View>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '600',
              color: theme.accent,
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 4,
              backgroundColor: theme.accent + '15',
            }}
          >
            {t(entry.type === 'word' ? 'word' : 'sentence')}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function SearchPage({ onNavigate, onGoBack }: { onNavigate: (screen: Screen, params?: { id?: number }) => void; onGoBack: () => void }) {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const theme = getTheme();

  const handleSearch = useCallback(async (text: string) => {
    setKeyword(text);
    if (!text.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    try {
      const data = await searchEntries(text.trim());
      setResults(data);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 12,
          backgroundColor: theme.background,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            onPress={onGoBack}
            style={{ padding: 4 }}
          >
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </Pressable>
          <Text style={{ fontSize: 20, fontWeight: '700', color: theme.text }}>{t('searchTitle')}</Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.card,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 12,
            marginTop: 16,
            gap: 8,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <Ionicons name="search" size={18} color={theme.textTertiary} />
          <TextInput
            value={keyword}
            onChangeText={handleSearch}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor={theme.placeholder}
            autoFocus
            style={{ flex: 1, fontSize: 16, color: theme.text }}
          />
          {keyword.length > 0 && (
            <Pressable onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={18} color={theme.textTertiary} />
            </Pressable>
          )}
        </View>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color={theme.accent} />
        </View>
      ) : searched && results.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 }}>
          <Ionicons name="search" size={40} color={theme.textTertiary} />
          <Text style={{ fontSize: 16, color: theme.textTertiary }}>{t('noResults')}</Text>
          <Text style={{ fontSize: 13, color: theme.textTertiary }}>{t('noResultsHint')}</Text>
        </View>
      ) : !searched ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 6 }}>
          <Ionicons name="pencil" size={40} color={theme.textTertiary} />
          <Text style={{ fontSize: 14, color: theme.textTertiary }}>{t('startSearch')}</Text>
        </View>
      ) : (
        <>
          <Text
            style={{
              paddingHorizontal: 20,
              paddingTop: 10,
              paddingBottom: 4,
              fontSize: 12,
              color: theme.textTertiary,
            }}
          >
            {t('searchResults', { count: results.length })}
          </Text>
          <FlatList
            data={results}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <EntryCard entry={item} onEdit={(id) => onNavigate('edit', { id })} />}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 12 }}
            contentInsetAdjustmentBehavior="automatic"
            keyboardShouldPersistTaps="handled"
          />
        </>
      )}
    </SafeAreaView>
  );
}