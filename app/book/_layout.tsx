import { Stack } from 'expo-router';

export default function BookLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[id]" />
      <Stack.Screen name="add" />
      <Stack.Screen name="scan" />
      <Stack.Screen name="smart-import" />
      <Stack.Screen name="edit/[id]" />
      <Stack.Screen name="add-note" />
      <Stack.Screen name="edit-description" />
      <Stack.Screen name="edit-book-info" />
      <Stack.Screen name="edit-purchase-info" />
    </Stack>
  );
}
