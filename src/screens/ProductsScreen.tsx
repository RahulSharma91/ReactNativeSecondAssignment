// import React, { useEffect, useState, useCallback } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   FlatList,
//   Image,
//   ActivityIndicator,
//   TouchableOpacity,
//   RefreshControl,
//   StyleSheet,
// } from 'react-native';
// import axiosInstance from '../api/axiosInstance';

// interface Product {
//   id: number;
//   title: string;
//   description: string;
//   price: number;
//   thumbnail: string;
//   category: string  // DummyJSON category can be string or object
// }

// interface ProductResponse {
//   products: Product[];
//   total: number;
//   skip: number;
//   limit: number;
// }

// interface CategoryResponse {
//   slug: string; 
//   name: string; 
//   url: string
// }

// const NUM_COLUMNS = 2;
// const ITEM_HEIGHT = 250;
// const LIMIT = 10;

// export default function ProductScreen() {
//   const [products, setProducts] = useState<Product[]>([]);
//   const [categories, setCategories] = useState<CategoryResponse[]>([]);
//   const [skip, setSkip] = useState<number>(0);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [refreshing, setRefreshing] = useState<boolean>(false);
//   const [hasMore, setHasMore] = useState<boolean>(true);

//   const [search, setSearch] = useState<string>('');
//   const [selectedCategory, setSelectedCategory] = useState<CategoryResponse | null>(null);


//   // Fetch categories
//   const fetchCategories = async () => {
//     try {
//       const res = await axiosInstance.get<CategoryResponse[]>('/products/categories');
//       console.log(res.data);
//       setCategories(res.data);
//     } catch (err) {
//       console.log('Category fetch error:', err);
//     }
//   };

//   // Fetch products with pagination
//   const fetchProducts = async (reset: boolean = false) => {
//     if (loading || (!reset && !hasMore)) return;

//     if (reset) {
//       setSkip(0);
//       setHasMore(true);
//     }
//     setLoading(true);

//     try {
//       let url = `/products?limit=${LIMIT}&skip=${reset ? 0 : skip}`;

//       if (search.trim()) {
//         url = `/products/search?q=${search}&limit=${LIMIT}&skip=${reset ? 0 : skip}`;
//       }

//       if (selectedCategory) {
//         url = `/products/category/${selectedCategory.name}?limit=${LIMIT}&skip=${reset ? 0 : skip}`;
//       }

//       const res = await axiosInstance.get<ProductResponse>(url);
//       console.log(res.data.products);
//       if (reset) {
//         setProducts(res.data.products);
//         setSkip(LIMIT);
//       } else {
//         setProducts(prev => [...prev, ...res.data.products]);
//         setSkip(prev => prev + LIMIT);
//       }

//       setHasMore(res.data.products.length === LIMIT);
//     } catch (err) {
//       console.log('Product fetch error:', err);
//     } finally {
//       console.log(">>>>")
//       setLoading(false);
//       setRefreshing(false);
//     }
//   };

//   // Initial load
//   useEffect(() => {
//     fetchCategories();
//     fetchProducts(true);
//   }, []);

//   // Reload on search/category change
//   useEffect(() => {
//     fetchProducts(true);
//   }, [search, selectedCategory]);

//   // Pull-to-refresh handler
//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchProducts(true);
//   };

//   // FlatList item layout for performance
//   const getItemLayout = useCallback(
//     (_: ArrayLike<Product> | null | undefined, index: number) => {
//       const row = Math.floor(index / NUM_COLUMNS);
//       return {
//         length: ITEM_HEIGHT,
//         offset: ITEM_HEIGHT * row,
//         index,
//       };
//     },
//     []
//   );

//   // Render product card
//   const renderItem = ({ item }: { item: Product }) => {
//     // Determine category name safely
//     let categoryName = '';
//     if (typeof item.category === 'string') {
//       categoryName = item.category;
//     } 

//     return (
//       <View style={styles.card}>
//         <Image source={{ uri: item.thumbnail }} style={styles.image} />
//         <Text style={styles.title} numberOfLines={2}>
//           {item.title}
//         </Text>
//         <Text style={styles.category}>{categoryName}</Text>
//         <Text style={styles.price}>${item.price}</Text>
//       </View>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       {/* Search Bar */}
//       <TextInput
//         style={styles.search}
//         placeholder="Search products..."
//         value={search}
//         onChangeText={setSearch}
//       />

//       {/* Category Filter */}
//       <FlatList
//         horizontal
//         data={categories}
//         keyExtractor={(item, index) => index.toString()}
//         renderItem={({ item }) => (
//           <TouchableOpacity
//             style={[
//               styles.categoryBtn,
//               selectedCategory === item && styles.activeCategory,
//             ]}
//             onPress={() =>
//               setSelectedCategory(prev => (prev === item ? null : item))
//             }
//           >
//             <Text
//               style={[
//                 styles.categoryText,
//                 selectedCategory === item && styles.activeText,
//               ]}
//             >
//               {item.name}
//             </Text>
//           </TouchableOpacity>
//         )}
//         showsHorizontalScrollIndicator={false}
//         style={{ marginBottom: 10 }}
//       />

