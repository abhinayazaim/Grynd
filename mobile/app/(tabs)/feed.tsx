import { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Share, MoreHorizontal, Clock, Dumbbell, BookOpen, BrainCircuit } from 'lucide-react-native';

export default function Feed() {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setCurrentUserId(user.id);
    });
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    const { data, error } = await supabase
      .from('activities')
      .select(`
        *,
        users ( username, avatar_url, tier, form_rating ),
        witnesses ( count )
      `)
      .order('created_at', { ascending: false })
      .limit(20);

    if (data) {
      if (currentUserId) {
        const { data: myWitnesses } = await supabase
          .from('witnesses')
          .select('activity_id')
          .eq('user_id', currentUserId);
        
        const witnessSet = new Set(myWitnesses?.map(w => w.activity_id) || []);
        const formattedData = data.map(act => ({
          ...act,
          witness_count: act.witnesses[0]?.count || 0,
          has_witnessed: witnessSet.has(act.id)
        }));
        setActivities(formattedData);
      } else {
        setActivities(data.map(act => ({ ...act, witness_count: act.witnesses[0]?.count || 0, has_witnessed: false })));
      }
    }
    setLoading(false);
    setRefreshing(false);
  };

  const handleWitness = async (activityId: string, currentlyWitnessed: boolean) => {
    if (!currentUserId) return;
    
    setActivities(acts => acts.map(act => {
      if (act.id === activityId) {
        return {
          ...act,
          has_witnessed: !currentlyWitnessed,
          witness_count: currentlyWitnessed ? Math.max(0, act.witness_count - 1) : act.witness_count + 1
        };
      }
      return act;
    }));

    if (currentlyWitnessed) {
      await supabase.from('witnesses').delete().match({ user_id: currentUserId, activity_id: activityId });
    } else {
      await supabase.from('witnesses').insert({ user_id: currentUserId, activity_id: activityId });
    }
  };

  const renderActivity = ({ item }: { item: any }) => {
    const timeAgo = Math.floor((new Date().getTime() - new Date(item.created_at).getTime()) / (1000 * 60 * 60));
    const timeDisplay = timeAgo < 1 ? 'Just now' : `${timeAgo}h ago`;

    let typeColor = '#e879f9';
    let typeLabel = 'WORKOUT';
    if (item.type === 'reading') { typeColor = '#60a5fa'; typeLabel = 'READING'; }
    if (item.type === 'deep_work') { typeColor = '#34d399'; typeLabel = 'DEEP WORK'; }

    return (
      <View className="bg-surface border border-border-subtle rounded-xl p-4 mb-4">
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-border-medium mr-3 overflow-hidden">
              {item.users?.avatar_url ? (
                <Image source={{ uri: item.users.avatar_url }} className="w-full h-full" />
              ) : (
                <View className="w-full h-full bg-primary/20 items-center justify-center">
                  <Text className="text-primary font-bold">{item.users?.username?.[0]?.toUpperCase()}</Text>
                </View>
              )}
            </View>
            <View>
              <Text className="text-text-primary font-bold text-base">@{item.users?.username}</Text>
              <View className="flex-row items-center mt-1">
                <View className="px-2 py-0.5 bg-primary/10 border border-primary/50 rounded mr-2">
                  <Text className="text-primary text-[9px] font-bold uppercase">{item.users?.tier || 'GRINDER'}</Text>
                </View>
                <View className="flex-row items-center text-text-muted">
                  <Clock size={12} color="#888888" />
                  <Text className="text-text-muted text-xs ml-1">{timeDisplay}</Text>
                </View>
              </View>
            </View>
          </View>
          <View className={`w-6 h-6 rounded items-center justify-center`} style={{ backgroundColor: item.users?.form_rating === 'S' ? '#e879f9' : item.users?.form_rating === 'A' ? '#60a5fa' : '#f59e0b' }}>
            <Text className="font-bold text-xs" style={{ color: item.users?.form_rating === 'S' ? '#000' : '#fff' }}>{item.users?.form_rating || 'C'}</Text>
          </View>
        </View>

        <View className="mb-3">
          <View className="self-start px-3 py-1 rounded-full mb-2" style={{ backgroundColor: `${typeColor}22`, borderColor: typeColor, borderWidth: 1 }}>
            <Text style={{ color: typeColor }} className="text-[10px] font-bold uppercase tracking-widest">{typeLabel}</Text>
          </View>
          {item.caption ? (
            <Text className="text-text-primary mb-3">{item.caption}</Text>
          ) : null}
        </View>

        <View className="flex-row bg-raised border border-border-medium rounded-lg p-3 mb-3">
          <View className="flex-1 items-center border-r border-border-medium">
            <Text className="text-[10px] text-text-muted font-bold tracking-widest mb-1">DURATION</Text>
            <Text className="text-primary font-mono text-xl">{item.duration_minutes}m</Text>
          </View>
          <View className="flex-1 items-center border-r border-border-medium">
            <Text className="text-[10px] text-text-muted font-bold tracking-widest mb-1">POINTS</Text>
            <Text className="text-accent font-mono text-xl">+{item.points_earned}</Text>
          </View>
          <View className="flex-1 items-center">
            {item.type === 'reading' ? (
              <>
                <Text className="text-[10px] text-text-muted font-bold tracking-widest mb-1">PAGES</Text>
                <Text className="text-workout font-mono text-xl">{item.metadata?.pages_read || 0}</Text>
              </>
            ) : (
              <>
                <Text className="text-[10px] text-text-muted font-bold tracking-widest mb-1">STREAK</Text>
                <Text className="text-workout font-mono text-xl">12d</Text>
              </>
            )}
          </View>
        </View>

        {item.photo_url && (
          <Image source={{ uri: item.photo_url }} className="w-full h-64 rounded-lg mb-3" resizeMode="cover" />
        )}

        <View className="flex-row justify-between items-center mt-2">
          <TouchableOpacity 
            className={`flex-row items-center px-3 py-1.5 rounded-full border ${item.has_witnessed ? 'bg-primary/20 border-primary/50' : 'bg-raised border-border-medium'}`}
            onPress={() => handleWitness(item.id, item.has_witnessed)}
          >
            <Text className={`font-bold text-xs mr-2 ${item.has_witnessed ? 'text-primary' : 'text-text-muted'}`}>
              {item.has_witnessed ? 'Witnessed' : 'Witness'}
            </Text>
            <Text className={`font-mono text-xs ${item.has_witnessed ? 'text-primary' : 'text-text-muted'}`}>
              {item.witness_count || 0}
            </Text>
          </TouchableOpacity>

          <View className="flex-row">
            <TouchableOpacity className="p-2 mr-1">
              <Share size={18} color="#888888" />
            </TouchableOpacity>
            <TouchableOpacity className="p-2">
              <MoreHorizontal size={18} color="#888888" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-background pt-14">
      <View className="flex-row justify-between items-center px-5 pb-4 border-b border-border-subtle bg-surface/90">
        <Text className="text-2xl font-extrabold text-primary tracking-tighter">GRYND</Text>
        <TouchableOpacity className="bg-primary/10 px-3 py-1.5 rounded border border-primary/30">
          <Text className="text-primary font-bold text-xs">INVITE SQUAD</Text>
        </TouchableOpacity>
      </View>
      
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator color="#a78bfa" size="large" />
        </View>
      ) : (
        <FlatList
          data={activities}
          keyExtractor={item => item.id}
          renderItem={renderActivity}
          contentContainerStyle={{ padding: 20 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchActivities(); }} tintColor="#a78bfa" />
          }
          ListEmptyComponent={
            <View className="py-20 items-center">
              <Text className="text-text-muted mb-4">No activities logged yet.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
