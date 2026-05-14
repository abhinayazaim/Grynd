import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { BrainCircuit, Dumbbell, BookOpen, StopCircle } from 'lucide-react-native';

export default function Timer() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleEndSession = () => {
    if (seconds < 900) {
      Alert.alert(
        "Too Short", 
        "Sessions under 15 minutes don't count. Put in the work. End anyway?",
        [
          { text: "Keep Going", style: "cancel" },
          { text: "End (No Points)", style: "destructive", onPress: () => router.dismissAll() }
        ]
      );
      return;
    }

    router.replace({
      pathname: '/log/post',
      params: { ...params, duration: Math.floor(seconds / 60) }
    });
  };

  const getThemeColor = () => {
    if (params.type === 'workout') return '#e879f9';
    if (params.type === 'reading') return '#60a5fa';
    return '#34d399'; // deep work
  };

  const getIcon = () => {
    if (params.type === 'workout') return <Dumbbell color={getThemeColor()} size={24} />;
    if (params.type === 'reading') return <BookOpen color={getThemeColor()} size={24} />;
    return <BrainCircuit color={getThemeColor()} size={24} />;
  };

  const typeName = params.type === 'workout' ? 'WORKOUT' : params.type === 'reading' ? 'READING' : 'DEEP WORK';

  return (
    <View className="flex-1 bg-background items-center justify-between py-20 px-5">
      <View className="items-center">
        <View className="flex-row items-center mb-2">
          <View className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: getThemeColor() }} />
          <Text style={{ color: getThemeColor() }} className="font-bold text-xs uppercase tracking-widest">Session Active</Text>
        </View>
        <View className="flex-row items-center border rounded-full px-4 py-2" style={{ borderColor: `${getThemeColor()}33`, backgroundColor: `${getThemeColor()}11` }}>
          {getIcon()}
          <Text style={{ color: getThemeColor() }} className="ml-2 font-bold text-xl tracking-tight">{typeName}</Text>
        </View>
      </View>

      <View className="items-center justify-center">
        <Text className="font-mono text-7xl text-text-primary tracking-tighter tabular-nums">
          {formatTime(seconds)}
        </Text>
      </View>

      <TouchableOpacity 
        className="flex-row items-center bg-[#ff4d4d22] border border-[#ff4d4d55] py-4 px-10 rounded-full active:scale-95 transition-all"
        onPress={handleEndSession}
      >
        <StopCircle color="#ff4d4d" size={24} />
        <Text className="text-[#ff4d4d] font-bold text-lg ml-3 tracking-widest">END SESSION</Text>
      </TouchableOpacity>
    </View>
  );
}
