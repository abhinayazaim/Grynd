import { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { Camera, Upload, CheckCircle2 } from 'lucide-react-native';

export default function PostActivity() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [caption, setCaption] = useState('');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [loading, setLoading] = useState(false);

  const duration = Number(params.duration) || 15;
  const type = params.type as string;
  const bookTitle = params.bookTitle as string;
  const pagesRead = params.pagesRead as string;
  const taskLabel = params.taskLabel as string;

  const handlePost = async () => {
    setLoading(true);
    
    // Construct metadata
    const metadata: any = {};
    if (type === 'reading' && bookTitle) metadata.book_title = bookTitle;
    if (type === 'reading' && pagesRead) metadata.pages_read = Number(pagesRead);
    if (type === 'deep_work' && taskLabel) metadata.task_label = taskLabel;

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      Alert.alert('Error', 'Not logged in');
      setLoading(false);
      return;
    }

    const { error } = await supabase.from('activities').insert({
      user_id: user.id,
      type: type,
      duration_minutes: duration,
      caption: caption,
      metadata: metadata,
      has_photo_bonus: hasPhoto,
      photo_url: hasPhoto ? 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48' : null
    });

    setLoading(false);

    if (error) {
      Alert.alert('Error posting activity', error.message);
    } else {
      router.dismissAll();
      router.push('/(tabs)/feed');
    }
  };

  let basePts = 0;
  if (type === 'workout') basePts = Math.floor(duration / 10) * 10;
  else if (type === 'deep_work') basePts = Math.floor(duration / 10) * 10;
  else if (type === 'reading') basePts = (Math.floor(duration / 10) * 8) + (Math.floor(Number(pagesRead || 0) / 10) * 2);

  const previewPts = hasPhoto ? Math.round(basePts * 1.2) : basePts;

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background px-5 py-10 justify-between"
    >
      <View>
        <Text className="text-3xl font-bold text-text-primary mb-8 mt-10">Post Session</Text>
        
        <View className="bg-surface border border-border-subtle rounded-xl p-6 mb-6 items-center">
          <Text className="text-text-muted font-bold text-xs uppercase tracking-widest mb-2">Duration Locked</Text>
          <Text className="text-5xl font-mono text-primary tabular-nums">{duration}m</Text>
          <Text className="text-accent font-bold text-lg mt-2">+{previewPts} PTS (Preview)</Text>
        </View>

        <TouchableOpacity 
          className={`flex-row items-center justify-center p-4 rounded-xl border mb-6 ${hasPhoto ? 'border-primary bg-primary/10' : 'border-border-subtle bg-surface'}`}
          onPress={() => setHasPhoto(!hasPhoto)}
        >
          {hasPhoto ? <CheckCircle2 color="#a78bfa" size={24} /> : <Camera color="#888888" size={24} />}
          <Text className={`ml-3 font-bold ${hasPhoto ? 'text-primary' : 'text-text-muted'}`}>
            {hasPhoto ? 'Photo Attached (+20% Bonus)' : 'Attach Photo (Mock)'}
          </Text>
        </TouchableOpacity>

        <TextInput
          className="w-full bg-surface border border-border-subtle rounded-xl px-4 py-4 text-text-primary min-h-[100px]"
          placeholder="Write a caption..."
          placeholderTextColor="#555555"
          value={caption}
          onChangeText={setCaption}
          multiline
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity 
        className="w-full bg-primary py-4 rounded-full items-center active:scale-95 transition-all mb-8 shadow-lg shadow-primary/20"
        onPress={handlePost}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#381385" />
        ) : (
          <View className="flex-row items-center">
            <Upload color="#381385" size={20} />
            <Text className="text-[#381385] font-bold text-lg uppercase tracking-widest ml-2">Post to Feed</Text>
          </View>
        )}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}
