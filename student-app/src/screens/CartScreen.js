
import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert
} from "react-native";

import { COLORS } from "../styles/theme";
import { useCart } from "../context/CartContext";

export default function CartScreen({ navigation }) {

  const {
    items,
    cartCanteen,
    updateQuantity,
    removeItem,
    subtotal,
    clearCart
  } = useCart();

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>‹ Back</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>My Cart 🛒</Text>

        {cartCanteen && (
          <Text style={styles.canteenName}>
            {cartCanteen.name}
          </Text>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {items.length === 0 ? (

          <Text style={styles.empty}>
            Your cart is empty. Add some delicious food!
          </Text>

        ) : (

          items.map((item) => (

            <View key={item.id} style={styles.card}>

              <View style={styles.details}>
                <Text style={styles.foodName}>{item.name}</Text>

                <Text style={styles.price}>
                  ₹{item.price.toFixed(2)} each
                </Text>

                <Text style={styles.total}>
                  ₹{(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>

              <View style={styles.controls}>

                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => updateQuantity(item.id, -1)}
                >
                  <Text style={styles.buttonText}>−</Text>
                </TouchableOpacity>

                <Text style={styles.quantity}>
                  {item.quantity}
                </Text>

                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => updateQuantity(item.id, 1)}
                >
                  <Text style={styles.buttonText}>+</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => removeItem(item.id)}
                >
                  <Text style={styles.remove}>Remove</Text>
                </TouchableOpacity>

              </View>

            </View>

          ))

        )}

      </ScrollView>

      {items.length > 0 && (

        <View style={styles.footer}>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billAmount}>
              ₹{subtotal.toFixed(2)}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.checkoutButton}
            onPress={() => navigation.navigate("Billing")}
          >
            <Text style={styles.checkoutText}>
              Proceed to Billing
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={clearCart}>
            <Text style={styles.clearCart}>Clear Cart</Text>
          </TouchableOpacity>

        </View>

      )}

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    backgroundColor: COLORS.white,
    padding: 22,
    paddingTop: 55,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  back: {
    color: COLORS.primary,
    fontSize: 16,
    marginBottom: 15,
  },

  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.text,
  },

  canteenName: {
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  content: {
    padding: 18,
    paddingBottom: 30,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },

  details: {
    marginBottom: 12,
  },

  foodName: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text,
  },

  price: {
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  total: {
    color: COLORS.primary,
    fontWeight: "bold",
    marginTop: 5,
  },

  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  quantityButton: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 7,
  },

  buttonText: {
    fontSize: 18,
    color: COLORS.primary,
    fontWeight: "bold",
  },

  quantity: {
    fontSize: 16,
    fontWeight: "bold",
  },

  remove: {
    color: COLORS.error,
    marginLeft: "auto",
  },

  empty: {
    textAlign: "center",
    marginTop: 60,
    color: COLORS.secondaryText,
    fontSize: 16,
  },

  footer: {
    backgroundColor: COLORS.white,
    padding: 20,
  },

  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  billLabel: {
    fontSize: 17,
    fontWeight: "bold",
  },

  billAmount: {
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  checkoutButton: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  checkoutText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 16,
  },

  clearCart: {
    textAlign: "center",
    color: COLORS.error,
    marginTop: 15,
  },

});
