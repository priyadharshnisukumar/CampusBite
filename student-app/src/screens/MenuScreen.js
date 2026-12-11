
import React, { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";

import { COLORS } from "../styles/theme";
import { getCanteenMenu } from "../services/menuService";

export default function MenuScreen({ route, navigation }) {

  const { canteen } = route.params;

  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart, itemCount } = useCart();

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const data = await getCanteenMenu(canteen.id);
      setMenu(data);
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item) => {

  const result = addToCart(canteen, item);

  if (!result.success) {
    Alert.alert("Different Canteen", result.message);
    return;
  }

  Alert.alert("Added!", `${item.name} added to your cart.`);
};

  return (
    <View style={styles.container}>

      <View style={styles.header}>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>‹ Back</Text>
        </TouchableOpacity>

        <Text style={styles.canteenName}>
          {canteen.name}
        </Text>

        <Text style={styles.subtitle}>
          Explore our delicious menu!
        </Text>

        <TouchableOpacity
  style={{
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
    alignItems: "center"
  }}
  onPress={() => navigation.navigate("Cart")}
>
  <Text style={{ color: COLORS.white, fontWeight: "bold" }}>
    View Cart ({itemCount})
  </Text>
</TouchableOpacity>

      </View>

      <ScrollView contentContainerStyle={styles.menuContainer}>

        <Text style={styles.sectionTitle}>
          Available Food
        </Text>

        {loading ? (

          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.loader}
          />

        ) : menu.length === 0 ? (

          <Text style={styles.emptyText}>
            No food items available right now.
          </Text>

        ) : (

          menu.map((item) => (

            <View key={item.id} style={styles.foodCard}>

              <View style={styles.foodDetails}>

                <Text style={styles.foodName}>
                  {item.name}
                </Text>

                <Text style={styles.category}>
                  {item.category}
                </Text>

                <Text style={styles.description}>
                  {item.description}
                </Text>

                <Text style={styles.preparation}>
                  Preparation: {item.preparation_time} mins
                </Text>

                <Text style={styles.price}>
                  ₹{item.price.toFixed(2)}
                </Text>

              </View>

              <TouchableOpacity
                style={styles.addButton}
                onPress={() => handleAddToCart(item)}
              >
                <Text style={styles.addButtonText}>
                  + Add
                </Text>
              </TouchableOpacity>

            </View>

          ))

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
    backgroundColor: COLORS.white,
    padding: 22,
    paddingTop: 55,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },

  backButton: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 18,
  },

  canteenName: {
    fontSize: 26,
    fontWeight: "bold",
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginTop: 7,
  },

  menuContainer: {
    padding: 20,
    paddingBottom: 40,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 15,
  },

  foodCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 16,
    marginBottom: 13,
    flexDirection: "row",
    alignItems: "center",
    elevation: 3,
  },

  foodDetails: {
    flex: 1,
  },

  foodName: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text,
  },

  category: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 5,
    fontWeight: "600",
  },

  description: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  preparation: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginTop: 6,
  },

  price: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.primary,
    marginTop: 9,
  },

  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
    marginLeft: 10,
  },

  addButtonText: {
    color: COLORS.white,
    fontWeight: "bold",
  },

  loader: {
    marginTop: 50,
  },

  emptyText: {
    textAlign: "center",
    color: COLORS.secondaryText,
    marginTop: 40,
  },

});
