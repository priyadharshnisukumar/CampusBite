
import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { loginShopkeeper } from "../services/authService";
import { COLORS } from "../styles/theme";

export default function LoginScreen({ navigation, route }) {

  const [email, setEmail] = useState(route.params?.email || "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {

    if (!email.trim() || !password) {
      Alert.alert("Missing Details", "Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const result = await loginShopkeeper(
        email.trim().toLowerCase(),
        password
      );

      navigation.replace("Dashboard", {
        shop: result.shop,
        shopkeeper: result.shopkeeper,
      });

    } catch (error) {
      Alert.alert("Login Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>

      <Text style={styles.logo}>CampusBite</Text>

      <Text style={styles.heading}>Welcome Back!</Text>

      <Text style={styles.subtitle}>
        Login to manage your shop and orders.
      </Text>

      <View style={styles.card}>

        <Text style={styles.label}>Email Address</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor={COLORS.secondaryText}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Password</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          placeholderTextColor={COLORS.secondaryText}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </TouchableOpacity>

      </View>

      <TouchableOpacity
        style={styles.registerLink}
        onPress={() => navigation.navigate("Register")}
      >
        <Text style={styles.registerText}>
          New to CampusBite?{" "}
          <Text style={styles.registerHighlight}>
            Register Your Shop
          </Text>
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    padding: 24,
  },

  logo: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.primary,
    textAlign: "center",
    marginBottom: 30,
  },

  heading: {
    fontSize: 27,
    fontWeight: "bold",
    color: COLORS.text,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.secondaryText,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 30,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 22,
    borderRadius: 18,
    elevation: 3,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: COLORS.text,
  },

  loginButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 25,
  },

  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  registerLink: {
    marginTop: 25,
    alignItems: "center",
  },

  registerText: {
    color: COLORS.secondaryText,
    fontSize: 14,
  },

  registerHighlight: {
    color: COLORS.primary,
    fontWeight: "bold",
  },

});
