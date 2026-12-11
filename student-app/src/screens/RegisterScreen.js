import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";

import { COLORS } from "../styles/theme";
import { registerUser } from "../services/authService";

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

 const handleRegister = async () => {
  if (
    !name.trim() ||
    !email.trim() ||
    !phone.trim() ||
    !password ||
    !confirmPassword
  ) {
    Alert.alert("Missing Details", "Please fill in all fields.");
    return;
  }

  if (!email.includes("@")) {
    Alert.alert("Invalid Email", "Enter a valid email address.");
    return;
  }

  if (!/^\d{10}$/.test(phone)) {
    Alert.alert("Invalid Phone", "Enter a valid 10-digit number.");
    return;
  }

  if (password.length < 8) {
    Alert.alert("Weak Password", "Password must contain at least 8 characters.");
    return;
  }

  if (password !== confirmPassword) {
    Alert.alert("Password Mismatch", "Passwords do not match.");
    return;
  }

  try {
    const result = await registerUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password: password,
    });

    Alert.alert(
      "Registration Successful!",
      result.message,
      [
        {
          text: "Go to Login",
          onPress: () => navigation.replace("Login", {
            registeredEmail: email.trim().toLowerCase(),
          }),
        },
      ]
    );

  } catch (error) {
    Alert.alert("Registration Failed", error.message);
  }
};

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.logo}>CampusBite</Text>

      <View style={styles.formContainer}>
        <Text style={styles.heading}>Create your account</Text>
        <Text style={styles.subtitle}>
          Join your campus food community!
        </Text>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>College Email</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your college email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter 10-digit phone number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={10}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Create a password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Text style={styles.label}>Confirm Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.registerButton}
          onPress={handleRegister}
        >
          <Text style={styles.registerButtonText}>Create Account</Text>
        </TouchableOpacity>

        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>

          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={styles.loginLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 25,
  },
  logo: {
    fontSize: 32,
    fontWeight: "bold",
    color: COLORS.primary,
    textAlign: "center",
    marginBottom: 25,
  },
  formContainer: {
    backgroundColor: COLORS.white,
    padding: 22,
    borderRadius: 20,
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.secondaryText,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginTop: 13,
    marginBottom: 7,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: COLORS.text,
  },
  registerButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 25,
  },
  registerButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 22,
  },
  loginText: {
    color: COLORS.secondaryText,
    fontSize: 14,
  },
  loginLink: {
    color: COLORS.primary,
    fontWeight: "bold",
    fontSize: 14,
  },
});