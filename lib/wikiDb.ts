// Native database exports for mobile app (iOS/Android)

export type {
  Article,
  Category,
  InfoboxData,
} from './wikiDb.native';

export {
  initWikiDatabase,
  getCategories,
  createCategory,
  deleteCategory,
  getArticles,
  getArticleBySlug,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  searchArticles,
  getRelatedArticles,
} from './wikiDb.native';
