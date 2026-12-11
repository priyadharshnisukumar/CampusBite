
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity
} from "react-native";

import { useCart } from "../context/CartContext";

export default function BillingScreen({ navigation }) {
  const { items, cartCanteen, subtotal } = useCart();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Order Summary</Text>

      <View style={styles.card}>
        <Text style={styles.canteenName}>
          {cartCanteen?.name}
        </Text>

        {items.map((item) => (
          <View key={item.id} style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.quantity}>
                Quantity: {item.quantity}
              </Text>
            </View>

            <Text style={styles.price}>
              ₹{(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        ))}

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <Text style={styles.totalText}>Total Amount</Text>
          <Text style={styles.totalPrice}>
            ₹{subtotal.toFixed(2)}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("PickupSlots")}
        disabled={items.length === 0}
      >
        <Text style={styles.buttonText}>
          Continue to Pickup Slot
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>Back to Cart</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F1",
    padding: 20
  },
  heading: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#29231F",
    marginTop: 35,
    marginBottom: 20
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 12
  },
  canteenName: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#E87526",
    marginBottom: 20
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#29231F"
  },
  quantity: {
    color: "#887D75",
    marginTop: 4
  },
  price: {
    fontSize: 15,
    fontWeight: "600",
    color: "#29231F"
  },
  divider: {
    height: 1,
    backgroundColor: "#EADFD5",
    marginVertical: 15
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  totalText: {
    fontSize: 17,
    fontWeight: "bold"
  },
  totalPrice: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#E87526"
  },
  button: {
    backgroundColor: "#E87526",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 25
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold"
  },
  backText: {
    textAlign: "center",
    color: "#E87526",
    marginTop: 20,
    marginBottom: 30
  }
});
