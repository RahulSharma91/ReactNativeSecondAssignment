import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Article {
  title: string;
  description: string;
  urlToImage: string;
  url: string;
  publishedAt: string;
}

const API_KEY = '59a4043e66cb49289723a2478f18561d';
const PAGE_SIZE = 10;
const CACHE_KEY = 'cached_articles';

export default function NewsScreen() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // ✅ Fetch articles from API
  const fetchArticles = async (reset = false) => {
    if (loading || (!reset && !hasMore)) return;

    setLoading(true);
    setError(null);

    try {
      const currentPage = reset ? 1 : page;
      const url = `https://newsapi.org/v2/top-headlines?country=us&pageSize=${PAGE_SIZE}&page=${currentPage}&apiKey=${API_KEY}`;
      const res = await axios.get(url);

      const newArticles: Article[] = res.data.articles || [];

      if (reset) {
        setArticles(newArticles);
        setPage(2);
        setHasMore(newArticles.length === PAGE_SIZE);
      } else {
        setArticles(prev => [...prev, ...newArticles]);
        setPage(prev => prev + 1);
        setHasMore(newArticles.length === PAGE_SIZE);
      }

      // ✅ Cache articles
      await AsyncStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ data: reset ? newArticles : [...articles, ...newArticles], timestamp: Date.now() })
      );
    } catch (err) {
      setError('Failed to load news. Please try again.');
      console.log('API Error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ✅ Load cached articles on startup
  const loadCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        // Check if cache is fresh (< 10 min old)
        if (Date.now() - timestamp < 10 * 60 * 1000) {
          setArticles(data);
        } else {
          fetchArticles(true); // stale cache → fetch new
        }
      } else {
        fetchArticles(true);
      }
    } catch (err) {
      console.log('Cache load error:', err);
      fetchArticles(true);
    }
  };

  useEffect(() => {
    loadCache();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchArticles(true);
  };

  const renderItem = ({ item }: { item: Article }) => (
    <TouchableOpacity style={styles.card} onPress={() => console.log('Open:', item.url)}>
      {item.urlToImage && (
        <Image source={{ uri: item.urlToImage }} style={styles.image} />
      )}
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.desc} numberOfLines={2}>
        {item.description}
      </Text>
      <Text style={styles.date}>{new Date(item.publishedAt).toLocaleString()}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={articles}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        onEndReached={() => fetchArticles(false)}
        onEndReachedThreshold={0.5}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListFooterComponent={
          loading && !refreshing ? <ActivityIndicator size="large" color="blue" /> : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 10 },
  card: { marginBottom: 15, backgroundColor: '#f9f9f9', borderRadius: 10, padding: 10 },
  image: { width: '100%', height: 180, borderRadius: 10, marginBottom: 8 },
  title: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  desc: { fontSize: 14, color: '#444', marginBottom: 6 },
  date: { fontSize: 12, color: '#888' },
  error: { color: 'red', textAlign: 'center', marginBottom: 10 },
});
