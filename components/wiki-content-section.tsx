import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { WikiColors } from '@/constants/theme';

interface WikiContentSectionProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

export function WikiContentSection({ title, children, defaultExpanded = true }: WikiContentSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setExpanded(!expanded)} style={styles.header}>
        <Text style={styles.headerText}>{title}</Text>
        <MaterialIcons 
          name={expanded ? 'expand-less' : 'expand-more'} 
          size={20} 
          color={WikiColors.textSecondary} 
        />
      </Pressable>
      {expanded && (
        <View style={styles.content}>
          {children}
        </View>
      )}
    </View>
  );
}

// Simple markdown parser for wiki content
interface WikiContentParserProps {
  content: string;
}

export function WikiContentParser({ content }: WikiContentParserProps) {
  // Split content into sections based on ## headers
  const sections = content.split(/(?=##\s)/).filter(Boolean);

  return (
    <View style={styles.parserContainer}>
      {sections.map((section, index) => {
        const lines = section.trim().split('\n');
        const titleMatch = lines[0].match(/^##\s+(.+)$/);
        
        if (titleMatch) {
          const title = titleMatch[1];
          const bodyLines = lines.slice(1);
          
          return (
            <WikiContentSection key={index} title={title} defaultExpanded={true}>
              {bodyLines.map((line, lineIndex) => {
                const trimmedLine = line.trim();
                if (!trimmedLine) return null;
                
                // Handle bullet points
                if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
                  return (
                    <View key={lineIndex} style={styles.bulletPoint}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.bulletText}>{trimmedLine.slice(2)}</Text>
                    </View>
                  );
                }
                
                // Handle bold text **text**
                const parts = trimmedLine.split(/(\*\*[^*]+\*\*)/g);
                
                return (
                  <Text key={lineIndex} style={styles.paragraph}>
                    {parts.map((part, partIndex) => {
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return (
                          <Text key={partIndex} style={styles.boldText}>
                            {part.slice(2, -2)}
                          </Text>
                        );
                      }
                      return <Text key={partIndex}>{part}</Text>;
                    })}
                  </Text>
                );
              })}
            </WikiContentSection>
          );
        }
        
        // No header, just content
        return (
          <View key={index} style={styles.noHeaderContent}>
            {lines.map((line, lineIndex) => (
              line.trim() ? <Text key={lineIndex} style={styles.paragraph}>{line}</Text> : null
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  parserContainer: {
    gap: 8,
  },
  container: {
    backgroundColor: WikiColors.bgSecondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: WikiColors.border,
    marginBottom: 8,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: WikiColors.bgTertiary,
    borderBottomWidth: 1,
    borderBottomColor: WikiColors.border,
  },
  headerText: {
    color: WikiColors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  content: {
    padding: 16,
    gap: 8,
  },
  paragraph: {
    color: WikiColors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  boldText: {
    color: WikiColors.textPrimary,
    fontWeight: '700',
  },
  bulletPoint: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 8,
  },
  bullet: {
    color: WikiColors.accent,
    fontSize: 14,
  },
  bulletText: {
    color: WikiColors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    flex: 1,
  },
  noHeaderContent: {
    gap: 8,
  },
});
