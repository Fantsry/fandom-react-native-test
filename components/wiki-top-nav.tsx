import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View, Platform, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { WikiColors } from '@/constants/theme';

interface WikiTopNavProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

export function WikiTopNav({ onSearch, searchQuery = '' }: WikiTopNavProps) {
  const router = useRouter();
  const [query, setQuery] = useState(searchQuery);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);
  const isMobile = screenWidth < 768;

  const handleSearch = () => {
    if (onSearch && query.trim()) {
      onSearch(query.trim());
    }
  };

  React.useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenWidth(window.width);
    });
    return () => subscription?.remove();
  }, []);

  return (
    <SafeAreaView className="bg-white border-b border-gray-200">
      <View className={`flex-row items-center justify-between px-4 py-3 ${
        isMobile ? 'px-3 py-2' : ''
      }`}>
        {/* Left - Logo */}
        <View className="flex-1">
          <Pressable 
            onPress={() => router.push('/')} 
            className="flex-row items-center gap-2">
            <MaterialIcons name="sports-esports" size={28} color={WikiColors.accent} />
            <Text className={`font-bold text-black ${
              isMobile ? 'text-base' : 'text-lg'
            }`}>GAME WIKI</Text>
          </Pressable>
        </View>

        {/* Center - Search */}
        <View className={`flex-2 mx-4 ${
          isMobile ? 'mx-2' : ''
        }`}>
          <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
            <MaterialIcons name="search" size={20} color={WikiColors.textMuted} />
            <TextInput
              className="flex-1 text-black text-base ml-2"
              placeholder={isMobile ? "Search..." : "Search articles..."}
              placeholderTextColor={WikiColors.textMuted}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              clearButtonMode="while-editing"
              style={{
                padding: 0,
                margin: 0,
              }}
            />
            {query.trim() && (
              <Pressable onPress={handleSearch}>
                <MaterialIcons name="arrow-forward" size={20} color={WikiColors.accent} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Right - Actions */}
        <View className="flex-1 flex-row justify-end items-center">
          {!isMobile && (
            <>
              <Pressable 
                onPress={() => router.push('/admin' as any)}
                className="p-2 rounded-lg bg-gray-100 mr-2">
                <MaterialIcons name="settings" size={20} color={WikiColors.textSecondary} />
              </Pressable>
              <Pressable className="p-2 rounded-lg bg-gray-100">
                <MaterialIcons name="account-circle" size={20} color={WikiColors.textSecondary} />
              </Pressable>
            </>
          )}
          
          {isMobile && (
            <Pressable className="p-2 rounded-lg bg-gray-100">
              <MaterialIcons name="menu" size={20} color={WikiColors.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
