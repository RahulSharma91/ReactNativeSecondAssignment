import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Button,
  TextInput,
  Alert,
  Modal,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import SQLite from 'react-native-sqlite-storage';
import { PieChart } from 'react-native-chart-kit';

// -------------------------
// Types
// -------------------------
interface Expense {
  id: number;
  category: string;
  amount: number;
}

// -------------------------
// Categories
// -------------------------
const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Other'];
const screenWidth = Dimensions.get('window').width;

// -------------------------
// DB Hook
// -------------------------
const db = SQLite.openDatabase(
  { name: 'expenses.db', location: 'default' },
  () => console.log('DB opened'),
  err => console.log('DB error:', err),
);

function useDatabase() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    db.transaction(tx => {
      tx.executeSql(
        'CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT, amount REAL)',
      );
    });
    fetchExpenses();
  }, []);

  const fetchExpenses = () => {
    db.transaction(tx => {
      tx.executeSql('SELECT * FROM expenses ORDER BY id DESC', [], (_, results) => {
        const rows = results.rows;
        const data: Expense[] = [];
        for (let i = 0; i < rows.length; i++) data.push(rows.item(i));
        setExpenses(data);
      });
    });
  };

  const addExpense = (category: string, amountStr: string) => {
    const amount = parseFloat(amountStr);
    if (!category || isNaN(amount) || amount <= 0) return false;

    db.transaction(tx => {
      tx.executeSql(
        'INSERT INTO expenses (category, amount) VALUES (?, ?)',
        [category, amount],
        () => fetchExpenses(),
      );
    });
    return true;
  };

  return { expenses, addExpense };
}

// -------------------------
// Main Component
// -------------------------
export default function ExpenseScreen() {
  const { expenses, addExpense } = useDatabase();
  const [modalVisible, setModalVisible] = useState(false);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[0]);

  const handleAddExpense = () => {
    if (!addExpense(category, amount)) {
      Alert.alert('Invalid input', 'Please enter a valid amount');
      return;
    }
    setAmount('');
    setCategory(categories[0]);
    setModalVisible(false);
  };

  // PieChart Data
  const pieData = (() => {
    if (!expenses || expenses.length === 0) return [];

    const dataMap: Record<string, number> = {};
    expenses.forEach(e => {
      if (e.category && e.amount > 0) {
        dataMap[e.category] = (dataMap[e.category] || 0) + e.amount;
      }
    });

    const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];

    let result = Object.entries(dataMap).map(([name, amount], idx) => ({
      name: name || 'Unknown',
      population: amount,
      color: colors[idx % colors.length],
      legendFontColor: '#333',
      legendFontSize: 14,
    }));

    if (result.length === 1) {
      result.push({
        name: 'dummy',
        population: 0.0001,
        color: 'transparent',
        legendFontColor: 'transparent',
        legendFontSize: 0,
      });
    }

    return result;
  })();

  return (
    <View style={styles.container}>
      {expenses.length === 0 ? (
        // Centered Add Expense Button if no expenses
        <View style={styles.centeredContainer}>
          <Button title="Add Expense" onPress={() => setModalVisible(true)} />
        </View>
      ) : (
        // Stack: Expense List -> PieChart -> Add Expense Button
        <>
          <Text style={styles.header}>Expenses</Text>
          <FlatList
            data={expenses}
            keyExtractor={item => item.id.toString()}
            style={{ maxHeight: 200 }}
            renderItem={({ item }) => (
              <View style={styles.expenseItem}>
                <Text>{item.category}</Text>
                <Text>${item.amount.toFixed(2)}</Text>
              </View>
            )}
          />

          {pieData.length > 0 && (
            <PieChart
              data={pieData}
              width={screenWidth - 32}
              height={220}
              chartConfig={{ color: () => '#333' }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          )}

          <View style={{ marginTop: 16 }}>
            <Button title="Add Expense" onPress={() => setModalVisible(true)} />
          </View>
        </>
      )}

      {/* Modal for Adding Expense */}
      <Modal animationType="slide" transparent={true} visible={modalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalHeader}>Add Expense</Text>

            <Text>Amount:</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="Enter amount"
            />

            <Text>Category:</Text>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryButton,
                  category === cat && styles.categorySelected,
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text style={{ color: category === cat ? '#fff' : '#000' }}>{cat}</Text>
              </TouchableOpacity>
            ))}

            <View style={{ flexDirection: 'row', marginTop: 20, justifyContent: 'space-between' }}>
              <Button title="Cancel" onPress={() => setModalVisible(false)} />
              <Button title="Add" onPress={handleAddExpense} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// -------------------------
// Styles
// -------------------------
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  centeredContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 20, fontWeight: 'bold', marginVertical: 8 },
  expenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 8,
    marginVertical: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  modalHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  categoryButton: {
    padding: 10,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
  },
  categorySelected: {
    backgroundColor: '#333',
  },
});
