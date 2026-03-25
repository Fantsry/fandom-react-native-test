import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View, Dimensions, Image } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Stack } from 'expo-router';

import { WikiContentParser } from '@/components/wiki-content-section';
import { WikiInfobox } from '@/components/wiki-infobox';
import { WikiColors } from '@/constants/theme';
import {
  getArticleBySlug,
  getRelatedArticles,
  type Article,
  type InfoboxData,
} from '@/lib/wikiDb';

export default function ArticleDetailScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [infobox, setInfobox] = useState<InfoboxData | null>(null);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);
  
  const isMobile = screenWidth < 768;
  const shouldShowMainImage = article?.imageUrl && (!infobox?.image || infobox.image !== article.imageUrl);

  useEffect(() => {
    loadArticle();
  }, [slug]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenWidth(window.width);
    });
    return () => subscription?.remove();
  }, []);

  const loadArticle = async () => {
    if (!slug) {
      setError('No article specified');
      setLoading(false);
      return;
    }

    try {
      const articleData = await getArticleBySlug(slug as string);
      if (!articleData) {
        setError('Article not found');
        setLoading(false);
        return;
      }

      setArticle(articleData);

      // Parse infobox if exists
      if (articleData.infobox) {
        try {
          const infoboxData: InfoboxData = JSON.parse(articleData.infobox);
          setInfobox(infoboxData);
        } catch (err) {
          console.warn('Failed to parse infobox:', err);
        }
      }

      // Load related articles
      const relatedArticles = await getRelatedArticles(articleData.category, articleData.id);
      setRelated(relatedArticles);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load article');
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center gap-4">
        <ActivityIndicator size="large" color={WikiColors.accent} />
        <Text className="text-gray-500 text-base">Loading article...</Text>
      </View>
    );
  }

  if (error || !article) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center gap-4 p-10">
        <MaterialIcons name="error" size={48} color={WikiColors.error} />
        <Text className="text-red-600 text-base">{error || 'Article not found'}</Text>
        <Pressable
          onPress={() => router.back()}
          className="bg-blue-600 px-4 py-2 rounded-lg">
          <Text className="text-white font-medium">Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: article.title,
          headerStyle: {
            backgroundColor: WikiColors.bgPrimary,
          },
          headerTintColor: WikiColors.textPrimary,
        }}
      />
      
      <ScrollView className="flex-1 bg-gray-50">
        <View 
          className={`p-4 pt-5 max-w-3xl self-center w-full ${
            isMobile ? 'p-3 pt-4' : ''
          }`}>
          
          {/* Breadcrumb */}
          <View className="flex-row items-center gap-1 mb-4 flex-wrap">
            <Pressable onPress={() => router.push('/')}>
              <Text className="text-blue-600 text-xs">Home</Text>
            </Pressable>
            <MaterialIcons name="chevron-right" size={16} color={WikiColors.textLink} />
            <Pressable onPress={() => router.push(`/?category=${article.category}`)}>
              <Text className="text-blue-600 text-xs">{article.category}</Text>
            </Pressable>
            <MaterialIcons name="chevron-right" size={16} color={WikiColors.textLink} />
            <Text className="text-black text-xs font-semibold">{article.title}</Text>
          </View>

          {/* Header */}
          <View className={`mb-5 border-b border-gray-200 pb-3 ${
            isMobile ? 'mb-4 pb-2' : ''
          }`}>
            {/* Category Badge */}
            <View className={`flex-row mb-2.5 ${
              isMobile ? 'mb-2' : ''
            }`}>
              <View 
                className="px-3 py-1 rounded"
                style={{ backgroundColor: getCategoryColor(article.category) + '20' }}>
                <Text 
                  className="text-xs font-bold uppercase tracking-wide"
                  style={{ color: getCategoryColor(article.category) }}>
                  {article.category}
                </Text>
              </View>
            </View>

            {/* Title */}
            <Text className={`text-black font-extrabold mb-1.5 ${
              isMobile ? 'text-xl mb-1' : 'text-2xl'
            }`}>
              {article.title}
            </Text>

            {/* Excerpt */}
            {article.excerpt && (
              <Text className={`text-gray-600 leading-5 ${
                isMobile ? 'text-sm leading-4.5' : 'text-base leading-5'
              }`}>
                {article.excerpt}
              </Text>
            )}
          </View>

          {/* Main Image */}
          {shouldShowMainImage && (
            <View className="mb-5">
              <Image
                source={{ uri: article.imageUrl }}
                className="w-full h-56 rounded-xl bg-gray-100"
                resizeMode="cover"
              />
            </View>
          )}

          {/* Main Content Layout */}
          <View className={`flex-row gap-6 mb-6 ${
            isMobile ? 'flex-col' : ''
          }`}>
            {/* Infobox */}
            {infobox && (
              <View className={`${isMobile ? 'w-full mb-4' : 'w-70 flex-shrink-0'}`}>
                <WikiInfobox data={infobox} />
              </View>
            )}

            {/* Content Section */}
            <View className="flex-1 min-w-0">
              <WikiContentParser content={article.content} />
            </View>
          </View>

          {/* Related Articles */}
          {related.length > 0 && (
            <View className="mt-6 pt-6 border-t border-gray-200">
              <Text className="text-black text-lg font-bold mb-4">Related Articles</Text>
              
              <View className="flex-row flex-wrap gap-3">
                {related.map((relatedArticle) => (
                  <Pressable
                    key={relatedArticle.id}
                    onPress={() => router.push(`/${relatedArticle.slug}` as any)}
                    className="bg-white rounded-lg border border-gray-200 p-4 w-48">
                    <Text className="text-black text-sm font-semibold mb-1" numberOfLines={2}>
                      {relatedArticle.title}
                    </Text>
                    <Text className="text-gray-400 text-xs">
                      {relatedArticle.category}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Footer */}
          <View className="mt-8 pt-4 border-t border-gray-200">
            <Text className="text-gray-400 text-xs">
              Last updated: {new Date(article.updatedAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </ScrollView>
    </>
  );
}
