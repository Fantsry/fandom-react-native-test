import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { WikiColors } from '@/constants/theme';
import type { InfoboxData } from '../lib/wikiDb';

interface WikiInfoboxProps {
  data: InfoboxData;
}

export function WikiInfobox({ data }: WikiInfoboxProps) {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>{data.name}</Text>
      </View>

      {/* Image */}
      {data.image ? (
        <View style={styles.imageContainer}>
          <Image source={{ uri: data.image }} style={styles.image} resizeMode="cover" />
        </View>
      ) : (
        <View style={styles.imagePlaceholder}>
          <MaterialIcons name="image" size={40} color={WikiColors.textMuted} />
          <Text style={styles.imagePlaceholderText}>No Image</Text>
        </View>
      )}

      {/* Fields */}
      <View style={styles.fieldsContainer}>
        {data.fields && data.fields.length > 0 ? (
          data.fields.map((field, index) => (
            <View key={index} style={styles.field}>
              <Text style={styles.fieldLabel}>{field.label}</Text>
              <Text style={styles.fieldValue}>{field.value}</Text>
            </View>
          ))
        ) : (
          <View style={styles.noFieldsContainer}>
            <Text style={styles.noFieldsText}>No additional information</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 280,
    backgroundColor: WikiColors.bgSecondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: WikiColors.border,
    overflow: 'hidden',
  },
  header: {
    backgroundColor: WikiColors.bgTertiary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: WikiColors.border,
  },
  headerText: {
    color: WikiColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  imageContainer: {
    width: '100%',
    height: 200,
    backgroundColor: WikiColors.bgTertiary,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: 150,
    backgroundColor: WikiColors.bgTertiary,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  imagePlaceholderText: {
    color: WikiColors.textMuted,
    fontSize: 12,
  },
  fieldsContainer: {
    padding: 12,
  },
  field: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: WikiColors.border,
  },
  fieldLabel: {
    color: WikiColors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  fieldValue: {
    color: WikiColors.textLink,
    fontSize: 13,
  },
  noFieldsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noFieldsText: {
    color: WikiColors.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
  },
});
