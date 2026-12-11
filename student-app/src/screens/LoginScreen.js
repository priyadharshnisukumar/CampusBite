import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";

import { COLORS } from "../styles/theme";
import { loginUser } from "../services/authService";

export default function LoginScreen({ navigation , route}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

useEffect(() => {
  const registeredEmail = route.params?.registeredEmail;

  if (registeredEmail) {
    setEmail(registeredEmail);
  }
}, [route.params?.registeredEmail]);

  const handleLogin = async () => {
  if (!email.trim() || !password.trim()) {
    Alert.alert("Missing Details", "Enter your email and password.");
    return;
  }

  if (!email.includes("@")) {
    Alert.alert("Invalid Email", "Enter a valid email address.");
    return;
  }

  if (password.length < 8) {
    Alert.alert("Invalid Password", "Password must contain at least 8 characters.");
    return;
  }

  try {
    setLoading(true);

    const result = await loginUser({
      email: email.trim().toLowerCase(),
      password: password,
    });

    navigation.replace("Home", {
  studentName: result.user.name,
});

  } catch (error) {
    Alert.alert("Login Failed", error.message);

  } finally {
    setLoading(false);
  }
};

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>CampusBite</Text>
          <Text style={styles.tagline}>Good food. No queues.</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.heading}>Welcome back!</Text>
          <Text style={styles.subtitle}>
            Login to order your favourite food.
          </Text>

          <Text style={styles.label}>College Email</Text>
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
          />

          <TouchableOpacity
  style={styles.loginButton}
  onPress={handleLogin}
  disabled={loading}
>
  <Text style={styles.loginButtonText}>
    {loading ? "Logging in..." : "Login"}
  </Text>
</TouchableOpacity>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Don't have an account?{" "}
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate("Register")}
            >
              <Text style={styles.registerLink}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 25,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 45,
  },
  logo: {
    fontSize: 36,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginTop: 6,
  },
  formContainer: {
    backgroundColor: COLORS.white,
    padding: 25,
    borderRadius: 20,
  },
  heading: {
    fontSize: 26,
    fontWeight: "bold",
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginTop: 8,
    marginBottom: 28,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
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
    borderRadius: 10,
    alignItems: "center",
    marginTop: 30,
  },
  loginButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
  },
  registerText: {
    color: COLORS.secondaryText,
    fontSize: 14,
  },
  registerLink: {
    color: COLORS.primary,
    fontWeight: "bold",
    fontSize: 14,
  },
});