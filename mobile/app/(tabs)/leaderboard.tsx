import { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Trophy } from 'lucide-react-native';

export default function Leaderboard() {
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setCurrentUserId(user.id);
    });
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    // Fetch this week's points. In V1, we simplify by aggregating or just taking the weekly_points table.
    // Assuming the trigger already populated `weekly_points` for the current week start date.
    // For a robust system, we would query `weekly_points` filtering by the current week.
    
    // As a fallback for demo, we'll just query users by total_points
    const { data, error } = await supabase
      .from('users')
      .select('id, username, avatar_url, tier, total_points, form_rating')
      .order('total_points', { ascending: false })
      .limit(50);

    if (data) {
      setLeaders(data);
    }
    setLoading(false);
  };

  const renderLeader = ({ item, index }: { item: any; index: number }) => {
    const isMe = item.id === currentUserId;
    const rank = index + 1;
    
    let rankColor = '#f0eeff'; // text-primary
    if (rank === 1) rankColor = '#f59e0b'; // Gold
    else if (rank === 2) rankColor = '#94a3b8'; // Silver
    else if (rank === 3) rankColor = '#b45309'; // Bronze

    return (
      <View className={`flex-row items-center p-4 border-b border-border-subtle ${isMe ? 'bg-primary/10' : 'bg-surface'}`}>
        <View className="w-8 items-center mr-2">
          <Text className="font-mono font-bold text-lg" style={{ color: rankColor }}>
            {rank}
          </Text>
        </View>

        <View className="w-12 h-12 rounded-full bg-border-medium mr-4 overflow-hidden border border-border-subtle">
          {item.avatar_url ? (
            <Image source={{ uri: item.avatar_url }} className="w-full h-full" />
          ) : (
            <View className="w-full h-full bg-primary/20 items-center justify-center">
              <Text className="text-primary font-bold text-lg">{item.username?.[0]?.toUpperCase()}</Text>
            </View>
          )}
        </View>

        <View className="flex-1 justify-center">
          <View className="flex-row items-center">
            <Text className="text-text-primary font-bold text-base mr-2">@{item.username}</Text>
            {isMe && (
              <View className="bg-primary/20 px-1.5 py-0.5 rounded">
                <Text className="text-primary text-[9px] font-bold uppercase tracking-widest">YOU</Text>
              </View>
            )}
          </View>
          <View className="flex-row mt-1 items-center">
            <Text className="text-primary text-[10px] font-bold uppercase tracking-widest mr-2">{item.tier}</Text>
            <View className={`px-1.5 py-0.5 rounded`} style={{ backgroundColor: item.form_rating === 'S' ? '#e879f9' : item.form_rating === 'A' ? '#60a5fa' : '#f59e0b' }}>
               <Text className="font-bold text-[9px] text-background">FORM {item.form_rating}</Text>
            </View>
          </View>
        </View>

        <View className="items-end">
          <Text className="text-accent font-mono text-xl">{item.total_points}</Text>
          <Text className="text-text-muted text-[10px] font-bold tracking-widest uppercase">PTS</Text>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-background pt-14">
      <View className="flex-row justify-between items-center px-5 pb-4 border-b border-border-subtle bg-surface/90">
        <View className="flex-row items-center">
          <Trophy color="#a78bfa" size={24} className="mr-3" />
          <Text className="text-2xl font-extrabold text-primary tracking-tighter">LEADERBOARD</Text>
        </View>
      </View>

      <View className="bg-surface py-3 px-5 border-b border-border-subtle flex-row justify-between">
         <Text className="text-text-muted text-xs font-bold uppercase tracking-widest">Global Rank</Text>
         <Text className="text-text-muted text-xs font-bold uppercase tracking-widest">Resets Sunday</Text>
      </View>

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator color="#a78bfa" size="large" />
        </View>
      ) : (
        <FlatList
          data={leaders}
          keyExtractor={item => item.id}
          renderItem={renderLeader}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <View className="py-20 items-center">
              <Text className="text-text-muted">No operatives found on the board.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
