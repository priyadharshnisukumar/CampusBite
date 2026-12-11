
import React, { useCallback, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import { getMyOrders } from "../services/orderService";

export default function MyOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getMyOrders();
      setOrders(result);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [fetchOrders])
  );

  const formatDate = (dateString) => {
    if (!dateString) return "Date unavailable";

    return new Date(dateString).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return "Unavailable";

    return new Date(dateString).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "placed":
        return "#B7791F";
      case "accepted":
        return "#2875C7";
      case "preparing":
        return "#8B5CC7";
      case "ready":
        return "#24834A";
      case "collected":
        return "#24834A";
      case "rejected":
      case "cancelled":
        return "#D93025";
      default:
        return "#887D75";
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Your Orders</Text>

      <Text style={styles.subtitle}>
        Keep track of all your CampusBite orders.
      </Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#E87526"
          style={styles.loader}
        />
      ) : error ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.error}>{error}</Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchOrders}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛍️</Text>

          <Text style={styles.emptyTitle}>
            No orders yet!
          </Text>

          <Text style={styles.emptyText}>
            Your food orders will appear here.
          </Text>
        </View>
      ) : (
        orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>

            <View style={styles.orderHeader}>
              <View>
                <Text style={styles.orderId}>
                  Order #{order.id}
                </Text>

                <Text style={styles.date}>
                  {formatDate(order.created_at)}
                </Text>
              </View>

              <Text
                style={[
                  styles.status,
                  { color: getStatusColor(order.order_status) }
                ]}
              >
                {order.order_status}
              </Text>
            </View>

            <Text style={styles.canteen}>
              {order.canteen}
            </Text>

            <View style={styles.divider} />

            {order.items.map((item, index) => (
              <View key={`${order.id}-${index}`} style={styles.itemRow}>
                <Text style={styles.itemName}>
                  {item.name} × {item.quantity}
                </Text>

                <Text style={styles.itemPrice}>
                  ₹{Number(item.subtotal).toFixed(2)}
                </Text>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Pickup time</Text>

              <Text style={styles.detailValue}>
                {order.pickup_slot
                  ? `${formatTime(order.pickup_slot.start_time)} - ${formatTime(order.pickup_slot.end_time)}`
                  : "Unavailable"}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment method</Text>
              <Text style={styles.detailValue}>
                {order.payment_method}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment status</Text>
              <Text style={styles.pending}>
                {order.payment_status}
              </Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>

              <Text style={styles.total}>
                ₹{Number(order.total_amount).toFixed(2)}
              </Text>
            </View>

          </View>
        ))
      )}

      <TouchableOpacity
        style={styles.refreshButton}
        onPress={fetchOrders}
      >
        <Text style={styles.refreshText}>Refresh Orders</Text>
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
    fontSize: 27,
    fontWeight: "bold",
    color: "#29231F",
    marginTop: 35
  },
  subtitle: {
    color: "#887D75",
    marginTop: 8,
    marginBottom: 22
  },
  loader: {
    marginTop: 50
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 17,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#EADFD5"
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  orderId: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#29231F"
  },
  date: {
    fontSize: 12,
    color: "#887D75",
    marginTop: 5
  },
  status: {
    fontSize: 13,
    fontWeight: "bold",
    textTransform: "capitalize"
  },
  canteen: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#E87526",
    marginTop: 15
  },
  divider: {
    height: 1,
    backgroundColor: "#EADFD5",
    marginVertical: 13
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 9
  },
  itemName: {
    color: "#29231F",
    flex: 1
  },
  itemPrice: {
    fontWeight: "600",
    color: "#29231F"
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10
  },
  detailLabel: {
    color: "#887D75",
    fontSize: 13
  },
  detailValue: {
    color: "#29231F",
    fontSize: 13,
    fontWeight: "600"
  },
  pending: {
    color: "#B7791F",
    fontWeight: "bold",
    textTransform: "capitalize"
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5
  },
  totalLabel: {
    fontWeight: "bold",
    fontSize: 16
  },
  total: {
    fontWeight: "bold",
    fontSize: 19,
    color: "#E87526"
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 65
  },
  emptyIcon: {
    fontSize: 48
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 15,
    color: "#29231F"
  },
  emptyText: {
    color: "#887D75",
    marginTop: 8
  },
  error: {
    color: "#D93025",
    textAlign: "center"
  },
  retryButton: {
    marginTop: 15,
    padding: 12,
    backgroundColor: "#E87526",
    borderRadius: 8
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  },
  refreshButton: {
    backgroundColor: "#E87526",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
    marginBottom: 35
  },
  refreshText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  }
});
