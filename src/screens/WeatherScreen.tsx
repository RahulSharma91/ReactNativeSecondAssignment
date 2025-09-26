import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WeatherData {
  temp: number;
  humidity: number;
  description: string;
  city: string;
}

const CACHE_KEY = 'cached_weather';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes
const API_KEY = 'a0b2e140a75ff88a966843fd4e46028b';

export default function WeatherScreen() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ Request location permission (Android)
  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'We need access to your location to show the weather.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true; // iOS handled via Info.plist
  };

  // ✅ Fetch weather from API
  const fetchWeather = async (lat: number, lon: number) => {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.cod !== 200) {
        setError(data.message || 'Failed to fetch weather');
        setLoading(false);
        return;
      }

      const weatherData: WeatherData = {
        temp: data.main.temp,
        humidity: data.main.humidity,
        description: data.weather[0].description,
        city: data.name,
      };

      setWeather(weatherData);

      // Cache weather
      await AsyncStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ data: weatherData, timestamp: Date.now() })
      );
    } catch (err) {
      console.log('Weather API error:', err);
      setError('Failed to fetch weather');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Load cached weather
  const loadCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_DURATION) {
          setWeather(data);
          setLoading(false);
          return true;
        }
      }
      return false;
    } catch (err) {
      console.log('Cache load error:', err);
      return false;
    }
  };

  // ✅ Get location and weather
  const getWeather = async () => {
    const cacheLoaded = await loadCache();
    if (cacheLoaded) return;

    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      setError('Location permission denied');
      setLoading(false);
      return;
    }

    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        fetchWeather(latitude, longitude);
      },
      err => {
        console.log('Geolocation error:', err);
        setError('Failed to get location');
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  useEffect(() => {
    getWeather();
  }, []);

  // 🔹 Skeleton Loader
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.skeletonBox} />
        <View style={[styles.skeletonBox, { width: '60%' }]} />
        <View style={[styles.skeletonBox, { width: '40%' }]} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.city}>{weather?.city}</Text>
      <Text style={styles.temp}>{weather?.temp}°C</Text>
      <Text style={styles.description}>{weather?.description}</Text>
      <Text style={styles.humidity}>Humidity: {weather?.humidity}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#eef2f5',
  },
  city: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  temp: { fontSize: 48, fontWeight: 'bold', marginBottom: 8 },
  description: { fontSize: 20, fontStyle: 'italic', marginBottom: 8 },
  humidity: { fontSize: 18, color: '#555' },
  error: { fontSize: 16, color: 'red', textAlign: 'center' },
  skeletonBox: {
    width: 150,
    height: 30,
    backgroundColor: '#ccc',
    borderRadius: 6,
    marginBottom: 10,
  },
});
