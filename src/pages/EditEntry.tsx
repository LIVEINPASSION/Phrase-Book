import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Entry, getEntryById, updateEntry } from '@/lib/database';
import { LevelSelector } from '@/components/LevelSelector';

export default function EditEntry({ id, onGoBack }: { id: number | undefined; onGoBack: () => void }) {
  const [entry, setEntry] = useState<Entry | null>(null);
  const [content, setContent] = useState('');
  const [translation, setTranslation] = useState('');
  const [level, setLevel] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadEntry = useCallback(async () => {
    if (!id) return;
    const data = await getEntryById(id);
    if (data) {
      setEntry(data);
      setContent(data.content);
      setTranslation(data.translation);
      setLevel(data.level);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadEntry();
  }, [loadEntry]);

  const handleSave = async () => {
    if (!content.trim()) {
      setError('原始内容不能为空');
      return;
    }
    if (!translation.trim()) {
      setError('翻译内容不能为空');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await updateEntry(id!, content.trim(), translation.trim(), level);
      onGoBack();
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9F9F6' }}>
        <ActivityIndicator color="#2E5C50" />
      </View>
    );
  }

  if (!entry) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9F9F6' }}>
        <Text style={{ color: '#999' }}>条目不存在</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#F9F9F6' }}>
      <View
        style={{
          paddingTop: 56,
          paddingHorizontal: 20,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottomWidth: 0.5,
          borderBottomColor: '#E3E3E0',
        }}
      >
        <Pressable
          onPress={onGoBack}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
        >
          <Ionicons name="arrow-back" size={22} color="#2C2C2C" />
          <Text style={{ fontSize: 15, color: '#2C2C2C' }}>返回</Text>
        </Pressable>
        <Text style={{ fontSize: 17, fontWeight: '700', color: '#2C2C2C' }}>编辑条目</Text>
        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 8,
            backgroundColor: '#2E5C50',
            opacity: saving ? 0.6 : 1,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '600', color: '#F9F9F6' }}>
            {saving ? '保存中…' : '保存'}
          </Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={process.env.EXPO_OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ padding: 24, gap: 28 }}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <Text style={{ fontSize: 13, color: '#DC2626' }}>{error}</Text>
          ) : null}

          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 11, color: '#999', fontWeight: '600', letterSpacing: 0.8 }}>
              原始内容
            </Text>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="输入原始内容"
              placeholderTextColor="#BBB"
              multiline
              style={{
                fontSize: 16,
                fontWeight: '700',
                color: '#2C2C2C',
                borderBottomWidth: 1.5,
                borderBottomColor: content ? '#2E5C50' : '#D0D0CC',
                paddingVertical: 8,
                minHeight: 44,
              }}
            />
            <View
              style={{
                alignSelf: 'flex-start',
                backgroundColor: '#2C2C2C',
                paddingHorizontal: 8,
                paddingVertical: 2,
                marginTop: 2,
              }}
            >
              <Text style={{ fontSize: 11, color: '#F9F9F6', fontWeight: '600' }}>
                {entry.type === 'word' ? '单词' : '句子'}
              </Text>
            </View>
          </View>

          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 11, color: '#999', fontWeight: '600', letterSpacing: 0.8 }}>
              翻译内容
            </Text>
            <TextInput
              value={translation}
              onChangeText={setTranslation}
              placeholder="输入翻译"
              placeholderTextColor="#BBB"
              multiline
              style={{
                fontSize: 15,
                color: '#2C2C2C',
                borderBottomWidth: 1.5,
                borderBottomColor: translation ? '#2E5C50' : '#D0D0CC',
                paddingVertical: 8,
                minHeight: 44,
              }}
            />
          </View>

          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 11, color: '#999', fontWeight: '600', letterSpacing: 0.8 }}>
              熟练度等级（1 = 陌生，5 = 熟练）
            </Text>
            <LevelSelector value={level} onChange={setLevel} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}