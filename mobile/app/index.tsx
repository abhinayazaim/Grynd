import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function Onboarding() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-background justify-center items-center px-5">
      <StatusBar style="light" />
      <View className="w-full py-8 flex justify-center items-center">
        <Text className="font-sans text-5xl font-extrabold tracking-tighter text-primary">GRYND</Text>
      </View>
      
      <View className="w-full max-w-sm space-y-8 mt-10">
        <View className="space-y-2 text-center items-center mb-8">
          <Text className="font-sans text-3xl font-bold text-text-primary">Initialize Profile</Text>
          <Text className="font-sans text-base text-text-muted mt-2">Enter your details to begin the protocol.</Text>
        </View>

        <TouchableOpacity 
          className="w-full bg-primary py-4 rounded-xl items-center mt-10"
          onPress={() => router.push('/register')}
        >
          <Text className="text-[#381385] font-bold text-lg">Continue</Text>
        </TouchableOpacity>
        
        <View className="items-center mt-6 flex-row justify-center">
          <Text className="text-text-muted">Already an operative? </Text>
          <TouchableOpacity onPress={() => router.push('/login')}>
            <Text className="text-primary font-bold">Log In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
