import { useCallback, useState, useEffect } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { deleteEntry, Entry, getAllEntries, LANGUAGES, LanguageCode } from '@/lib/database';
import { getTheme } from '@/lib/theme';
import { t } from '@/lib/i18n';

type Screen = 'main' | 'add' | 'edit' | 'search' | 'settings';

function getLanguage(code: LanguageCode) {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}

function EntryCard({
  entry,
  onDelete,
  onEdit,
}: {
  entry: Entry;
  onDelete: (id: number) => void;
  onEdit: (id: number) => void;
}) {
  const theme = getTheme();
  const language = getLanguage(entry.language);

  const handleDelete = () => {
    Alert.alert(t('deleteConfirm'), t('deleteConfirmMessage', { content: entry.content }), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: () => onDelete(entry.id) },
    ]);
  };

  return (
    <Pressable
      onPress={() => onEdit(entry.id)}
      onLongPress={handleDelete}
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

export default function MainList({ onNavigate }: { onNavigate: (screen: Screen, params?: { id?: number }) => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const theme = getTheme();

  const loadData = useCallback(async () => {
    try {
      const data = await getAllEntries();
      setEntries(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = useCallback(async (id: number) => {
    await deleteEntry(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        style={{
          paddingTop: 56,
          paddingHorizontal: 20,
          paddingBottom: 16,
          backgroundColor: theme.background,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ fontSize: 28, fontWeight: '800', color: theme.text }}>{t('list')}</Text>
            <Text style={{ fontSize: 12, color: theme.textTertiary, marginTop: 2 }}>
              {t('totalItems', { count: entries.length })}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Pressable
              onPress={() => onNavigate('settings')}
              style={{ padding: 8 }}
            >
              <Ionicons name="settings" size={22} color={theme.text} />
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => onNavigate('search')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#EFEFEA',
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 10,
            marginTop: 16,
            gap: 8,
          }}
        >
          <Ionicons name="search" size={16} color={theme.textTertiary} />
          <Text style={{ fontSize: 15, color: theme.textTertiary }}>{t('searchPlaceholder')}</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color={theme.accent} />
        </View>
      ) : entries.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 }}>
          <Ionicons name="book" size={40} color={theme.textTertiary} />
          <Text style={{ fontSize: 16, color: theme.textTertiary }}>{t('noItems')}</Text>
          <Text style={{ fontSize: 13, color: theme.textTertiary }}>{t('noItemsHint')}</Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <EntryCard entry={item} onDelete={handleDelete} onEdit={(id) => onNavigate('edit', { id })} />
          )}
          contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 8, gap: 8 }}
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[theme.accent]} />
          }
        />
      )}

      <Pressable
        onPress={() => onNavigate('add')}
        style={{
          position: 'absolute',
          bottom: 32,
          left: '50%',
          transform: [{ translateX: -28 }],
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: theme.accent,
          justifyContent: 'center',
          alignItems: 'center',
          shadowColor: theme.accent,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        }}
      >
        <Ionicons name="add" size={28} color={theme.buttonText} />
      </Pressable>
    </View>
  );
}