import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';
import { LogOut, Settings, Award, Calendar, Flame } from 'lucide-react-native';

export default function Profile() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();
        
      if (data) setProfile(data);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/index'); // Or wherever onboarding starts
  };

  if (loading) {
    return (
      <View className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator color="#a78bfa" size="large" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View className="flex-1 bg-background justify-center items-center px-5">
        <Text className="text-text-muted mb-4">Profile not found.</Text>
        <TouchableOpacity onPress={handleLogout} className="bg-surface px-6 py-3 rounded-xl border border-border-subtle">
          <Text className="text-text-primary font-bold">Log Out</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background">
      <View className="pt-20 px-5 pb-8 border-b border-border-subtle bg-surface/30">
        <View className="flex-row justify-between items-start mb-6">
          <View className="w-24 h-24 rounded-full bg-border-medium overflow-hidden border-2 border-primary">
            {profile.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} className="w-full h-full" />
            ) : (
              <View className="w-full h-full bg-primary/20 items-center justify-center">
                <Text className="text-primary font-bold text-4xl">{profile.username?.[0]?.toUpperCase()}</Text>
              </View>
            )}
          </View>
          <View className="flex-row">
            <TouchableOpacity className="w-10 h-10 rounded-full bg-surface items-center justify-center border border-border-subtle mr-2">
              <Settings color="#f0eeff" size={20} />
            </TouchableOpacity>
            <TouchableOpacity className="w-10 h-10 rounded-full bg-surface items-center justify-center border border-border-subtle" onPress={handleLogout}>
              <LogOut color="#f87171" size={20} />
            </TouchableOpacity>
          </View>
        </View>

        <Text className="text-3xl font-extrabold text-text-primary mb-1">@{profile.username}</Text>
        <Text className="text-primary font-bold text-sm tracking-widest uppercase mb-6">{profile.tier}</Text>
        
        <View className="bg-primary/10 border border-primary/30 p-5 rounded-xl mb-2">
          <Text className="text-text-muted text-[10px] font-bold tracking-widest uppercase mb-2">THE OATH</Text>
          <Text className="text-primary font-mono text-lg italic">"{profile.oath}"</Text>
        </View>
      </View>

      <View className="px-5 py-8">
        <Text className="text-text-primary font-bold text-xl mb-6">Operative Stats</Text>
        
        <View className="flex-row flex-wrap justify-between">
          <View className="w-[48%] bg-surface border border-border-subtle rounded-xl p-4 mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-text-muted text-[10px] font-bold tracking-widest uppercase">TOTAL PTS</Text>
              <Award color="#f59e0b" size={16} />
            </View>
            <Text className="text-3xl font-mono text-accent">{profile.total_points}</Text>
          </View>

          <View className="w-[48%] bg-surface border border-border-subtle rounded-xl p-4 mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-text-muted text-[10px] font-bold tracking-widest uppercase">CURRENT STREAK</Text>
              <Flame color="#e879f9" size={16} />
            </View>
            <Text className="text-3xl font-mono text-workout">{profile.current_streak} <Text className="text-sm text-text-muted">DAYS</Text></Text>
          </View>

          <View className="w-[48%] bg-surface border border-border-subtle rounded-xl p-4 mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-text-muted text-[10px] font-bold tracking-widest uppercase">FORM RATING</Text>
              <ActivityIndicator color={profile.form_rating === 'S' ? '#e879f9' : '#60a5fa'} size={16} /> 
            </View>
            <Text className="text-3xl font-mono" style={{ color: profile.form_rating === 'S' ? '#e879f9' : profile.form_rating === 'A' ? '#60a5fa' : '#f59e0b' }}>
              {profile.form_rating}
            </Text>
          </View>

          <View className="w-[48%] bg-surface border border-border-subtle rounded-xl p-4 mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-text-muted text-[10px] font-bold tracking-widest uppercase">LONGEST STREAK</Text>
              <Calendar color="#34d399" size={16} />
            </View>
            <Text className="text-3xl font-mono text-deep-work">{profile.longest_streak}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
