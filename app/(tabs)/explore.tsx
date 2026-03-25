import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View, Dimensions, ScrollView } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { ArticleCard } from '@/components/article-card';
import { WikiColors } from '@/constants/theme';
import { WikiTopNav } from '@/components/wiki-top-nav';
import { WikiSidebar } from '@/components/wiki-sidebar';
import {
  getArticles,
  getCategories,
  initWikiDatabase,
  searchArticles,
  type Article,
  type Category,
} from '@/lib/wikiDb';

export default function WikiExploreScreen() {
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchMode, setSearchMode] = useState(false);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);
  
  const isMobile = screenWidth < 768;
  const showSidebar = !isMobile;

  const loadData = useCallback(async () => {
    try {
      setError(null);
      await initWikiDatabase();
      const [articlesData, categoriesData] = await Promise.all([
        getArticles(selectedCategory === 'All' ? undefined : selectedCategory),
        getCategories(),
      ]);
      setArticles(articlesData);
      setCategories(categoriesData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenWidth(window.width);
    });
    return () => subscription?.remove();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchMode(false);
      loadData();
      return;
    }

    setSearchMode(true);
    setLoading(true);
    try {
      const results = await searchArticles(query);
      setArticles(results);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setSearchMode(false);
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <ScrollView style={styles.scrollContainer}>
          <WikiTopNav onSearch={handleSearch} />
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={WikiColors.accent} />
            <Text style={styles.loadingText}>Loading Game Wiki...</Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WikiTopNav onSearch={handleSearch} />

      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={isMobile ? styles.mobileScrollContent : undefined}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={WikiColors.accent}
          />
        }>
        <View style={[styles.content, isMobile && styles.mobileContent]}>
          {showSidebar && (
            <WikiSidebar
              categories={categories}
              selectedCategory={selectedCategory}
              onCategorySelect={handleCategorySelect}
              onCategoryCreated={loadData}
            />
          )}

          <View style={[styles.mainContent, isMobile && styles.mobileMainContent]}>
            <View style={[styles.mainHeader, isMobile && styles.mobileHeader]}>
              <View>
                <Text style={[styles.mainTitle, isMobile && styles.mobileTitle]}>
                  {searchMode
                    ? 'Search Results'
                    : selectedCategory === 'All'
                      ? 'All Articles'
                      : selectedCategory}
                </Text>
                <Text style={[styles.mainSubtitle, isMobile && styles.mobileSubtitle]}>
                  {searchMode
                    ? `${articles.length} results found`
                    : `${articles.length} articles`}
                </Text>
              </View>
              <MaterialIcons name="sports-esports" size={isMobile ? 24 : 32} color={WikiColors.accent} />
            </View>

            {error ? (
              <View style={styles.errorContainer}>
                <MaterialIcons name="error" size={48} color={WikiColors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : (
              <FlatList
                data={articles}
                keyExtractor={(item) => String(item.id)}
                scrollEnabled={false}
                renderItem={({ item }) => <ArticleCard article={item} />}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <MaterialIcons name="article" size={64} color={WikiColors.textMuted} />
                    <Text style={styles.emptyTitle}>No articles found</Text>
                    <Text style={styles.emptySubtitle}>
                      {searchMode
                        ? 'Try a different search term'
                        : 'Create your first article in the Manage tab'}
                    </Text>
                  </View>
                }
                contentContainerStyle={articles.length === 0 ? styles.emptyList : undefined}
              />
            )}
          </View>

          {showSidebar && (
            <View style={styles.rightSidebar}>
              <View style={styles.rightSection}>
                <Text style={styles.rightSectionTitle}>Recently Updated</Text>
                {articles.slice(0, 5).map((article) => (
                  <ArticleCard key={article.id} article={article} compact />
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WikiColors.bgPrimary,
  },
  scrollContainer: {
    flex: 1,
  },
  mobileScrollContent: {
    paddingHorizontal: 12,
    paddingTop: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: WikiColors.textSecondary,
    fontSize: 16,
  },
  content: {
    flexDirection: 'row',
  },
  mobileContent: {
    flexDirection: 'column',
  },
  mainContent: {
    flex: 1,
    padding: 24,
  },
  mobileMainContent: {
    padding: 12,
    paddingTop: 0,
    minHeight: '100%',
  },
  mainHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: WikiColors.border,
  },
  mainTitle: {
    color: WikiColors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  mainSubtitle: {
    color: WikiColors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  rightSidebar: {
    width: 320,
    padding: 20,
    borderLeftWidth: 1,
    borderLeftColor: WikiColors.border,
    backgroundColor: WikiColors.bgPrimary,
  },
  rightSection: {
    marginBottom: 24,
  },
  rightSectionTitle: {
    color: WikiColors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  errorText: {
    color: WikiColors.error,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyTitle: {
    color: WikiColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: WikiColors.textSecondary,
    fontSize: 13,
  },
  // Mobile specific styles
  mobileHeader: {
    paddingTop: 8,
  },
  mobileTitle: {
    fontSize: 18,
  },
  mobileSubtitle: {
    fontSize: 11,
  },
});
