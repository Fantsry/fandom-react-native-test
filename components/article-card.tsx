import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { WikiColors } from '@/constants/theme';
import type { Article } from '@/lib/wikiDb';

interface ArticleCardProps {
  article: Article;
  compact?: boolean;
}

export function ArticleCard({ article, compact = false }: ArticleCardProps) {
  const router = useRouter();

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Characters': WikiColors.category.characters,
      'Locations': WikiColors.category.locations,
      'Items': WikiColors.category.items,
      'Lore': WikiColors.category.lore,
      'Enemies': WikiColors.category.enemies,
    };
    return colors[category] || WikiColors.accent;
  };

  if (compact) {
    return (
      <Pressable
        onPress={() => router.push(`/${article.slug}` as any)}
        className="flex-row items-center justify-between p-3 bg-white rounded-lg border border-gray-200 mb-2">
        <View 
          className="px-2.5 py-1 rounded"
          style={{ backgroundColor: getCategoryColor(article.category) + '20' }}>
          <Text 
            className="text-xs font-bold uppercase tracking-wide"
            style={{ color: getCategoryColor(article.category) }}>
            {article.category}
          </Text>
        </View>
        <Text className="text-black text-sm font-medium flex-1" numberOfLines={1}>{article.title}</Text>
        <MaterialIcons name="chevron-right" size={20} color={WikiColors.textMuted} />
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() => router.push(`/${article.slug}` as any)}
      className="bg-white rounded-xl border border-gray-200 p-4 mb-3">
      <View className="flex-row mb-3">
        <View 
          className="px-2.5 py-1 rounded"
          style={{ backgroundColor: getCategoryColor(article.category) + '20' }}>
          <Text 
            className="text-xs font-bold uppercase tracking-wide"
            style={{ color: getCategoryColor(article.category) }}>
            {article.category}
          </Text>
        </View>
      </View>
      
      <Text className="text-black text-lg font-bold mb-2">{article.title}</Text>
      
      {article.excerpt ? (
        <Text className="text-gray-600 text-sm leading-5 mb-3" numberOfLines={2}>
          {article.excerpt}
        </Text>
      ) : null}

      <View className="flex-row items-center justify-between">
        <Text className="text-gray-400 text-xs">
          Updated {new Date(article.updatedAt).toLocaleDateString()}
        </Text>
        <MaterialIcons name="arrow-forward" size={16} color={WikiColors.textLink} />
      </View>
    </Pressable>
  );
}
