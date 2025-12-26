import { supabase } from "@/integrations/supabase/client";
import { ReligiousText, Book, Lesson, Verse } from "./contentTypes";

export async function fetchUserReligiousPreference(userId: string): Promise<'bible' | 'quran' | 'torah' | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('preferred_religious_text')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching user preference:', error);
    return null;
  }

  return data?.preferred_religious_text || null;
}

export async function fetchReligiousTextByName(name: 'bible' | 'quran' | 'torah'): Promise<ReligiousText | null> {
  const { data, error } = await supabase
    .from('religious_texts')
    .select('*')
    .eq('name', name)
    .maybeSingle();

  if (error) {
    console.error('Error fetching religious text:', error);
    return null;
  }

  return data;
}

export async function fetchReligiousTexts(): Promise<ReligiousText[]> {
  const { data, error } = await supabase
    .from('religious_texts')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching religious texts:', error);
    return [];
  }

  return data || [];
}

export async function fetchBooksForText(religiousTextId: string): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('religious_text_id', religiousTextId)
    .order('order_index');

  if (error) {
    console.error('Error fetching books:', error);
    return [];
  }

  return data || [];
}

export async function fetchLessonsForBook(bookId: string): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('book_id', bookId)
    .order('order_index');

  if (error) {
    console.error('Error fetching lessons:', error);
    return [];
  }

  return data || [];
}

export async function fetchVersesForLesson(lessonId: string): Promise<Verse[]> {
  const { data, error } = await supabase
    .from('verses')
    .select('*')
    .eq('lesson_id', lessonId)
    .order('order_index');

  if (error) {
    console.error('Error fetching verses:', error);
    return [];
  }

  return data || [];
}

export async function fetchVerseById(verseId: string): Promise<Verse> {
  const { data, error } = await supabase
    .from('verses')
    .select('*')
    .eq('id', verseId)
    .single();

  if (error) {
    console.error('Error fetching verse by ID:', error);
    throw error;
  }

  return data;
}

export async function searchContentByQuery(query: string, religiousTextId: string, religiousText: string): Promise<any[]> {
  // Search books
  const { data: books } = await supabase
    .from('books')
    .select('*')
    .eq('religious_text_id', religiousTextId)
    .ilike('display_name', `%${query}%`);

  // Search lessons
  const { data: lessons } = await supabase
    .from('lessons')
    .select('*, books!inner(*)')
    .eq('books.religious_text_id', religiousTextId)
    .ilike('title', `%${query}%`);

  // Search verses
  const { data: verses } = await supabase
    .from('verses')
    .select('*, lessons!inner(*, books!inner(*))')
    .eq('lessons.books.religious_text_id', religiousTextId)
    .or(`text.ilike.%${query}%,translation.ilike.%${query}%,reference.ilike.%${query}%`);

  const results = [
    ...(books || []).map(book => ({ ...book, type: 'book', religiousText })),
    ...(lessons || []).map(lesson => ({ ...lesson, type: 'lesson', religiousText })),
    ...(verses || []).map(verse => ({ ...verse, type: 'verse', religiousText }))
  ];

  return results.slice(0, 10);
}

export async function updateUserReligiousPreference(userId: string, religiousText: 'bible' | 'quran' | 'torah'): Promise<boolean> {
  const { error } = await supabase
    .from('profiles')
    .update({ preferred_religious_text: religiousText })
    .eq('user_id', userId);

  if (error) {
    console.error('Error updating user preference:', error);
    return false;
  }

  return true;
}
