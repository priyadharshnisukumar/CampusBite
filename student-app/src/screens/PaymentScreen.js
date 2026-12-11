
import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";

import { placeCODOrder } from "../services/orderService";
import { useCart } from "../context/CartContext";

export default function PaymentScreen({ route, navigation }) {
  const { selectedSlot } = route.params;

  const [loading, setLoading] = useState(false);

  const { items, cartCanteen, subtotal, clearCart } = useCart();

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handlePayment = async () => {
    if (!items.length || !cartCanteen || !selectedSlot) {
      Alert.alert("Error", "Your order details are incomplete.");
      return;
    }

    try {
      setLoading(true);

      const order = await placeCODOrder(
        cartCanteen.id,
        selectedSlot.id,
        items
      );

      clearCart();

      navigation.replace("OrderConfirmation", { order });
    } catch (error) {
      Alert.alert("Order Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Order Summary</Text>

      <View style={styles.summaryCard}>
        <Text style={styles.sectionTitle}>Order Details</Text>

        <Text style={styles.canteen}>
          {cartCanteen?.name}
        </Text>

        <Text style={styles.detail}>
          {items.reduce((sum, item) => sum + item.quantity, 0)} items
        </Text>

        <Text style={styles.detail}>
          Pickup: {formatTime(selectedSlot.start_time)} -{" "}
          {formatTime(selectedSlot.end_time)}
        </Text>

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Amount to Pay</Text>
          <Text style={styles.total}>
            ₹{subtotal.toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={styles.paymentCard}>
        <Text style={styles.paymentIcon}>💵</Text>

        <View style={styles.paymentInfo}>
          <Text style={styles.paymentTitle}>
            Cash on Delivery
          </Text>

          <Text style={styles.paymentDescription}>
            Pay at the canteen when collecting your order.
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          loading && styles.disabledButton,
        ]}
        onPress={handlePayment}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            Place Order
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F1",
    padding: 20,
  },
  heading: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#29231F",
    marginTop: 35,
    marginBottom: 22,
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#29231F",
    marginBottom: 15,
  },
  canteen: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#E87526",
    marginBottom: 6,
  },
  detail: {
    color: "#887D75",
    marginTop: 6,
  },
  divider: {
    height: 1,
    backgroundColor: "#EADFD5",
    marginVertical: 15,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalLabel: {
    fontWeight: "bold",
    fontSize: 16,
  },
  total: {
    fontWeight: "bold",
    fontSize: 20,
    color: "#E87526",
  },
  paymentCard: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E87526",
    flexDirection: "row",
    alignItems: "center",
  },
  paymentIcon: {
    fontSize: 27,
    marginRight: 14,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#29231F",
  },
  paymentDescription: {
    fontSize: 12,
    color: "#887D75",
    marginTop: 5,
  },
  button: {
    backgroundColor: "#E87526",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 22,
    marginBottom: 35,
  },
  disabledButton: {
    backgroundColor: "#C9BDB3",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