//       {/* Product List */}
//       <FlatList<Product>
//         data={products}
//         renderItem={renderItem}
//         keyExtractor={item => item.id.toString()}
//         numColumns={NUM_COLUMNS}
//         columnWrapperStyle={{ justifyContent: 'space-between' }}
//         onEndReached={() => fetchProducts(false)}
//         onEndReachedThreshold={0.5}
//         ListFooterComponent={
//           loading && !refreshing ? (
//             <ActivityIndicator size="large" color="blue" />
//           ) : null
//         }
//         initialNumToRender={10}
//         removeClippedSubviews
//         getItemLayout={getItemLayout}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, padding: 10, backgroundColor: '#fff' },
//   search: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 10,
//     padding: 8,
//     marginBottom: 10,
//   },
//   categoryBtn: {
//     paddingVertical: 6,
//     paddingHorizontal: 12,
//     borderRadius: 20,
//     borderWidth: 1,
//     borderColor: '#aaa',
//     marginHorizontal: 5,
//     alignSelf: 'flex-start',
//   },
//   activeCategory: { backgroundColor: '#333' },
//   categoryText: { fontSize: 14 },
//   activeText: { color: '#fff' },
//   card: {
//     width: '48%',
//     backgroundColor: '#f9f9f9',
//     marginBottom: 12,
//     padding: 10,
//     borderRadius: 12,
//     elevation: 2,
//   },
//   image: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8 },
//   title: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
//   category: { fontSize: 12, color: '#555', marginBottom: 4 },
//   price: { fontSize: 13, fontWeight: 'bold', color: 'green' },
// });

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import axiosInstance from '../api/axiosInstance';

interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
}

interface ProductResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

interface CategoryResponse {
  slug: string;
  name: string;
  url: string;
}

const NUM_COLUMNS = 2;
const ITEM_HEIGHT = 250;
const LIMIT = 10;

export default function ProductScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [skip, setSkip] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryResponse | null>(null);

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await axiosInstance.get<CategoryResponse[]>('/products/categories');
      setCategories(res.data);
    } catch (err) {
      console.log('Category fetch error:', err);
    }
  };

  // Fetch products with pagination
  const fetchProducts = async (reset: boolean = false) => {
    if (loading || (!reset && !hasMore)) return;

    if (reset) {
      setSkip(0);
      setHasMore(true);
    }
    setLoading(true);

    try {
      let url = `/products?limit=${LIMIT}&skip=${reset ? 0 : skip}`;

      if (search.trim()) {
        url = `/products/search?q=${search}&limit=${LIMIT}&skip=${reset ? 0 : skip}`;
      }

      if (selectedCategory) {
        url = `/products/category/${selectedCategory.slug}?limit=${LIMIT}&skip=${reset ? 0 : skip}`;
      }

      const res = await axiosInstance.get<ProductResponse>(url);
      if (reset) {
        setProducts(res.data.products);
        setSkip(LIMIT);
      } else {
        setProducts(prev => [...prev, ...res.data.products]);
        setSkip(prev => prev + LIMIT);
      }

      setHasMore(res.data.products.length === LIMIT);
    } catch (err) {
      console.log('Product fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false); // always reset refreshing
    }
  };

  // Initial load
  useEffect(() => {
    fetchCategories();
    fetchProducts(true);
  }, []);

  // Reload on search/category change
  useEffect(() => {
    fetchProducts(true);
  }, [search, selectedCategory]);

  // Pull-to-refresh handler
  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts(true);
  };

  // FlatList item layout for performance
  const getItemLayout = useCallback(
    (_: ArrayLike<Product> | null | undefined, index: number) => {
      const row = Math.floor(index / NUM_COLUMNS);
      return {
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * row,
        index,
      };
    },
    []
  );

  // Render product card
  const renderItem = ({ item }: { item: Product }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.thumbnail }} style={styles.image} />
      <Text style={styles.title} numberOfLines={2}>
        {item.title}
      </Text>
      <Text style={styles.category}>{item.category}</Text>
      <Text style={styles.price}>${item.price}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <TextInput
        style={styles.search}
        placeholder="Search products..."
        value={search}
        onChangeText={setSearch}
      />

      {/* Category Filter */}
      <View style={{ flexShrink: 0 }}>
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryBtn,
                selectedCategory?.slug === item.slug && styles.activeCategory,
              ]}
              onPress={() =>
                setSelectedCategory(prev =>
                  prev?.slug === item.slug ? null : item
                )
              }
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory?.slug === item.slug && styles.activeText,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 10 }}
        />
      </View>

      {/* Product List */}
      <FlatList<Product>
        style={{ flex: 1 }} // 👈 ensures it fills remaining space
        data={products}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        numColumns={NUM_COLUMNS}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        onEndReached={() => fetchProducts(false)}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loading && !refreshing ? (
            <ActivityIndicator size="large" color="blue" />
          ) : null
        }
        initialNumToRender={10}
        removeClippedSubviews
        getItemLayout={getItemLayout}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: '#fff' },
  search: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 8,
    marginBottom: 10,
  },
  categoryBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#aaa',
    marginHorizontal: 5,
    alignSelf: 'flex-start', // 👈 prevents stretching
  },
  activeCategory: { backgroundColor: '#333' },
  categoryText: { fontSize: 14 },
  activeText: { color: '#fff' },
  card: {
    width: '48%',
    backgroundColor: '#f9f9f9',
    marginBottom: 12,
    padding: 10,
    borderRadius: 12,
    elevation: 2,
  },
  image: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8 },
  title: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  category: { fontSize: 12, color: '#555', marginBottom: 4 },
  price: { fontSize: 13, fontWeight: 'bold', color: 'green' },
});
