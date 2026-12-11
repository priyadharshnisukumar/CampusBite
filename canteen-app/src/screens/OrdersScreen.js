
import React, { useCallback, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { COLORS } from "../styles/theme";
import {
  getShopOrders,
  updateOrderStatus,
} from "../services/orderService";


const STATUS_COLORS = {
  placed: "#D97706",
  accepted: "#24834A",
  rejected: "#D93025",
  preparing: "#2563EB",
  ready: "#0D9488",
  completed: "#24834A",
};


const STATUS_LABELS = {
  placed: "New Order",
  accepted: "Accepted",
  rejected: "Rejected",
  preparing: "Preparing",
  ready: "Ready for Pickup",
  completed: "Completed",
};


export default function OrdersScreen() {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);


  const fetchOrders = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      const result = await getShopOrders();
      setOrders(result || []);

    } catch (error) {
      Alert.alert("Error", error.message);

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };


  useFocusEffect(
    useCallback(() => {
      fetchOrders();

      return undefined;
    }, [])
  );


  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders(false);
  };


  const changeStatus = async (orderId, status) => {

    const actionText = status === "rejected"
      ? "reject"
      : status === "accepted"
      ? "accept"
      : `mark as ${STATUS_LABELS[status]}`;

    Alert.alert(
      "Confirm Action",
      `Are you sure you want to ${actionText} this order?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Confirm",
          onPress: async () => {

            try {
              setUpdatingId(orderId);

              await updateOrderStatus(orderId, status);

              Alert.alert(
                "Success",
                `Order ${STATUS_LABELS[status]} successfully!`
              );

              await fetchOrders(false);

            } catch (error) {
              Alert.alert("Error", error.message);

            } finally {
              setUpdatingId(null);
            }
          },
        },
      ]
    );
  };


  const renderOrder = (order) => {

    const status = order.order_status;

    return (
      <View key={order.id} style={styles.orderCard}>

        <View style={styles.orderHeader}>

          <View>
            <Text style={styles.orderNumber}>
              Order #{order.id}
            </Text>

            <Text style={styles.studentName}>
              {order.student?.name || "Student"}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  STATUS_COLORS[status] || COLORS.secondaryText,
              },
            ]}
          >
            <Text style={styles.statusText}>
              {STATUS_LABELS[status] || status}
            </Text>
          </View>

        </View>


        <View style={styles.divider} />

        <Text style={styles.sectionHeading}>
          Ordered Items
        </Text>

        {order.items?.map((item) => (
          <View key={item.id} style={styles.itemRow}>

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
          <Text style={styles.detailLabel}>Total Amount</Text>
          <Text style={styles.totalAmount}>
            ₹{Number(order.total_amount).toFixed(2)}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Payment</Text>
          <Text style={styles.detailValue}>
            {order.payment_method} - {order.payment_status}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Pickup Slot</Text>
          <Text style={styles.detailValue}>
            {order.pickup_slot
              ? `${new Date(order.pickup_slot.start_time).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })} - ${new Date(order.pickup_slot.end_time).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`
              : "Not available"}
          </Text>
        </View>


        <View style={styles.actionContainer}>

          {status === "placed" && (
            <>
              <TouchableOpacity
                style={styles.acceptButton}
                disabled={updatingId === order.id}
                onPress={() => changeStatus(order.id, "accepted")}
              >
                <Text style={styles.buttonText}>
                  Accept Order
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.rejectButton}
                disabled={updatingId === order.id}
                onPress={() => changeStatus(order.id, "rejected")}
              >
                <Text style={styles.buttonText}>
                  Reject Order
                </Text>
              </TouchableOpacity>
            </>
          )}

          {status === "accepted" && (
            <TouchableOpacity
              style={styles.progressButton}
              disabled={updatingId === order.id}
              onPress={() => changeStatus(order.id, "preparing")}
            >
              <Text style={styles.buttonText}>
                Start Preparing
              </Text>
            </TouchableOpacity>
          )}

          {status === "preparing" && (
            <TouchableOpacity
              style={styles.readyButton}
              disabled={updatingId === order.id}
              onPress={() => changeStatus(order.id, "ready")}
            >
              <Text style={styles.buttonText}>
                Mark Ready for Pickup
              </Text>
            </TouchableOpacity>
          )}

          {status === "ready" && (
            <TouchableOpacity
              style={styles.acceptButton}
              disabled={updatingId === order.id}
              onPress={() => changeStatus(order.id, "completed")}
            >
              <Text style={styles.buttonText}>
                Mark Completed
              </Text>
            </TouchableOpacity>
          )}

          {updatingId === order.id && (
            <ActivityIndicator
              color={COLORS.primary}
              style={styles.loader}
            />
          )}

        </View>

      </View>
    );
  };


  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading orders...</Text>
      </View>
    );
  }


  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.heading}>Customer Orders</Text>
        <Text style={styles.subtitle}>
          Manage your incoming orders
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
          />
        }
      >

        {orders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyTitle}>No Orders Yet</Text>
            <Text style={styles.emptyText}>
              New student orders will appear here.
            </Text>
          </View>
        ) : (
          orders.map(renderOrder)
        )}

      </ScrollView>

    </View>
  );
}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    padding: 22,
    paddingTop: 55,
    backgroundColor: COLORS.white,
  },

  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 35,
  },

  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 17,
    marginBottom: 16,
    elevation: 3,
  },

  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  orderNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },

  studentName: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  statusBadge: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },

  statusText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 11,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },

  sectionHeading: {
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 10,
  },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 9,
  },

  itemName: {
    color: COLORS.text,
    fontSize: 14,
    flex: 1,
  },

  itemPrice: {
    color: COLORS.text,
    fontWeight: "600",
    marginLeft: 10,
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  detailLabel: {
    color: COLORS.secondaryText,
    fontSize: 13,
  },

  detailValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "500",
  },

  totalAmount: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  actionContainer: {
    marginTop: 10,
    gap: 10,
  },

  acceptButton: {
    backgroundColor: "#24834A",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
  },

  rejectButton: {
    backgroundColor: "#D93025",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
  },

  progressButton: {
    backgroundColor: "#2563EB",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
  },

  readyButton: {
    backgroundColor: "#0D9488",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 14,
  },

  loader: {
    marginTop: 8,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    color: COLORS.secondaryText,
    marginTop: 12,
  },

  emptyContainer: {
    alignItems: "center",
    marginTop: 100,
  },

  emptyEmoji: {
    fontSize: 55,
  },

  emptyTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: COLORS.text,
    marginTop: 15,
  },

  emptyText: {
    color: COLORS.secondaryText,
    marginTop: 8,
    textAlign: "center",
  },

});
