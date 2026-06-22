import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Entry, searchEntries } from '@/lib/database';
import { LevelBar } from '@/components/LevelSelector';
import { TypeBadge } from '@/components/TypeBadge';

type Screen = 'main' | 'add' | 'edit' | 'search';

function EntryCard({ entry, onEdit }: { entry: Entry; onEdit: (id: number) => void }) {
  return (
    <Pressable
      onPress={() => onEdit(entry.id)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: 0.5,
        borderBottomColor: '#E3E3E0',
        backgroundColor: '#F9F9F6',
      }}
    >
      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <TypeBadge type={entry.type} />
          <Text
            style={{ fontSize: 16, fontWeight: '700', color: '#2C2C2C' }}
            numberOfLines={1}
          >
            {entry.content}
          </Text>
        </View>
        <Text style={{ fontSize: 13, color: '#666' }} numberOfLines={1}>
          {entry.translation}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <Text style={{ fontSize: 11, color: '#2E5C50', fontWeight: '600' }}>
          Lv.{entry.level}
        </Text>
        <LevelBar level={entry.level} />
      </View>
    </Pressable>
  );
}

export default function SearchPage({ onNavigate, onGoBack }: { onNavigate: (screen: Screen, params?: { id?: number }) => void; onGoBack: () => void }) {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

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
    <View style={{ flex: 1, backgroundColor: '#F9F9F6' }}>
      <View
        style={{
          paddingTop: 56,
          paddingHorizontal: 16,
          paddingBottom: 10,
          borderBottomWidth: 0.5,
          borderBottomColor: '#E3E3E0',
          gap: 10,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            onPress={onGoBack}
            style={{ padding: 4 }}
          >
            <Ionicons name="arrow-back" size={22} color="#2C2C2C" />
          </Pressable>
          <Text style={{ fontSize: 17, fontWeight: '700', color: '#2C2C2C' }}>搜索</Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#EFEFEA',
            paddingHorizontal: 12,
            paddingVertical: 10,
            gap: 8,
          }}
        >
          <Ionicons name="search" size={16} color="#999" />
          <TextInput
            value={keyword}
            onChangeText={handleSearch}
            placeholder="搜索原始内容或翻译…"
            placeholderTextColor="#BBB"
            autoFocus
            style={{ flex: 1, fontSize: 15, color: '#2C2C2C' }}
          />
          {keyword.length > 0 && (
            <Pressable onPress={() => handleSearch('')}>
              <Ionicons name="close" size={16} color="#999" />
            </Pressable>
          )}
        </View>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color="#2E5C50" />
        </View>
      ) : searched && results.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 }}>
          <Ionicons name="search" size={28} color="#ccc" />
          <Text style={{ fontSize: 15, color: '#999' }}>未找到匹配内容</Text>
          <Text style={{ fontSize: 12, color: '#bbb' }}>尝试换个关键字</Text>
        </View>
      ) : !searched ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 6 }}>
          <Ionicons name="pencil" size={28} color="#ccc" />
          <Text style={{ fontSize: 14, color: '#bbb' }}>输入关键字开始搜索</Text>
        </View>
      ) : (
        <>
          <Text
            style={{
              paddingHorizontal: 20,
              paddingTop: 10,
              paddingBottom: 4,
              fontSize: 12,
              color: '#999',
            }}
          >
            找到 {results.length} 条结果
          </Text>
          <FlatList
            data={results}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <EntryCard entry={item} onEdit={(id) => onNavigate('edit', { id })} />}
            contentInsetAdjustmentBehavior="automatic"
            keyboardShouldPersistTaps="handled"
          />
        </>
      )}
    </View>
  );
}