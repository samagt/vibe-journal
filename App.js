import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  FlatList,
  SafeAreaView,
  Alert,
} from "react-native";
import { supabase } from "./src/lib/supabaseClient";
import { signIn, signUp, signOut, getCurrentUser } from "./src/services/auth";

function AuthScreen({ onAuthSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      const user = await getCurrentUser();
      if (user) onAuthSuccess(user);
    } catch (err) {
      console.error("Sign in error:", err);
      Alert.alert("Sign in failed", err.message || "Please check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp() {
    setLoading(true);
    try {
      await signUp(email.trim(), password);
      const user = await getCurrentUser();
      if (user) onAuthSuccess(user);
    } catch (err) {
      console.error("Sign up error:", err);
      Alert.alert("Sign up failed", err.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Vibe Journal</Text>
      <Text style={styles.subtitle}>Sign in or create an account</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <View style={styles.buttonColumn}>
        <Button title="Sign In" onPress={handleSignIn} disabled={loading} />
        <View style={{ height: 8 }} />
        <Button title="Sign Up" onPress={handleSignUp} disabled={loading} />
      </View>
    </SafeAreaView>
  );
}

function JournalScreen({ user, onLogout }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  async function loadEntries() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("entries")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading entries:", error);
        Alert.alert("Error", "Unable to load entries.");
      } else {
        setEntries(data || []);
      }
    } finally {
      setLoading(false);
    }
  }

  async function addEntry() {
    setCreating(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from("entries")
        .insert({
          user_id: user.id,
          title: "New entry",
          content: "This is a starter journal entry.",
          entry_date: today,
        })
        .select()
        .single();

      if (error) {
        console.error("Error inserting entry:", error);
        Alert.alert("Error", "Unable to add entry.");
      } else {
        setEntries((prev) => [data, ...prev]);
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleLogout() {
    try {
      await signOut();
      onLogout();
    } catch (err) {
      console.error("Sign out error:", err);
      Alert.alert("Error", "Unable to sign out.");
    }
  }

  useEffect(() => {
    loadEntries();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Vibe Journal</Text>
      <Text style={styles.subtitle}>Logged in as {user.email}</Text>

      <View style={styles.buttonRow}>
        <Button title="Add Entry" onPress={addEntry} disabled={creating} />
        <Button title="Reload" onPress={loadEntries} disabled={loading} />
        <Button title="Sign Out" onPress={handleLogout} />
      </View>

      {loading && <Text style={styles.message}>Loading entries…</Text>}
      {!loading && entries.length === 0 && (
        <Text style={styles.message}>No entries yet. Tap "Add Entry" to create one.</Text>
      )}

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.entryItem}>
            <Text style={styles.entryTitle}>{item.title || "(No title)"}</Text>
            <Text style={styles.entryDate}>{item.entry_date}</Text>
            <Text numberOfLines={2} style={styles.entryContent}>
              {item.content}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = checking; null = no user

  useEffect(() => {
    async function checkUser() {
      try {
        const current = await getCurrentUser();
        setUser(current ?? null);
      } catch (err) {
        console.error("Error getting current user:", err);
        setUser(null);
      }
    }
    checkUser();
  }, []);

  if (user === undefined) {
    // Still checking auth state
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.message}>Checking session…</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    // Not logged in
    return <AuthScreen onAuthSuccess={setUser} />;
  }

  // Logged in
  return <JournalScreen user={user} onLogout={() => setUser(null)} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#555",
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 12,
  },
  buttonColumn: {
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    gap: 8,
  },
  message: {
    marginBottom: 12,
    color: "#555",
  },
  entryItem: {
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
  },
  entryTitle: {
    fontWeight: "600",
  },
  entryDate: {
    fontSize: 12,
    color: "#666",
  },
  entryContent: {
    fontSize: 14,
    color: "#333",
  },
});
