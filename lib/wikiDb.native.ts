import * as SQLite from 'expo-sqlite';

// Wiki Article Types
export type Article = {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  imageUrl?: string;
  infobox?: string; // JSON string for infobox data
  createdAt: string;
  updatedAt: string;
};

export type InfoboxData = {
  name: string;
  image?: string;
  fields: { label: string; value: string }[];
};

// Category Type
export type Category = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  createdAt: string;
};

const DB_NAME = 'game_wiki.sqlite';

let db: SQLite.SQLiteDatabase | null = null;

function getDb() {
  if (db) return db;
  db = SQLite.openDatabaseSync(DB_NAME);
  return db;
}

function nowIso() {
  return new Date().toISOString();
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 100);
}

// Initialize Database
export async function initWikiDatabase() {
  const dbInstance = getDb();

  // Create categories table
  await dbInstance.execAsync(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      icon TEXT,
      color TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Create articles table
  await dbInstance.execAsync(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      excerpt TEXT,
      content TEXT NOT NULL,
      image_url TEXT,
      infobox TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Seed categories if empty
  const catCount = await dbInstance.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM categories;'
  );

  if ((catCount?.count ?? 0) === 0) {
    const categories: Omit<Category, 'id'>[] = [
      { name: 'Characters', slug: 'characters', description: 'Game characters and NPCs', icon: 'person', color: '#ff5a1f', createdAt: nowIso() },
      { name: 'Locations', slug: 'locations', description: 'Game maps and areas', icon: 'location-on', color: '#34c759', createdAt: nowIso() },
      { name: 'Items', slug: 'items', description: 'Weapons, tools, and collectibles', icon: 'inventory', color: '#ffd60a', createdAt: nowIso() },
      { name: 'Lore', slug: 'lore', description: 'Story and background', icon: 'menu-book', color: '#8b5cf6', createdAt: nowIso() },
      { name: 'Enemies', slug: 'enemies', description: 'Bosses and hostile entities', icon: 'warning', color: '#ff3b30', createdAt: nowIso() },
    ];

    for (const cat of categories) {
      await dbInstance.runAsync(
        'INSERT INTO categories (name, slug, description, icon, color, created_at) VALUES (?, ?, ?, ?, ?, ?);',
        [cat.name, cat.slug, cat.description || null, cat.icon || null, cat.color || null, cat.createdAt]
      );
    }
  }

  // Seed demo articles if empty
  const articleCount = await dbInstance.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM articles;'
  );

  if ((articleCount?.count ?? 0) === 0) {
    const demoArticles: Omit<Article, 'id'>[] = [
      {
        title: 'Freddy Fazbear',
        slug: 'freddy-fazbear',
        category: 'Characters',
        excerpt: 'The titular mascot and lead vocalist of Freddy Fazbear\'s Pizza.',
        content: `## Overview
Freddy Fazbear is the main mascot and lead vocalist of Freddy Fazbear's Pizza. He is an animatronic bear entertainer who performs on stage alongside his bandmates.

## Appearance
Freddy is a brown animatronic bear with a black top hat, bow tie, and microphone. He has blue eyes that turn white in the dark.

## Behavior
During the day, Freddy performs for children. At night, he becomes hostile and attempts to reach the security office.

## History
Freddy Fazbear's Pizza was established in the 1980s as a family entertainment center. The animatronics were designed to entertain children during the day.

## Trivia
- Freddy's signature song is "Toreador March"
- He is the leader of the band
- His laugh is iconic in the series`,
        imageUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/3/33/Five_Nights_at_Freddy%27s_logo.svg/1200px-Five_Nights_at_Freddy%27s_logo.svg.png',
        infobox: JSON.stringify({
          name: 'Freddy Fazbear',
          image: 'https://static.wikia.nocookie.net/freddy-fazbears-pizza/images/f/f8/Freddy_Fazbear.png',
          fields: [
            { label: 'Owner', value: 'Fazbear Entertainment' },
            { label: 'Creation Date', value: '1980s (Estimated)' },
            { label: 'Class', value: 'Animatronic Bear' },
            { label: 'Model', value: 'Classic Freddy' },
            { label: 'Color', value: 'Brown' },
            { label: 'Eye Color', value: 'Blue' },
            { label: 'Gender', value: 'He/Him' },
          ]
        } as InfoboxData),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      },
      {
        title: 'Bonnie the Rabbit',
        slug: 'bonnie-the-rabbit',
        category: 'Characters',
        excerpt: 'The guitarist of Freddy Fazbear\'s band and one of the main animatronics.',
        content: `## Overview
Bonnie is the guitarist in Freddy Fazbear's band. He is a purple/blue animatronic rabbit who plays the electric guitar on stage.

## Appearance
Bonnie is a lavender animatronic rabbit with a red bow tie. He plays a red electric guitar and has long ears.

## Behavior
Bonnie is known for being the most active animatronic, often leaving the stage first to hunt for the player.

## Trivia
- Bonnie is the only animatronic without eyebrows
- His guitar is named after him
- He is often considered the scariest by fans`,
        imageUrl: '',
        infobox: JSON.stringify({
          name: 'Bonnie the Rabbit',
          fields: [
            { label: 'Class', value: 'Animatronic Rabbit' },
            { label: 'Color', value: 'Lavender/Blue' },
            { label: 'Occupation', value: 'Guitarist' },
            { label: 'Instrument', value: 'Red Electric Guitar' },
          ]
        } as InfoboxData),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      },
      {
        title: 'Freddy Fazbear\'s Pizza',
        slug: 'freddy-fazbears-pizza',
        category: 'Locations',
        excerpt: 'The main setting of the Five Nights at Freddy\'s series.',
        content: `## Overview
Freddy Fazbear's Pizza is a family restaurant and entertainment center that serves as the primary setting of the series.

## Layout
The establishment includes:
- Show Stage (where the animatronics perform)
- Dining Area
- Backstage
- Pirate Cove
- Restrooms
- Kitchen
- Supply Closet

## History
The pizzeria was established in the 1980s and has gone through several iterations due to various incidents.

## Trivia
- The restaurant is similar to real family entertainment centers like Chuck E. Cheese
- It features animatronic characters that perform for children`,
        imageUrl: '',
        infobox: JSON.stringify({
          name: 'Freddy Fazbear\'s Pizza',
          fields: [
            { label: 'Type', value: 'Family Restaurant' },
            { label: 'Owner', value: 'Fazbear Entertainment' },
            { label: 'Established', value: '1980s' },
            { label: 'Status', value: 'Closed/Abandoned' },
          ]
        } as InfoboxData),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      },
      {
        title: 'Flashlight',
        slug: 'flashlight',
        category: 'Items',
        excerpt: 'A crucial tool used by night guards to defend against animatronics.',
        content: `## Overview
The Flashlight is the primary tool given to night guards at Freddy Fazbear's Pizza. It serves both as a light source and as a defensive mechanism.

## Usage
- Lights up dark areas
- Can be used to deter certain animatronics
- Battery life must be managed carefully

## Gameplay
In various games, the flashlight mechanics differ:
- FNAF 2: Used to check vents and deter animatronics
- FNAF 4: Used to check doors and closet

## Trivia
- The flashlight has limited battery
- It is the most iconic item in the series`,
        imageUrl: '',
        infobox: JSON.stringify({
          name: 'Flashlight',
          fields: [
            { label: 'Type', value: 'Tool/Weapon' },
            { label: 'Usage', value: 'Light source / Defense' },
            { label: 'Power', value: 'Battery' },
            { label: 'Users', value: 'Night Guards' },
          ]
        } as InfoboxData),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      },
    ];

    for (const article of demoArticles) {
      await dbInstance.runAsync(
        `INSERT INTO articles (title, slug, category, excerpt, content, image_url, infobox, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          article.title,
          article.slug,
          article.category,
          article.excerpt,
          article.content,
          article.imageUrl || null,
          article.infobox || null,
          article.createdAt,
          article.updatedAt,
        ]
      );
    }
  }
}

// Get all categories
export async function getCategories(): Promise<Category[]> {
  const dbInstance = getDb();
  const rows = await dbInstance.getAllAsync<{
    id: number;
    name: string;
    slug: string;
    description: string | null;
    icon: string | null;
    color: string | null;
    created_at: string;
  }>('SELECT * FROM categories ORDER BY name;');

  return rows.map(row => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? undefined,
    icon: row.icon ?? undefined,
    color: row.color ?? undefined,
    createdAt: row.created_at,
  }));
}

// Get all articles
export async function getArticles(category?: string): Promise<Article[]> {
  const dbInstance = getDb();
  
  let query = `
    SELECT 
      id, title, slug, category, excerpt, content, image_url as imageUrl, 
      infobox, created_at as createdAt, updated_at as updatedAt
    FROM articles
  `;
  const params: string[] = [];

  if (category && category !== 'All') {
    query += ' WHERE category = ?';
    params.push(category);
  }
  
  query += ' ORDER BY updated_at DESC;';

  const rows = await dbInstance.getAllAsync<{
    id: number;
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    imageUrl: string | null;
    infobox: string | null;
    createdAt: string;
    updatedAt: string;
  }>(query, params);

  return rows.map(row => ({
    ...row,
    imageUrl: row.imageUrl ?? undefined,
    infobox: row.infobox ?? undefined,
  }));
}

// Get article by slug
export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const dbInstance = getDb();
  const row = await dbInstance.getFirstAsync<{
    id: number;
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    imageUrl: string | null;
    infobox: string | null;
    createdAt: string;
    updatedAt: string;
  }>(
    `SELECT 
      id, title, slug, category, excerpt, content, image_url as imageUrl, 
      infobox, created_at as createdAt, updated_at as updatedAt
    FROM articles WHERE slug = ?;`,
    [slug]
  );

  if (!row) return null;

  return {
    ...row,
    imageUrl: row.imageUrl ?? undefined,
    infobox: row.infobox ?? undefined,
  };
}

// Get article by id
export async function getArticleById(id: number): Promise<Article | null> {
  const dbInstance = getDb();
  const row = await dbInstance.getFirstAsync<{
    id: number;
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    imageUrl: string | null;
    infobox: string | null;
    createdAt: string;
    updatedAt: string;
  }>(
    `SELECT 
      id, title, slug, category, excerpt, content, image_url as imageUrl, 
      infobox, created_at as createdAt, updated_at as updatedAt
    FROM articles WHERE id = ?;`,
    [id]
  );

  if (!row) return null;

  return {
    ...row,
    imageUrl: row.imageUrl ?? undefined,
    infobox: row.infobox ?? undefined,
  };
}

// Create article
export async function createArticle(
  data: Omit<Article, 'id' | 'slug' | 'createdAt' | 'updatedAt'>
): Promise<number> {
  const dbInstance = getDb();
  const slug = generateSlug(data.title);
  const now = nowIso();

  const res = await dbInstance.runAsync(
    `INSERT INTO articles (title, slug, category, excerpt, content, image_url, infobox, created_at, updated_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      data.title,
      slug,
      data.category,
      data.excerpt,
      data.content,
      data.imageUrl || null,
      data.infobox || null,
      now,
      now,
    ]
  );

  return res.lastInsertRowId;
}

// Update article
export async function updateArticle(
  id: number,
  data: Omit<Article, 'id' | 'slug' | 'createdAt' | 'updatedAt'> & { slug?: string }
): Promise<void> {
  const dbInstance = getDb();
  const now = nowIso();

  await dbInstance.runAsync(
    `UPDATE articles 
     SET title = ?, category = ?, excerpt = ?, content = ?, image_url = ?, infobox = ?, updated_at = ?
     WHERE id = ?;`,
    [
      data.title,
      data.category,
      data.excerpt,
      data.content,
      data.imageUrl || null,
      data.infobox || null,
      now,
      id,
    ]
  );
}

// Delete article
export async function deleteArticle(id: number): Promise<void> {
  const dbInstance = getDb();
  await dbInstance.runAsync('DELETE FROM articles WHERE id = ?;', [id]);
}

// Search articles
export async function searchArticles(query: string): Promise<Article[]> {
  const dbInstance = getDb();
  const searchTerm = `%${query.toLowerCase()}%`;

  const rows = await dbInstance.getAllAsync<{
    id: number;
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    imageUrl: string | null;
    infobox: string | null;
    createdAt: string;
    updatedAt: string;
  }>(
    `SELECT 
      id, title, slug, category, excerpt, content, image_url as imageUrl, 
      infobox, created_at as createdAt, updated_at as updatedAt
    FROM articles 
    WHERE LOWER(title) LIKE ? OR LOWER(content) LIKE ? OR LOWER(category) LIKE ?
    ORDER BY title;`,
    [searchTerm, searchTerm, searchTerm]
  );

  return rows.map(row => ({
    ...row,
    imageUrl: row.imageUrl ?? undefined,
    infobox: row.infobox ?? undefined,
  }));
}

// Create category
export async function createCategory(
  data: Omit<Category, 'id' | 'slug' | 'createdAt'>
): Promise<number> {
  const dbInstance = getDb();
  const slug = generateSlug(data.name);
  const now = nowIso();

  const res = await dbInstance.runAsync(
    `INSERT INTO categories (name, slug, description, icon, color, created_at) 
     VALUES (?, ?, ?, ?, ?, ?);`,
    [
      data.name,
      slug,
      data.description || null,
      data.icon || null,
      data.color || null,
      now,
    ]
  );

  return res.lastInsertRowId;
}

// Delete category
export async function deleteCategory(id: number): Promise<void> {
  const dbInstance = getDb();
  await dbInstance.runAsync('DELETE FROM categories WHERE id = ?;', [id]);
}

// Get related articles (same category, excluding current)
export async function getRelatedArticles(category: string, excludeId: number, limit = 4): Promise<Article[]> {
  const dbInstance = getDb();

  const rows = await dbInstance.getAllAsync<{
    id: number;
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    imageUrl: string | null;
    infobox: string | null;
    createdAt: string;
    updatedAt: string;
  }>(
    `SELECT 
      id, title, slug, category, excerpt, content, image_url as imageUrl, 
      infobox, created_at as createdAt, updated_at as updatedAt
    FROM articles 
    WHERE category = ? AND id != ?
    ORDER BY updated_at DESC
    LIMIT ?;`,
    [category, excludeId, limit]
  );

  return rows.map(row => ({
    ...row,
    imageUrl: row.imageUrl ?? undefined,
    infobox: row.infobox ?? undefined,
  }));
}
