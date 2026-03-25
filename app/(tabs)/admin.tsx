import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
  Dimensions,
  TouchableWithoutFeedback,
  Image,
  Alert,
} from 'react-native';
import { Button, Card, TextInput, ActivityIndicator, Modal, Portal } from 'react-native-paper';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as ImagePicker from 'expo-image-picker';

import { WikiColors } from '@/constants/theme';
import { WikiTopNav } from '@/components/wiki-top-nav';
import {
  createArticle,
  deleteArticle,
  getArticles,
  getCategories,
  initWikiDatabase,
  updateArticle,
  type Article,
  type Category,
  type InfoboxData,
} from '@/lib/wikiDb';

const { width: screenWidth } = Dimensions.get('window');
const isMobile = screenWidth < 768;

export default function AdminScreen() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);


  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Characters');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [infoboxName, setInfoboxName] = useState('');
  const [infoboxFields, setInfoboxFields] = useState<{ label: string; value: string }[]>([]);

  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);
  const [categoryButtonPressed, setCategoryButtonPressed] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await initWikiDatabase();
      const [articlesData, categoriesData] = await Promise.all([
        getArticles(),
        getCategories(),
      ]);
      setArticles(articlesData);
      setCategories(categoriesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    await loadData();
    setRefreshing(false);
  }, []);

  const resetForm = () => {
    setTitle('');
    setCategory('Characters');
    setExcerpt('');
    setContent('');
    setImageUrl('');
    setInfoboxName('');
    setInfoboxFields([]);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Error', 'Judul dan konten wajib diisi');
      return;
    }

    try {
      const infoboxData: InfoboxData = {
        name: infoboxName.trim(),
        fields: infoboxFields,
      };

      const articleData = {
        title: title.trim(),
        category,
        excerpt: excerpt.trim(),
        content: content.trim(),
        imageUrl: imageUrl.trim(),
        infobox: JSON.stringify(infoboxData),
      };

      if (editingId) {
        await updateArticle(editingId, articleData);
        Alert.alert('Success', 'Artikel berhasil diperbarui');
      } else {
        await createArticle(articleData);
        Alert.alert('Success', 'Artikel berhasil dibuat');
      }

      resetForm();
      await loadData();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to save article');
    }
  };

  const handleEdit = (article: Article) => {
    setTitle(article.title);
    setCategory(article.category);
    setExcerpt(article.excerpt);
    setContent(article.content);
    setImageUrl(article.imageUrl || '');
    
    // Parse infobox
    if (article.infobox) {
      try {
        const infoboxData: InfoboxData = JSON.parse(article.infobox);
        setInfoboxName(infoboxData.name);
        setInfoboxFields(infoboxData.fields);
      } catch {
        setInfoboxName('');
        setInfoboxFields([]);
      }
    } else {
      setInfoboxName('');
      setInfoboxFields([]);
    }
    
    setEditingId(article.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number, title: string) => {
    Alert.alert(
      'Konfirmasi Hapus',
      `Apakah Anda yakin ingin menghapus artikel "${title}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteArticle(id);
              Alert.alert('Success', 'Artikel berhasil dihapus');
              await loadData();
            } catch (err) {
              Alert.alert('Error', err instanceof Error ? err.message : 'Failed to delete article');
            }
          },
        },
      ]
    );
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImageUrl(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Error', 'Gagal memilih gambar');
    }
  };

  const takePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImageUrl(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Error', 'Gagal mengambil foto');
    }
  };

  const addInfoboxField = () => {
    setInfoboxFields([...infoboxFields, { label: '', value: '' }]);
  };

  const updateInfoboxField = (index: number, field: 'label' | 'value', value: string) => {
    const updated = [...infoboxFields];
    updated[index] = { ...updated[index], [field]: value };
    setInfoboxFields(updated);
  };

  const removeInfoboxField = (index: number) => {
    setInfoboxFields(infoboxFields.filter((_, i) => i !== index));
  };

  const getCategoryColor = (catName: string) => {
    const cat = categories.find(c => c.name === catName);
    return cat?.color || WikiColors.accent;
  };

  if (loading && !refreshing && articles.length === 0) {
    return (
      <View className="flex-1 bg-gray-50">
        <WikiTopNav />
        <View className="flex-1 justify-center items-center gap-4">
          <ActivityIndicator size="large" color={WikiColors.accent} />
          <Text className="text-gray-500 text-base">Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <WikiTopNav />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
        <ScrollView 
          className="flex-1"
          contentContainerStyle={isMobile ? { paddingHorizontal: 16 } : undefined}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }>
          <View className="flex-row justify-between items-start mb-4 pb-4 border-b border-gray-200 px-4 pt-4">
          <View>
            <Text className="text-black text-2xl font-extrabold">Kelola Artikel</Text>
            <Text className="text-gray-500 text-sm mt-1">{articles.length} artikel</Text>
          </View>
          <Button
            mode="contained"
            onPress={() => setShowForm(!showForm)}
            buttonColor={WikiColors.accent}
            textColor="#fff"
            icon={showForm ? 'close' : 'plus'}
            className="shadow-sm"
            contentStyle={{ minHeight: 44, paddingHorizontal: 16 }}>
            {showForm ? 'Batal' : 'Artikel Baru'}
          </Button>
        </View>

        {error && (
          <View className="flex-row items-center gap-2 bg-red-50 p-3 rounded-lg mb-4 mx-4">
            <MaterialIcons name="error" size={20} color={WikiColors.error} />
            <Text className="text-red-600 text-sm">{error}</Text>
          </View>
        )}

        {showForm && (
          <Card className="bg-white border border-gray-300 mb-4 mx-4">
            <Card.Content>
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text className="text-black text-lg font-bold mb-4">
                  {editingId ? 'Edit Artikel' : 'Buat Artikel'}
                </Text>

                <TextInput
                  mode="outlined"
                  label="Judul *"
                  value={title}
                  onChangeText={setTitle}
                  className="mb-3 bg-gray-50"
                  outlineColor={WikiColors.border}
                  activeOutlineColor={WikiColors.accent}
                  textColor={WikiColors.textPrimary}
                  placeholder="Judul artikel..."
                />

                {/* Category Dropdown */}
                <View className="mb-3">
                  <Text className="text-gray-500 text-xs mb-1">Kategori *</Text>
                  <View>
                    <Pressable
                      onPressIn={() => setCategoryButtonPressed(true)}
                      onPressOut={() => setCategoryButtonPressed(false)}
                      onPress={() => setCategoryMenuVisible(!categoryMenuVisible)}
                      className={`flex-row items-center justify-between bg-gray-50 rounded-lg border border-gray-300 p-3.5 ${
                        categoryButtonPressed ? 'bg-white border-blue-200' : ''
                      }`}>
                      <Text className="text-black text-base">{category}</Text>
                      <MaterialIcons 
                        name={categoryMenuVisible ? "arrow-drop-up" : "arrow-drop-down"} 
                        size={24} 
                        color={WikiColors.textSecondary} 
                      />
                    </Pressable>
                    
                    {categoryMenuVisible && (
                      <View className="absolute top-0 left-0 right-0 bottom-0 z-50">
                        <TouchableWithoutFeedback onPress={() => setCategoryMenuVisible(false)}>
                          <View className="flex-1 bg-transparent" />
                        </TouchableWithoutFeedback>
                        <View className="absolute top-14 left-0 right-0 bg-white rounded-xl border border-gray-300 max-h-60 shadow-lg z-50 py-2">
                          {categories.map((cat, index) => (
                            <View key={cat.id}>
                              <Pressable
                                onPress={() => {
                                  setCategory(cat.name);
                                  setCategoryMenuVisible(false);
                                }}
                                className={`flex-row items-center justify-between px-4 py-3 mx-1 my-0.5 rounded-lg bg-gray-50 ${
                                  category === cat.name ? 'bg-blue-50 border border-blue-300' : ''
                                }`}>
                                <Text className={`text-black text-base ${
                                  category === cat.name ? 'text-blue-600 font-semibold' : ''
                                }`}>
                                  {cat.name}
                                </Text>
                                {category === cat.name && (
                                  <MaterialIcons name="check" size={20} color={WikiColors.accent} />
                                )}
                              </Pressable>
                              {index < categories.length - 1 && (
                                <View className="h-px bg-gray-300 mx-4 opacity-50" />
                              )}
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                </View>

                <TextInput
                  mode="outlined"
                  label="Ringkasan"
                  value={excerpt}
                  onChangeText={setExcerpt}
                  className="mb-3 bg-gray-50"
                  outlineColor={WikiColors.border}
                  activeOutlineColor={WikiColors.accent}
                  textColor={WikiColors.textPrimary}
                  placeholder="Ringkasan singkat artikel..."
                  multiline
                  numberOfLines={3}
                />

                <TextInput
                  mode="outlined"
                  label="Konten * (Markdown didukung)"
                  value={content}
                  onChangeText={setContent}
                  className="mb-3 bg-gray-50"
                  style={{ minHeight: 150 }}
                  outlineColor={WikiColors.border}
                  activeOutlineColor={WikiColors.accent}
                  textColor={WikiColors.textPrimary}
                  placeholder="Tulis konten artikel di sini..."
                  multiline
                  numberOfLines={10}
                />

                <Text className="text-black text-base font-bold mt-4 mb-3">Gambar</Text>
                
                {/* Image Preview */}
                {imageUrl ? (
                  <View className="relative mb-3">
                    <Image 
                      source={{ uri: imageUrl }} 
                      className="w-full h-48 rounded-lg bg-gray-50"
                      resizeMode="cover"
                    />
                    <Pressable
                      onPress={() => setImageUrl('')}
                      className="absolute top-2 right-2 bg-black/60 rounded-full w-6 h-6 justify-center items-center">
                      <MaterialIcons name="close" size={20} color="#fff" />
                    </Pressable>
                  </View>
                ) : null}

                {/* Image Input Options */}
                <View className="mb-4">
                  <TextInput
                    mode="outlined"
                    label="URL Gambar"
                    value={imageUrl}
                    onChangeText={setImageUrl}
                    className="mb-3 bg-gray-50"
                    outlineColor={WikiColors.border}
                    activeOutlineColor={WikiColors.accent}
                    textColor={WikiColors.textPrimary}
                    placeholder="Link gambar..."
                  />
                  
                  <View className="flex-row gap-2 mt-2">
                    <Button
                      mode="outlined"
                      onPress={pickImage}
                      textColor={WikiColors.textSecondary}
                      className="flex-1 border-gray-300"
                      icon="image">
                      Galeri
                    </Button>
                    <Button
                      mode="outlined"
                      onPress={takePhoto}
                      textColor={WikiColors.textSecondary}
                      className="flex-1 border-gray-300"
                      icon="camera">
                      Kamera
                    </Button>
                  </View>
                </View>

                {/* Infobox Fields */}
                <Text className="text-black text-base font-bold mt-4 mb-3">Info Box</Text>
                
                <TextInput
                  mode="outlined"
                  label="Nama Info Box"
                  value={infoboxName}
                  onChangeText={setInfoboxName}
                  className="mb-3 bg-gray-50"
                  outlineColor={WikiColors.border}
                  activeOutlineColor={WikiColors.accent}
                  textColor={WikiColors.textPrimary}
                  placeholder="Contoh: Karakter Information"
                />

                {infoboxFields.map((field, index) => (
                  <View key={index} className="flex-row items-center gap-2 mb-2">
                    <TextInput
                      mode="outlined"
                      label="Label"
                      value={field.label}
                      onChangeText={(value) => updateInfoboxField(index, 'label', value)}
                      className="flex-1 bg-gray-50"
                      outlineColor={WikiColors.border}
                      activeOutlineColor={WikiColors.accent}
                      textColor={WikiColors.textPrimary}
                    />
                    <TextInput
                      mode="outlined"
                      label="Value"
                      value={field.value}
                      onChangeText={(value) => updateInfoboxField(index, 'value', value)}
                      className="flex-1.5 bg-gray-50"
                      outlineColor={WikiColors.border}
                      activeOutlineColor={WikiColors.accent}
                      textColor={WikiColors.textPrimary}
                    />
                    <Pressable
                      onPress={() => removeInfoboxField(index)}
                      className="p-2">
                      <MaterialIcons name="remove-circle" size={24} color={WikiColors.error} />
                    </Pressable>
                  </View>
                ))}

                <Button
                  mode="outlined"
                  onPress={addInfoboxField}
                  className="mb-4 border-gray-300"
                  icon="plus">
                  Tambah Field
                </Button>

                {/* Form Actions */}
                <View className="flex-row gap-3">
                  <Button
                    mode="contained"
                    onPress={handleSave}
                    className="flex-1 shadow-sm"
                    buttonColor={WikiColors.accent}
                    textColor="#fff"
                    contentStyle={isMobile ? { minHeight: 48 } : undefined}>
                    {editingId ? 'Update' : 'Simpan'}
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={resetForm}
                    className="flex-1 border-gray-300"
                    textColor={WikiColors.textSecondary}
                    contentStyle={isMobile ? { minHeight: 48 } : undefined}>
                    Batal
                  </Button>
                </View>
              </ScrollView>
            </Card.Content>
          </Card>
        )}

        {/* Articles List */}
        <View className="flex-1 px-4">
          <FlatList
            data={articles}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            renderItem={({ item }) => (
              <Card className="bg-white border border-gray-300 mb-3">
                <Card.Content className="p-4">
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-row items-center gap-2">
                      <Text className="text-black text-base font-bold">{item.title}</Text>
                      <View 
                        className="px-2 py-0.5 rounded"
                        style={{ backgroundColor: getCategoryColor(item.category) + '20' }}>
                        <Text 
                          className="text-xs font-bold uppercase"
                          style={{ color: getCategoryColor(item.category) }}>
                          {item.category}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-gray-400 text-xs">
                      {new Date(item.updatedAt).toLocaleDateString()}
                    </Text>
                  </View>
                  {item.excerpt && (
                    <Text className="text-gray-600 text-sm mt-1">{item.excerpt}</Text>
                  )}
                </Card.Content>
                <Card.Actions className={`border-t border-gray-300 px-4 py-2 gap-2 ${
                  isMobile ? 'gap-3' : ''
                }`}>
                  <Button
                    mode="outlined"
                    onPress={() => handleEdit(item)}
                    className={`flex-1 border-gray-300 ${isMobile ? 'min-h-11' : ''}`}
                    textColor={WikiColors.textSecondary}
                    icon="pencil">
                    Edit
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={() => handleDelete(item.id, item.title)}
                    className={`flex-1 border-red-300 ${isMobile ? 'min-h-11' : ''}`}
                    textColor="#DC2626"
                    icon="delete">
                    Hapus
                  </Button>
                </Card.Actions>
              </Card>
            )}
            ListEmptyComponent={
              <View className="p-10 items-center gap-3">
                <MaterialIcons name="article" size={48} color={WikiColors.textMuted} />
                <Text className="text-gray-400 text-base">Belum ada artikel</Text>
              </View>
            }
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </View>
  );
}
