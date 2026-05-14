import { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { X, BookOpen, Dumbbell, BrainCircuit } from 'lucide-react-native';

export default function SelectActivity() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [bookTitle, setBookTitle] = useState('');
  const [pagesRead, setPagesRead] = useState('');
  const [taskLabel, setTaskLabel] = useState('');

  const handleStart = () => {
    router.push({
      pathname: '/log/timer',
      params: {
        type: selectedType,
        bookTitle,
        pagesRead,
        taskLabel
      }
    });
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background px-5 py-10"
    >
      <View className="flex-row justify-between items-center mb-10 mt-10">
        <Text className="text-3xl font-bold text-text-primary">Log Activity</Text>
        <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 rounded-full bg-surface items-center justify-center">
          <X color="#f0eeff" size={24} />
        </TouchableOpacity>
      </View>

      <View className="space-y-4 mb-10">
        <TouchableOpacity 
          className={`flex-row items-center p-4 rounded-xl border ${selectedType === 'workout' ? 'border-workout bg-workout/10' : 'border-border-subtle bg-surface'}`}
          onPress={() => setSelectedType('workout')}
        >
          <View className="w-12 h-12 rounded-full bg-workout/20 items-center justify-center mr-4">
            <Dumbbell color="#e879f9" size={24} />
          </View>
          <Text className="text-xl font-bold text-text-primary">Workout</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className={`flex-row items-center p-4 rounded-xl border ${selectedType === 'reading' ? 'border-reading bg-reading/10' : 'border-border-subtle bg-surface'}`}
          onPress={() => setSelectedType('reading')}
        >
          <View className="w-12 h-12 rounded-full bg-reading/20 items-center justify-center mr-4">
            <BookOpen color="#60a5fa" size={24} />
          </View>
          <Text className="text-xl font-bold text-text-primary">Reading</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className={`flex-row items-center p-4 rounded-xl border ${selectedType === 'deep_work' ? 'border-deep-work bg-[#34d3991a]' : 'border-border-subtle bg-surface'}`}
          onPress={() => setSelectedType('deep_work')}
        >
          <View className="w-12 h-12 rounded-full bg-[#34d39933] items-center justify-center mr-4">
            <BrainCircuit color="#34d399" size={24} />
          </View>
          <Text className="text-xl font-bold text-text-primary">Deep Work</Text>
        </TouchableOpacity>
      </View>

      {selectedType === 'reading' && (
        <View className="space-y-4 mb-10">
          <TextInput
            className="w-full bg-surface border border-border-subtle rounded-lg px-4 py-4 text-text-primary mb-4"
            placeholder="Book Title"
            placeholderTextColor="#555555"
            value={bookTitle}
            onChangeText={setBookTitle}
          />
          <TextInput
            className="w-full bg-surface border border-border-subtle rounded-lg px-4 py-4 text-text-primary"
            placeholder="Pages Read (e.g. 20)"
            placeholderTextColor="#555555"
            keyboardType="number-pad"
            value={pagesRead}
            onChangeText={setPagesRead}
          />
        </View>
      )}

      {selectedType === 'deep_work' && (
        <View className="space-y-4 mb-10">
          <TextInput
            className="w-full bg-surface border border-border-subtle rounded-lg px-4 py-4 text-text-primary"
            placeholder="Task Label (e.g. Coding, Writing)"
            placeholderTextColor="#555555"
            value={taskLabel}
            onChangeText={setTaskLabel}
          />
        </View>
      )}

      <View className="flex-1 justify-end pb-8">
        <TouchableOpacity 
          className={`w-full py-4 rounded-full items-center ${selectedType ? 'bg-primary' : 'bg-surface border border-border-subtle'}`}
          onPress={handleStart}
          disabled={!selectedType}
        >
          <Text className={`font-bold text-lg uppercase tracking-widest ${selectedType ? 'text-[#381385]' : 'text-text-muted'}`}>
            Start Session
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
