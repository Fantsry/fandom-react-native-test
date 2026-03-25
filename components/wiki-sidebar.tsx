import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View, Modal, Dimensions } from 'react-native';
import { Button, TextInput } from 'react-native-paper';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { WikiColors } from '@/constants/theme';
import { createCategory, type Category } from '@/lib/wikiDb.native';

interface WikiSidebarProps {
  categories: Category[];
  selectedCategory?: string;
  onCategorySelect?: (category: string) => void;
  onCategoryCreated?: () => void;
}

const navItems = [
  { name: 'Home', icon: 'home', route: '/' },
  { name: 'Explore', icon: 'explore', route: '/explore' },
  { name: 'Categories', icon: 'category', route: '/categories' },
  { name: 'Recent Changes', icon: 'history', route: '/recent' },
  { name: 'Saved', icon: 'bookmark', route: '/saved' },
];

export function WikiSidebar({ categories, selectedCategory, onCategorySelect, onCategoryCreated }: WikiSidebarProps) {
  const router = useRouter();
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);
  
  const isMobile = screenWidth < 768;

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    setLoading(true);
    try {
      const colors = ['#ff5a1f', '#34c759', '#ffd60a', '#8b5cf6', '#ff3b30', '#00d6d6', '#0a84ff'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      await createCategory({
        name: newCategoryName.trim(),
        description: newCategoryDescription.trim() || undefined,
        icon: 'folder',
        color: randomColor,
      });
      
      setNewCategoryName('');
      setNewCategoryDescription('');
      setShowAddCategory(false);
      onCategoryCreated?.();
    } catch (err) {
      console.error('Failed to create category:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className={`bg-white border-r border-gray-200 ${
      isMobile ? 'absolute inset-y-0 left-0 w-72 z-50' : 'w-64'
    }`}>
      <ScrollView 
        className="flex-1"
        showsVerticalScrollIndicator={false}>
        
        {/* Navigation Items */}
        <View className="p-4 border-b border-gray-200">
          <Text className="text-black text-lg font-bold mb-3">Navigation</Text>
          {navItems.map((item) => (
            <Pressable
              key={item.name}
              onPress={() => router.push(item.route as any)}
              className="flex-row items-center gap-3 p-2 rounded-lg mb-1">
              <MaterialIcons name={item.icon as any} size={20} color={WikiColors.textSecondary} />
              <Text className="text-gray-700 text-sm font-medium">{item.name}</Text>
            </Pressable>
          ))}
        </View>

        {/* Categories */}
        <View className="p-4 flex-1">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-black text-lg font-bold">Categories</Text>
            <Pressable
              onPress={() => setShowAddCategory(true)}
              className="p-1.5 rounded-lg bg-blue-50">
              <MaterialIcons name="add" size={18} color={WikiColors.accent} />
            </Pressable>
          </View>

          {categories.length === 0 ? (
            <View className="items-center py-8">
              <MaterialIcons name="folder-open" size={32} color={WikiColors.textMuted} />
              <Text className="text-gray-400 text-sm mt-2">No categories yet</Text>
              <Pressable
                onPress={() => setShowAddCategory(true)}
                className="mt-3 bg-blue-600 px-3 py-1.5 rounded-lg">
                <Text className="text-white text-sm font-medium">Create Category</Text>
              </Pressable>
            </View>
          ) : (
            categories.map((category) => (
              <Pressable
                key={category.id}
                onPress={() => {
                  onCategorySelect?.(category.name);
                  router.push(`/?category=${category.name}` as any);
                }}
                className={`flex-row items-center gap-3 p-2 rounded-lg mb-1 ${
                  selectedCategory === category.name ? 'bg-blue-50' : ''
                }`}>
                <View 
                  className="w-5 h-5 rounded-full"
                  style={{ backgroundColor: category.color || WikiColors.accent }}
                />
                <Text className={`text-sm font-medium flex-1 ${
                  selectedCategory === category.name ? 'text-blue-600' : 'text-gray-700'
                }`}>
                  {category.name}
                </Text>
                {category.description && (
                  <Text className="text-gray-400 text-xs" numberOfLines={1}>
                    {category.description}
                  </Text>
                )}
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      {/* Add Category Modal */}
      <Modal
        visible={showAddCategory}
        animationType="slide"
        presentationStyle={isMobile ? "pageSheet" : "formSheet"}
        onRequestClose={() => setShowAddCategory(false)}>
        <View className="flex-1 bg-white p-6">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-black text-xl font-bold">Create Category</Text>
            <Pressable onPress={() => setShowAddCategory(false)}>
              <MaterialIcons name="close" size={24} color={WikiColors.textSecondary} />
            </Pressable>
          </View>

          <View className="space-y-4">
            <TextInput
              mode="outlined"
              label="Category Name *"
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              className="bg-gray-50"
              outlineColor={WikiColors.border}
              activeOutlineColor={WikiColors.accent}
              textColor={WikiColors.textPrimary}
              placeholder="Enter category name..."
            />

            <TextInput
              mode="outlined"
              label="Description"
              value={newCategoryDescription}
              onChangeText={setNewCategoryDescription}
              className="bg-gray-50"
              outlineColor={WikiColors.border}
              activeOutlineColor={WikiColors.accent}
              textColor={WikiColors.textPrimary}
              placeholder="Optional description..."
              multiline
              numberOfLines={3}
            />
          </View>

          <View className="flex-row gap-3 mt-8">
            <Button
              mode="outlined"
              onPress={() => setShowAddCategory(false)}
              className="flex-1 border-gray-300"
              textColor={WikiColors.textSecondary}>
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleCreateCategory}
              disabled={loading || !newCategoryName.trim()}
              className="flex-1"
              buttonColor={WikiColors.accent}
              textColor="#fff"
              loading={loading}>
              Create
            </Button>
          </View>
        </View>
      </Modal>
    </View>
  );
}
