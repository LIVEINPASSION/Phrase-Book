type LanguageCode = 'zh' | 'en';

export interface Translations {
  // 通用
  back: string;
  save: string;
  saving: string;
  delete: string;
  confirmDelete: string;
  cancel: string;
  search: string;
  searchPlaceholder: string;
  settings: string;
  about: string;
  version: string;
  
  // 主页
  list: string;
  totalItems: string;
  noItems: string;
  noItemsHint: string;
  
  // 添加/编辑页面
  addPhrase: string;
  editPhrase: string;
  language: string;
  content: string;
  contentPlaceholder: string;
  phonetic: string;
  phoneticPlaceholder: string;
  translation: string;
  translationPlaceholder: string;
  type: string;
  word: string;
  sentence: string;
  level: string;
  levelHint: string;
  errorRequired: string;
  
  // 搜索页面
  searchTitle: string;
  searchResults: string;
  noResults: string;
  noResultsHint: string;
  startSearch: string;
  
  // 设置页面
  interfaceLanguage: string;
  chinese: string;
  english: string;
  
  // 卡片
  deleteConfirm: string;
  deleteConfirmMessage: string;
}

const translations: Record<LanguageCode, Translations> = {
  zh: {
    back: '返回',
    save: '保存',
    saving: '保存中…',
    delete: '删除',
    confirmDelete: '确认删除',
    cancel: '取消',
    search: '搜索',
    searchPlaceholder: '搜索内容或翻译…',
    settings: '设置',
    about: '关于',
    version: '版本信息',
    
    list: '词句本',
    totalItems: '共 {count} 条短语',
    noItems: '暂无条目',
    noItemsHint: '点击下方 + 开始记录',
    
    addPhrase: '添加短语',
    editPhrase: '编辑短语',
    language: '语言',
    content: '内容',
    contentPlaceholder: '输入单词或句子',
    phonetic: '发音（可选）',
    phoneticPlaceholder: '输入音标',
    translation: '翻译',
    translationPlaceholder: '输入翻译内容',
    type: '类型',
    word: '单词',
    sentence: '句子',
    level: '熟练度等级',
    levelHint: '1 = 陌生，5 = 熟练',
    errorRequired: '内容和翻译不能为空',
    
    searchTitle: '搜索',
    searchResults: '找到 {count} 条结果',
    noResults: '未找到匹配内容',
    noResultsHint: '尝试换个关键字',
    startSearch: '输入关键字开始搜索',
    
    interfaceLanguage: '界面语言',
    chinese: '中文',
    english: 'English',
    
    deleteConfirm: '确认删除',
    deleteConfirmMessage: '确定删除「{content}」？此操作不可撤销。',
  },
  en: {
    back: 'Back',
    save: 'Save',
    saving: 'Saving…',
    delete: 'Delete',
    confirmDelete: 'Confirm Delete',
    cancel: 'Cancel',
    search: 'Search',
    searchPlaceholder: 'Search content or translation…',
    settings: 'Settings',
    about: 'About',
    version: 'Version',
    
    list: 'Phrase Book',
    totalItems: '{count} phrases',
    noItems: 'No items yet',
    noItemsHint: 'Tap + below to start',
    
    addPhrase: 'Add Phrase',
    editPhrase: 'Edit Phrase',
    language: 'Language',
    content: 'Content',
    contentPlaceholder: 'Enter word or sentence',
    phonetic: 'Phonetic (optional)',
    phoneticPlaceholder: 'Enter phonetic',
    translation: 'Translation',
    translationPlaceholder: 'Enter translation',
    type: 'Type',
    word: 'Word',
    sentence: 'Sentence',
    level: 'Proficiency Level',
    levelHint: '1 = Unfamiliar, 5 = Mastered',
    errorRequired: 'Content and translation are required',
    
    searchTitle: 'Search',
    searchResults: 'Found {count} results',
    noResults: 'No results found',
    noResultsHint: 'Try a different keyword',
    startSearch: 'Enter keyword to search',
    
    interfaceLanguage: 'Interface Language',
    chinese: '中文',
    english: 'English',
    
    deleteConfirm: 'Confirm Delete',
    deleteConfirmMessage: 'Delete "{content}"? This cannot be undone.',
  },
};

let currentLanguage: LanguageCode = 'en';
const listeners: Set<() => void> = new Set();

export function setLanguage(lang: LanguageCode): void {
  currentLanguage = lang;
  [...listeners].forEach((listener) => listener());
}

export function getLanguage(): LanguageCode {
  return currentLanguage;
}

export function subscribeToLanguage(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function t(key: keyof Translations, params?: Record<string, string | number>): string {
  let text = translations[currentLanguage][key];
  
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(`{${k}}`, String(v));
    });
  }
  
  return text;
}