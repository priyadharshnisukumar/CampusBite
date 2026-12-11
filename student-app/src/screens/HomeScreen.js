
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import { COLORS } from "../styles/theme";
import { getCanteens } from "../services/canteenService";

export default function HomeScreen({ navigation, route }) {

  const studentName = route.params?.studentName || "Student";

  const [canteens, setCanteens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCanteens();
  }, []);

  const fetchCanteens = async () => {
    try {
      const data = await getCanteens();
      setCanteens(data);
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCanteenSelect = (canteen) => {
    navigation.navigate("Menu", {
      canteen: canteen,
    });
  };

  return (
    <ScrollView style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.logo}>CampusBite 🍴</Text>

        <Text style={styles.greeting}>
          Hello, {studentName}!
        </Text>

        <Text style={styles.subtitle}>
          What would you like to eat today?
        </Text>
      </View>

      <TouchableOpacity
  style={{
    backgroundColor: "#E87526",
    padding: 15,
    borderRadius: 12,
    marginBottom: 20
  }}
  onPress={() => navigation.navigate("MyOrders")}
>
  <Text style={{
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center"
  }}>
    📦 Your Orders
  </Text>
</TouchableOpacity>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Choose Your Canteen
        </Text>

        <Text style={styles.sectionSubtitle}>
          Explore food from your campus
        </Text>
      </View>

      {loading ? (

        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={styles.loader}
        />

      ) : canteens.length === 0 ? (

        <Text style={styles.emptyText}>
          No canteens are currently available.
        </Text>

      ) : (

        canteens.map((canteen) => (

          <TouchableOpacity
            key={canteen.id}
            style={styles.canteenCard}
            onPress={() => handleCanteenSelect(canteen)}
          >

            <View style={styles.cardIcon}>
              <Text style={styles.iconText}>🍽️</Text>
            </View>

            <View style={styles.cardDetails}>
              <Text style={styles.canteenName}>
                {canteen.name}
              </Text>

              <Text style={styles.description}>
                {canteen.description}
              </Text>

              <Text style={styles.location}>
                📍 {canteen.location}
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>

          </TouchableOpacity>

        ))
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    backgroundColor: COLORS.white,
    padding: 25,
    paddingTop: 55,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  logo: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.primary,
    marginBottom: 25,
  },

  greeting: {
    fontSize: 27,
    fontWeight: "bold",
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 15,
    color: COLORS.secondaryText,
    marginTop: 7,
  },

  section: {
    paddingHorizontal: 20,
    marginTop: 25,
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  canteenCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginVertical: 9,
    padding: 16,
    borderRadius: 16,
    elevation: 3,
  },

  cardIcon: {
    width: 55,
    height: 55,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },

  iconText: {
    fontSize: 28,
  },

  cardDetails: {
    flex: 1,
    marginLeft: 14,
  },

  canteenName: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text,
  },

  description: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  location: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 7,
  },

  arrow: {
    fontSize: 27,
    color: COLORS.primary,
    marginLeft: 8,
  },

  loader: {
    marginTop: 50,
  },

  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: COLORS.secondaryText,
  },

});
