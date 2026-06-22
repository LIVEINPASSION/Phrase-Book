import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { addEntry, EntryType } from '@/lib/database';
import { LevelSelector } from '@/components/LevelSelector';

function TypeToggle({
  value,
  onChange,
}: {
  value: EntryType;
  onChange: (v: EntryType) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 0, borderWidth: 0.5, borderColor: '#D0D0CC', alignSelf: 'flex-start' }}>
      {(['word', 'sentence'] as EntryType[]).map((t) => (
        <Pressable
          key={t}
          onPress={() => onChange(t)}
          style={{
            paddingHorizontal: 20,
            paddingVertical: 10,
            backgroundColor: value === t ? '#2C2C2C' : '#F9F9F6',
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: value === t ? '#F9F9F6' : '#2C2C2C',
            }}
          >
            {t === 'word' ? '单词' : '句子'}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function AddEntry({ onGoBack }: { onGoBack: () => void }) {
  const [content, setContent] = useState('');
  const [translation, setTranslation] = useState('');
  const [level, setLevel] = useState(1);
  const [type, setType] = useState<EntryType>('word');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!content.trim() || !translation.trim()) {
      setError('原始内容和翻译内容不能为空');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await addEntry(content.trim(), translation.trim(), level, type);
      onGoBack();
    } finally {
      setSaving(false);
    }
  };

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
        <Text style={{ fontSize: 17, fontWeight: '700', color: '#2C2C2C' }}>添加条目</Text>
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
              placeholder="输入单词或句子（支持任意语言）"
              placeholderTextColor="#BBB"
              multiline
              style={{
                fontSize: 16,
                fontWeight: '600',
                color: '#2C2C2C',
                borderBottomWidth: 1.5,
                borderBottomColor: content ? '#2E5C50' : '#D0D0CC',
                paddingVertical: 8,
                minHeight: 44,
              }}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 11, color: '#999', fontWeight: '600', letterSpacing: 0.8 }}>
              翻译内容
            </Text>
            <TextInput
              value={translation}
              onChangeText={setTranslation}
              placeholder="输入翻译（支持任意语言）"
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
              条目类型
            </Text>
            <TypeToggle value={type} onChange={setType} />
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