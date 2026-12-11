
import React, { useCallback, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { COLORS } from "../styles/theme";
import { logoutShopkeeper } from "../services/authService";
import { getShopOrders } from "../services/orderService";
import { getTodaySales } from "../services/salesService";

export default function DashboardScreen({ navigation, route }) {
  const shop = route.params?.shop;

  const [newOrdersCount, setNewOrdersCount] = useState(0);
  const [activeOrdersCount, setActiveOrdersCount] = useState(0);

  const [completedOrders, setCompletedOrders] = useState(0);
  const [todayRevenue, setTodayRevenue] = useState(0);

  const [loadingCounts, setLoadingCounts] = useState(true);
  const [loadingSales, setLoadingSales] = useState(true);

  const fetchDashboardData = async () => {
    // Fetch new and active order counts
    try {
      const orders = await getShopOrders();

      const newCount = orders.filter(
        (order) => order.order_status === "placed"
      ).length;

      const activeCount = orders.filter((order) =>
        ["accepted", "preparing", "ready"].includes(order.order_status)
      ).length;

      setNewOrdersCount(newCount);
      setActiveOrdersCount(activeCount);
    } catch (error) {
      Alert.alert(
        "Error",
        "Unable to load order counts. Please try again."
      );
    } finally {
      setLoadingCounts(false);
    }

    // Fetch today's completed orders and revenue
    try {
      const sales = await getTodaySales();

      setCompletedOrders(Number(sales.completed_orders) || 0);
      setTodayRevenue(Number(sales.today_revenue) || 0);
    } catch (error) {
      Alert.alert(
        "Sales Error",
        error.message || "Unable to load today's sales."
      );
    } finally {
      setLoadingSales(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoadingCounts(true);
      setLoadingSales(true);
      fetchDashboardData();
    }, [])
  );

  const handleLogout = async () => {
    await logoutShopkeeper();
    navigation.replace("Login");
  };

  const formattedRevenue = `₹${todayRevenue.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <Text style={styles.logo}>CampusBite</Text>

      <Text style={styles.heading}>Shop Dashboard</Text>

      <View style={styles.card}>
        <Text style={styles.welcome}>Welcome!</Text>

        <Text style={styles.shopName}>
          {shop?.name || "Your Shop"}
        </Text>

        <Text style={styles.location}>
          {shop?.location || "Shop Location"}
        </Text>
      </View>

      <Text style={styles.message}>
        Your shop is successfully connected to CampusBite!
      </Text>

      {/* TODAY'S SALES */}
      <View style={styles.salesCard}>
        <Text style={styles.salesHeading}>Today's Sales</Text>

        <Text style={styles.salesDescription}>
          Summary of orders completed today
        </Text>

        {loadingSales ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.salesLoader}
          />
        ) : (
          <View style={styles.salesMetrics}>
            <View style={styles.salesMetricBox}>
              <Text style={styles.salesMetricLabel}>
                Completed Orders
              </Text>

              <Text style={styles.completedOrdersValue}>
                {completedOrders}
              </Text>
            </View>

            <View style={styles.salesMetricBox}>
              <Text style={styles.salesMetricLabel}>
                Today's Revenue
              </Text>

              <Text style={styles.revenueValue}>
                {formattedRevenue}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* NEW ORDERS */}
      <View style={styles.orderSummaryCard}>
        <View>
          <Text style={styles.summaryTitle}>New Orders</Text>
          <Text style={styles.summaryDescription}>
            Orders waiting for your response
          </Text>
        </View>

        {loadingCounts ? (
          <ActivityIndicator color="#D97706" />
        ) : (
          <Text style={styles.newCount}>{newOrdersCount}</Text>
        )}

        <TouchableOpacity
          style={styles.newOrdersButton}
          onPress={() => navigation.navigate("NewOrders")}
        >
          <Text style={styles.buttonText}>View New Orders</Text>
        </TouchableOpacity>
      </View>

      {/* ACTIVE ORDERS */}
      <View style={styles.orderSummaryCard}>
        <View>
          <Text style={styles.summaryTitle}>Active Orders</Text>
          <Text style={styles.summaryDescription}>
            Accepted orders being processed
          </Text>
        </View>

        {loadingCounts ? (
          <ActivityIndicator color="#2563EB" />
        ) : (
          <Text style={styles.activeCount}>{activeOrdersCount}</Text>
        )}

        <TouchableOpacity
          style={styles.activeOrdersButton}
          onPress={() => navigation.navigate("ActiveOrders")}
        >
          <Text style={styles.buttonText}>View Active Orders</Text>
        </TouchableOpacity>
      </View>

      {/* MANAGE ORDERS */}
      <TouchableOpacity
        style={styles.ordersButton}
        onPress={() => navigation.navigate("Orders")}
      >
        <Text style={styles.buttonText}>📦 Manage Orders</Text>
      </TouchableOpacity>

      {/* MANAGE MENU */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => navigation.navigate("MenuManagement")}
      >
        <Text style={styles.buttonText}>🍔 Manage Menu</Text>
      </TouchableOpacity>

      {/* PICKUP SLOTS */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => navigation.navigate("SlotManagement")}
      >
        <Text style={styles.buttonText}>Manage Pickup Slots</Text>
      </TouchableOpacity>

      {/* LOGOUT */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    padding: 24,
    paddingTop: 55,
    paddingBottom: 40,
  },

  logo: {
    fontSize: 27,
    fontWeight: "bold",
    color: COLORS.primary,
    textAlign: "center",
    marginBottom: 15,
  },

  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 25,
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 25,
    borderRadius: 16,
    elevation: 3,
  },

  welcome: {
    fontSize: 16,
    color: COLORS.secondaryText,
  },

  shopName: {
    fontSize: 23,
    fontWeight: "bold",
    color: COLORS.primary,
    marginTop: 10,
  },

  location: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginTop: 8,
  },

  message: {
    textAlign: "center",
    color: COLORS.secondaryText,
    marginTop: 20,
    marginBottom: 10,
    lineHeight: 22,
  },

  salesCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 16,
    marginTop: 15,
    elevation: 3,
  },

  salesHeading: {
    fontSize: 21,
    fontWeight: "bold",
    color: COLORS.text,
  },

  salesDescription: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  salesLoader: {
    marginVertical: 25,
  },

  salesMetrics: {
    flexDirection: "row",
    marginTop: 18,
    gap: 12,
  },

  salesMetricBox: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 14,
    borderRadius: 12,
  },

  salesMetricLabel: {
    fontSize: 12,
    color: COLORS.secondaryText,
    fontWeight: "600",
  },

  completedOrdersValue: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#2563EB",
    marginTop: 10,
  },

  revenueValue: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#24834A",
    marginTop: 13,
  },

  orderSummaryCard: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 15,
    marginTop: 15,
    elevation: 3,
  },

  summaryTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.text,
  },

  summaryDescription: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  newCount: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#D97706",
    marginTop: 12,
  },

  activeCount: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#2563EB",
    marginTop: 12,
  },

  newOrdersButton: {
    backgroundColor: "#D97706",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  activeOrdersButton: {
    backgroundColor: "#2563EB",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  ordersButton: {
    backgroundColor: "#24834A",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },

  menuButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
  },

  logoutButton: {
    backgroundColor: COLORS.text,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
  },

  buttonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "bold",
  },
});
