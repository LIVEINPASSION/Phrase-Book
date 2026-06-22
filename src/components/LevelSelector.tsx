import { useRef } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: 8 },
  button: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonActive: { backgroundColor: '#2E5C50' },
  buttonInactive: { backgroundColor: '#E8E8E4' },
  textActive: { fontSize: 15, fontWeight: '700', color: '#F9F9F6' },
  textInactive: { fontSize: 15, fontWeight: '700', color: '#2C2C2C' },
});

export function LevelSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const pressedRef = useRef<number | null>(null);

  const handlePressIn = (n: number) => () => {
    pressedRef.current = n;
  };

  const handlePressOut = () => {
    pressedRef.current = null;
  };

  return (
    <View style={styles.container}>
      {[1, 2, 3, 4, 5].map((n) => {
        const isActive = value === n;
        const isPressed = pressedRef.current === n;
        return (
          <Pressable
            key={n}
            onPress={() => onChange(n)}
            onPressIn={handlePressIn(n)}
            onPressOut={handlePressOut}
            style={[
              styles.button,
              isActive ? styles.buttonActive : styles.buttonInactive,
              isPressed && { opacity: 0.6 },
            ]}
            android_ripple={{ color: 'rgba(0,0,0,0.15)', borderless: false }}
          >
            <Text style={isActive ? styles.textActive : styles.textInactive}>
              {n}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function LevelBar({ level }: { level: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <View
          key={n}
          style={{
            width: 12,
            height: 3,
            backgroundColor: n <= level ? '#2E5C50' : '#D4D4D0',
          }}
        />
      ))}
    </View>
  );
}