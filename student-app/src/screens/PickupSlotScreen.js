
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from "react-native";

import { useCart } from "../context/CartContext";
import { getPickupSlots } from "../services/pickupSlotService";

const INDIA_TIME_ZONE = "Asia/Kolkata";

export default function PickupSlotScreen({ navigation }) {
  const { cartCanteen } = useCart();

  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSlots = async () => {
      try {
        setLoading(true);
        setError("");

        const availableSlots = await getPickupSlots(cartCanteen.id);

        setSlots(availableSlots);
      } catch (err) {
        setError(err.message || "Unable to load pickup slots.");
      } finally {
        setLoading(false);
      }
    };

    if (cartCanteen) {
      loadSlots();
    } else {
      setError("No canteen selected.");
      setLoading(false);
    }
  }, [cartCanteen?.id]);

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString("en-IN", {
      timeZone: INDIA_TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  const getDateKey = (dateString) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: INDIA_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date(dateString));

    const values = {};

    parts.forEach((part) => {
      values[part.type] = part.value;
    });

    return `${values.year}-${values.month}-${values.day}`;
  };

  const formatDateHeading = (dateKey) => {
    const [year, month, day] = dateKey.split("-").map(Number);

    const date = new Date(Date.UTC(year, month - 1, day, 12));

    return date.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    });
  };

  const groupedSlots = slots.reduce((groups, slot) => {
    const dateKey = getDateKey(slot.start_time);

    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }

    groups[dateKey].push(slot);

    return groups;
  }, {});

  const handleContinue = () => {
    if (!selectedSlot) {
      Alert.alert("Select a slot", "Please choose a pickup time.");
      return;
    }

    navigation.navigate("Payment", {
      selectedSlot
    });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Choose Pickup Time</Text>

      <Text style={styles.subtitle}>
        Select a convenient time to collect your order.
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#E87526" />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : slots.length === 0 ? (
        <Text style={styles.empty}>
          No available pickup slots at the moment.
          Please check again later.
        </Text>
      ) : (
        Object.keys(groupedSlots).sort().map((dateKey) => (
          <View key={dateKey} style={styles.dateSection}>
            <Text style={styles.dateText}>
              {formatDateHeading(dateKey)}
            </Text>

            {groupedSlots[dateKey].map((slot) => {
              const isSelected = selectedSlot?.id === slot.id;

              return (
                <TouchableOpacity
                  key={slot.id}
                  style={[
                    styles.slotCard,
                    isSelected && styles.selectedSlot
                  ]}
                  onPress={() => setSelectedSlot(slot)}
                >
                  <View>
                    <Text style={styles.slotTime}>
                      {formatTime(slot.start_time)} -{" "}
                      {formatTime(slot.end_time)}
                    </Text>

                    <Text style={styles.capacity}>
                      {slot.remaining_capacity} spaces available
                    </Text>
                  </View>

                  <Text style={styles.radio}>
                    {isSelected ? "●" : "○"}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))
      )}

      <TouchableOpacity
        style={[
          styles.button,
          (!selectedSlot || loading || !!error || slots.length === 0) &&
            styles.disabledButton
        ]}
        onPress={handleContinue}
        disabled={!selectedSlot || loading || !!error || slots.length === 0}
      >
        <Text style={styles.buttonText}>
          Continue to Payment
        </Text>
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
    marginTop: 35
  },
  subtitle: {
    color: "#887D75",
    marginTop: 8,
    marginBottom: 25
  },
  dateSection: {
    marginBottom: 18
  },
  dateText: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#29231F"
  },
  slotCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EADFD5",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  selectedSlot: {
    borderColor: "#E87526",
    borderWidth: 2,
    backgroundColor: "#FFF0E3"
  },
  slotTime: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#29231F"
  },
  capacity: {
    color: "#887D75",
    marginTop: 5
  },
  radio: {
    fontSize: 22,
    color: "#E87526"
  },
  button: {
    backgroundColor: "#E87526",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 35
  },
  disabledButton: {
    backgroundColor: "#C9BDB3"
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  },
  empty: {
    color: "#887D75",
    textAlign: "center",
    marginTop: 25,
    lineHeight: 22
  },
  error: {
    color: "#D93025",
    marginTop: 20
  }
});
