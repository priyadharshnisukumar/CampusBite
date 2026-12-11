
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { registerShopkeeper } from "../services/authService";
import { COLORS } from "../styles/theme";

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    shop_name: "",
    description: "",
    location: "",
    shop_phone: "",
  });

  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleRegister = async () => {
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.password ||
      !form.shop_name.trim() ||
      !form.location.trim()
    ) {
      Alert.alert("Missing Details", "Please fill all required fields.");
      return;
    }

    if (form.password.length < 8) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 8 characters."
      );
      return;
    }

    try {
      setLoading(true);

      const result = await registerShopkeeper({
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        shop_name: form.shop_name.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        shop_phone: form.shop_phone.trim(),
      });

      Alert.alert(
        "Registration Successful!",
        `${result.shop.name} has been registered successfully.`,
        [
          {
            text: "Continue to Login",
            onPress: () => {
              navigation.navigate("Login", {
                email: form.email.trim().toLowerCase(),
              });
            },
          },
        ]
      );

    } catch (error) {
      Alert.alert("Registration Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    label,
    field,
    placeholder,
    options = {}
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={[styles.input, options.multiline && styles.multiline]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.secondaryText}
        value={form[field]}
        onChangeText={(value) => updateField(field, value)}
        secureTextEntry={options.secure || false}
        keyboardType={options.keyboard || "default"}
        autoCapitalize={options.autoCapitalize || "sentences"}
        multiline={options.multiline || false}
      />
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.logo}>CampusBite</Text>

      <Text style={styles.heading}>Register Your Shop</Text>

      <Text style={styles.subtitle}>
        Join CampusBite and start receiving orders from students.
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Owner Details</Text>

        {renderInput("Owner Name *", "name", "Enter your full name")}

        {renderInput(
          "Email Address *",
          "email",
          "Enter your email",
          { keyboard: "email-address", autoCapitalize: "none" }
        )}

        {renderInput(
          "Phone Number *",
          "phone",
          "Enter your phone number",
          { keyboard: "phone-pad" }
        )}

        {renderInput(
          "Password *",
          "password",
          "Minimum 8 characters",
          { secure: true, autoCapitalize: "none" }
        )}

        <View style={styles.separator} />

        <Text style={styles.sectionTitle}>Shop Details</Text>

        {renderInput(
          "Shop Name *",
          "shop_name",
          "Enter your shop name"
        )}

        {renderInput(
          "Shop Description",
          "description",
          "Describe your shop and food",
          { multiline: true }
        )}

        {renderInput(
          "Shop Location *",
          "location",
          "Example: SSN College Campus"
        )}

        {renderInput(
          "Shop Contact Number",
          "shop_phone",
          "Enter shop contact number",
          { keyboard: "phone-pad" }
        )}

        <TouchableOpacity
          style={styles.registerButton}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>Register Shop</Text>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={() => navigation.navigate("Login")}
        style={styles.loginLink}
      >
        <Text style={styles.loginText}>
          Already registered?{" "}
          <Text style={styles.loginHighlight}>Login</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 22,
    paddingTop: 55,
    paddingBottom: 40,
  },

  logo: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.primary,
    textAlign: "center",
    marginBottom: 20,
  },

  heading: {
    fontSize: 26,
    fontWeight: "bold",
    color: COLORS.text,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.secondaryText,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 25,
    lineHeight: 21,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 18,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.primary,
    marginBottom: 16,
  },

  inputGroup: {
    marginBottom: 15,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 7,
  },

  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 13,
    fontSize: 14,
    color: COLORS.text,
  },

  multiline: {
    height: 85,
    textAlignVertical: "top",
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 20,
  },

  registerButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },

  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  loginLink: {
    marginTop: 22,
    alignItems: "center",
  },

  loginText: {
    color: COLORS.secondaryText,
    fontSize: 14,
  },

  loginHighlight: {
    color: COLORS.primary,
    fontWeight: "bold",
  },
});
