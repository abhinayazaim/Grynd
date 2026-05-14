import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';
import { StatusBar } from 'expo-status-bar';

export default function Register() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [oath, setOath] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    if (!username || !email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    setStep(2);
  };

  const handleRegister = async () => {
    if (!oath.startsWith("I'm here to ") && !oath.startsWith("I am here to ")) {
      Alert.alert('Invalid format', 'Please state your intent starting with "I\'m here to..."');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          oath,
        },
      },
    });

    setLoading(false);
    if (error) {
      Alert.alert('Registration Failed', error.message);
    } else {
      // Typically, Supabase logs the user in automatically if email confirmations are disabled.
      // We can redirect to the main app layout. Since we're V1, we assume login.
      router.replace('/(tabs)/feed'); // Assumes we have a tab layout
    }
  };

  if (step === 2) {
    return (
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 bg-background justify-between px-5 py-10"
      >
        <StatusBar style="light" />
        <View className="h-16 w-full" />
        
        <View className="flex-1 items-center justify-center w-full max-w-2xl mx-auto space-y-8 z-10">
          <Text className="font-sans text-4xl text-text-primary uppercase text-center w-full font-bold mb-10">
            STATE YOUR INTENT
          </Text>
          
          <View className="w-full border-b-2 border-border-medium pb-2 mb-8">
            <TextInput
              className="w-full text-center font-sans text-3xl text-primary py-2"
              placeholder="I'm here to ___"
              placeholderTextColor="#555555"
              value={oath}
              onChangeText={setOath}
              autoCapitalize="sentences"
              autoFocus
              multiline={false}
            />
          </View>
          
          <Text className="font-mono text-sm text-text-muted uppercase tracking-widest text-center mt-4">
            This is permanent. Make it count.
          </Text>
        </View>

        <TouchableOpacity 
          className="w-full bg-primary py-4 rounded-full items-center active:scale-95 transition-all mb-8 shadow-lg shadow-primary/20"
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#381385" />
          ) : (
            <Text className="text-[#381385] font-bold text-lg uppercase tracking-widest">Commit</Text>
          )}
        </TouchableOpacity>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background justify-center items-center px-5"
    >
      <StatusBar style="light" />
      <View className="w-full max-w-sm space-y-6">
        <View className="space-y-2 text-center items-center mb-8">
          <Text className="font-sans text-3xl font-bold text-text-primary">Initialize Profile</Text>
          <Text className="font-sans text-base text-text-muted mt-2">Enter your details to begin the protocol.</Text>
        </View>

        <View className="space-y-4 w-full">
          <View className="mb-4">
            <Text className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2 pl-1">Username</Text>
            <TextInput
              className="w-full bg-surface border border-border-subtle rounded-lg px-4 py-4 text-text-primary"
              placeholder="e.g. Athlete_01"
              placeholderTextColor="#555555"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          </View>

          <View className="mb-4">
            <Text className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2 pl-1">Email</Text>
            <TextInput
              className="w-full bg-surface border border-border-subtle rounded-lg px-4 py-4 text-text-primary"
              placeholder="your@email.com"
              placeholderTextColor="#555555"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View className="mb-8">
            <Text className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2 pl-1">Password</Text>
            <TextInput
              className="w-full bg-surface border border-border-subtle rounded-lg px-4 py-4 text-text-primary"
              placeholder="••••••••"
              placeholderTextColor="#555555"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            className="w-full bg-primary py-4 rounded-xl items-center"
            onPress={handleNext}
          >
            <Text className="text-[#381385] font-bold text-lg">Continue</Text>
          </TouchableOpacity>
          
          <TouchableOpacity className="mt-4 py-2" onPress={() => router.back()}>
            <Text className="text-text-muted text-center font-bold">Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
