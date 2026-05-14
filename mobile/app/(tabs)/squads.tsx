import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput, ActivityIndicator, Alert } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Users, Plus, ShieldCheck } from 'lucide-react-native';

export default function Squads() {
  const [squads, setSquads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'create'>('list');
  const [newSquadName, setNewSquadName] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setCurrentUserId(user.id);
      fetchSquads();
    });
  }, []);

  const fetchSquads = async () => {
    // In V1, we fetch squads the user is part of, or all squads if we want a global directory
    const { data, error } = await supabase
      .from('squads')
      .select('*, squad_members(count)');

    if (data) {
      setSquads(data);
    }
    setLoading(false);
  };

  const handleCreateSquad = async () => {
    if (!newSquadName.trim() || !currentUserId) return;
    
    setLoading(true);
    const { data: squadData, error: squadError } = await supabase
      .from('squads')
      .insert({ name: newSquadName, created_by: currentUserId })
      .select()
      .single();

    if (squadError) {
      Alert.alert('Error', squadError.message);
      setLoading(false);
      return;
    }

    // Auto-join the creator to the squad
    await supabase
      .from('squad_members')
      .insert({ squad_id: squadData.id, user_id: currentUserId });

    // Update user's active squad (optional based on schema)
    await supabase
      .from('users')
      .update({ squad_id: squadData.id })
      .eq('id', currentUserId);

    setNewSquadName('');
    setView('list');
    fetchSquads();
  };

  const handleJoinSquad = async (squadId: string) => {
    if (!currentUserId) return;
    setLoading(true);
    
    await supabase.from('squad_members').insert({ squad_id: squadId, user_id: currentUserId });
    await supabase.from('users').update({ squad_id: squadId }).eq('id', currentUserId);
    
    fetchSquads();
  };

  const renderSquad = ({ item }: { item: any }) => {
    const memberCount = item.squad_members[0]?.count || 0;
    
    return (
      <View className="bg-surface border border-border-subtle rounded-xl p-4 mb-4 flex-row justify-between items-center">
        <View className="flex-row items-center">
          <View className="w-12 h-12 rounded-full bg-primary/20 items-center justify-center mr-4 border border-primary/30">
            <ShieldCheck color="#a78bfa" size={24} />
          </View>
          <View>
            <Text className="text-text-primary font-bold text-lg">{item.name}</Text>
            <Text className="text-text-muted text-xs uppercase tracking-widest">{memberCount} Operatives</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          className="bg-primary/20 border border-primary/50 px-4 py-2 rounded-full"
          onPress={() => handleJoinSquad(item.id)}
        >
          <Text className="text-primary font-bold text-xs uppercase tracking-widest">Join</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (view === 'create') {
    return (
      <View className="flex-1 bg-background pt-14 px-5">
        <View className="flex-row items-center mb-8">
          <TouchableOpacity onPress={() => setView('list')} className="mr-4">
            <Text className="text-primary font-bold">Cancel</Text>
          </TouchableOpacity>
          <Text className="text-2xl font-extrabold text-primary tracking-tighter">FORM SQUAD</Text>
        </View>

        <View className="bg-surface border border-border-subtle p-6 rounded-xl">
          <Text className="text-text-primary font-bold text-lg mb-2">Squad Designation</Text>
          <Text className="text-text-muted text-sm mb-6">Choose a name that reflects your collective intent.</Text>
          
          <TextInput
            className="w-full bg-background border border-border-medium rounded-lg px-4 py-4 text-text-primary mb-6 text-lg font-bold"
            placeholder="e.g. Iron Protocol"
            placeholderTextColor="#555555"
            value={newSquadName}
            onChangeText={setNewSquadName}
            autoFocus
          />

          <TouchableOpacity 
            className="w-full bg-primary py-4 rounded-full items-center"
            onPress={handleCreateSquad}
            disabled={loading || !newSquadName.trim()}
          >
            {loading ? <ActivityIndicator color="#381385" /> : <Text className="text-[#381385] font-bold text-lg tracking-widest uppercase">Form Alliance</Text>}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background pt-14">
      <View className="flex-row justify-between items-center px-5 pb-4 border-b border-border-subtle bg-surface/90">
        <View className="flex-row items-center">
          <Users color="#a78bfa" size={24} className="mr-3" />
          <Text className="text-2xl font-extrabold text-primary tracking-tighter">SQUADS</Text>
        </View>
        <TouchableOpacity 
          className="bg-primary px-3 py-2 rounded-full flex-row items-center"
          onPress={() => setView('create')}
        >
          <Plus color="#381385" size={16} />
          <Text className="text-[#381385] font-bold text-xs uppercase tracking-widest ml-1">New</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator color="#a78bfa" size="large" />
        </View>
      ) : (
        <FlatList
          data={squads}
          keyExtractor={item => item.id}
          renderItem={renderSquad}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <View className="py-20 items-center">
              <Text className="text-text-muted text-center mb-4">No active squads found in this sector.{'\n'}Form one to establish dominance.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
