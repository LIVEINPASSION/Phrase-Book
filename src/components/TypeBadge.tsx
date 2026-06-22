import { Text, View } from 'react-native';

export function TypeBadge({ type }: { type: 'word' | 'sentence' }) {
  return (
    <View style={{ backgroundColor: '#2C2C2C', paddingHorizontal: 5, paddingVertical: 1 }}>
      <Text style={{ color: '#F9F9F6', fontSize: 10, fontWeight: '600' }}>
        {type === 'word' ? '词' : '句'}
      </Text>
    </View>
  );
}