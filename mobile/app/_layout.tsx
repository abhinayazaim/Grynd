import { Stack } from 'expo-router';
import '../global.css';

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0c0c0e' } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="register" />
      <Stack.Screen name="login" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="log" options={{ presentation: 'fullScreenModal' }} />
    </Stack>
  );
}
