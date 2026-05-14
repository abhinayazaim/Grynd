import { Stack } from 'expo-router';

export default function LogLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0c0c0e' } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="timer" options={{ gestureEnabled: false }} />
      <Stack.Screen name="post" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
