
import React from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity
} from "react-native";

export default function OrderConfirmationScreen({ route, navigation }) {
  const { order } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.successIcon}>✓</Text>

      <Text style={styles.heading}>Order Placed!</Text>

      <Text style={styles.subtitle}>
        Your COD order has been successfully placed.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Order ID</Text>
        <Text style={styles.value}>#{order.id}</Text>

        <Text style={styles.label}>Canteen</Text>
        <Text style={styles.value}>{order.canteen}</Text>

        <Text style={styles.label}>Total Amount</Text>
        <Text style={styles.amount}>
          ₹{Number(order.total_amount).toFixed(2)}
        </Text>

        <Text style={styles.label}>Payment Method</Text>
        <Text style={styles.value}>Cash on Delivery</Text>

        <Text style={styles.label}>Payment Status</Text>
        <Text style={styles.pending}>Pending</Text>

        <Text style={styles.label}>Order Status</Text>
        <Text style={styles.value}>Placed</Text>
      </View>

      <Text style={styles.note}>
        Please pay at the canteen when collecting your order.
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Home")}
      >
        <Text style={styles.buttonText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F1",
    justifyContent: "center",
    padding: 22
  },
  successIcon: {
    fontSize: 55,
    color: "#FFFFFF",
    backgroundColor: "#2E9D58",
    width: 85,
    height: 85,
    borderRadius: 45,
    textAlign: "center",
    textAlignVertical: "center",
    alignSelf: "center",
    overflow: "hidden",
    marginBottom: 20
  },
  heading: {
    fontSize: 27,
    fontWeight: "bold",
    textAlign: "center",
    color: "#29231F"
  },
  subtitle: {
    textAlign: "center",
    color: "#887D75",
    marginTop: 8,
    marginBottom: 25
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 20
  },
  label: {
    color: "#887D75",
    fontSize: 13,
    marginTop: 12
  },
  value: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#29231F",
    marginTop: 4
  },
  amount: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#E87526",
    marginTop: 4
  },
  pending: {
    color: "#B7791F",
    fontWeight: "bold",
    marginTop: 4
  },
  note: {
    textAlign: "center",
    color: "#887D75",
    marginVertical: 20
  },
  button: {
    backgroundColor: "#E87526",
    padding: 16,
    borderRadius: 10,
    alignItems: "center"
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  }
});
