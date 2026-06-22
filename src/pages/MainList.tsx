import { useCallback, useState, useEffect } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { deleteEntry, Entry, getAllEntries } from '@/lib/database';
import { LevelBar } from '@/components/LevelSelector';
import { TypeBadge } from '@/components/TypeBadge';

type Screen = 'main' | 'add' | 'edit' | 'search';

function EntryRow({
  entry,
  onDelete,
  onEdit,
}: {
  entry: Entry;
  onDelete: (id: number) => void;
  onEdit: (id: number) => void;
}) {
  const handleDelete = () => {
    Alert.alert('确认删除', `确定删除「${entry.content}」？此操作不可撤销。`, [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: () => onDelete(entry.id) },
    ]);
  };

  return (
    <Pressable
      onPress={() => onEdit(entry.id)}
      onLongPress={handleDelete}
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

export default function MainList({ onNavigate }: { onNavigate: (screen: Screen, params?: { id?: number }) => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllEntries();
      setEntries(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = useCallback(async (id: number) => {
    await deleteEntry(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#F9F9F6' }}>
      <View
        style={{
          paddingTop: 56,
          paddingHorizontal: 20,
          paddingBottom: 12,
          borderBottomWidth: 0.5,
          borderBottomColor: '#E3E3E0',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#F9F9F6',
        }}
      >
        <View>
          <Text style={{ fontSize: 24, fontWeight: '800', color: '#2C2C2C' }}>词句本</Text>
          <Text style={{ fontSize: 12, color: '#999', marginTop: 1 }}>
            共 {entries.length} 条 · 按熟练度排序
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pressable
            onPress={() => onNavigate('search')}
            style={{ padding: 8 }}
          >
            <Ionicons name="search" size={22} color="#2C2C2C" />
          </Pressable>
          <Pressable
            onPress={() => onNavigate('add')}
            style={{ padding: 8, backgroundColor: '#2E5C50' }}
          >
            <Ionicons name="add" size={22} color="#F9F9F6" />
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color="#2E5C50" />
        </View>
      ) : entries.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 }}>
          <Ionicons name="book" size={32} color="#ccc" />
          <Text style={{ fontSize: 15, color: '#999' }}>暂无条目</Text>
          <Text style={{ fontSize: 12, color: '#bbb' }}>点击右上角 + 开始记录</Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <EntryRow entry={item} onDelete={handleDelete} onEdit={(id) => onNavigate('edit', { id })} />
          )}
          contentInsetAdjustmentBehavior="automatic"
        />
      )}
    </View>
  );
}