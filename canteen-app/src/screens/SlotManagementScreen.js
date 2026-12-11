
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import {
  getShopSlots,
  createShopSlot,
  updateShopSlotStatus,
} from "../services/slotService";

import { COLORS } from "../styles/theme";

export default function SlotManagementScreen({ navigation }) {
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [capacity, setCapacity] = useState("10");

  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadSlots = async () => {
    try {
      const result = await getShopSlots();
      setSlots(result.slots || []);
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSlots();
    }, [])
  );

  const refreshSlots = () => {
    setRefreshing(true);
    loadSlots();
  };

  const handleCreateSlot = async () => {
    if (!date.trim() || !startTime.trim() || !endTime.trim() || !capacity.trim()) {
      Alert.alert("Missing details", "Please fill in all the fields.");
      return;
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!datePattern.test(date) ||
        !timePattern.test(startTime) ||
        !timePattern.test(endTime)) {
      Alert.alert(
        "Invalid format",
        "Use date YYYY-MM-DD and time HH:MM (24-hour format)."
      );
      return;
    }

    const [year, month, day] = date.split("-").map(Number);
const selectedDate = new Date(year, month - 1, day);

if (
  selectedDate.getFullYear() !== year ||
  selectedDate.getMonth() !== month - 1 ||
  selectedDate.getDate() !== day
) {
  Alert.alert("Invalid date", "Please enter a valid calendar date.");
  return;
}

    const capacityNumber = Number(capacity);

    if (!Number.isInteger(capacityNumber) ||
        capacityNumber < 1 ||
        capacityNumber > 500) {
      Alert.alert("Invalid capacity", "Capacity must be between 1 and 500.");
      return;
    }

    const start = new Date(`${date}T${startTime}:00`);
    const end = new Date(`${date}T${endTime}:00`);

    if (end <= start) {
      Alert.alert(
        "Invalid time",
        "End time must be later than start time on the same date."
      );
      return;
    }

    setSaving(true);

    try {
      await createShopSlot(
        `${date}T${startTime}:00`,
        `${date}T${endTime}:00`,
        capacityNumber
      );

      Alert.alert("Success", "Pickup slot created successfully!");

      setStartTime("");
      setEndTime("");
      setCapacity("10");

      await loadSlots();
    } catch (error) {
      Alert.alert("Unable to create slot", error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = (slot) => {
    Alert.alert(
      "Deactivate slot?",
      "Students will no longer be able to book this slot.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Deactivate",
          style: "destructive",
          onPress: async () => {
            try {
              await updateShopSlotStatus(slot.id, false);
              Alert.alert("Success", "Pickup slot deactivated.");
              await loadSlots();
            } catch (error) {
              Alert.alert("Unable to update slot", error.message);
            }
          },
        },
      ]
    );
  };

  const formatDateTime = (value) => {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;

    return parsed.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const renderSlot = (slot) => (
    <View key={slot.id} style={styles.slotCard}>
      <View style={styles.slotHeader}>
        <Text style={styles.slotTitle}>Pickup Slot #{slot.id}</Text>
        <Text
          style={[
            styles.status,
            slot.is_active ? styles.activeStatus : styles.inactiveStatus,
          ]}
        >
          {slot.is_active ? "ACTIVE" : "INACTIVE"}
        </Text>
      </View>

      <Text style={styles.slotTime}>
        {formatDateTime(slot.start_time)}
      </Text>

      <Text style={styles.slotTime}>
        To: {formatDateTime(slot.end_time)}
      </Text>

      <Text style={styles.capacityText}>
        Booked: {slot.booked_count} / {slot.capacity}
      </Text>

      <Text style={styles.capacityText}>
        Remaining: {slot.remaining_capacity}
      </Text>

      {slot.is_active && slot.booked_count === 0 && (
        <TouchableOpacity
          style={styles.deactivateButton}
          onPress={() => handleDeactivate(slot)}
        >
          <Text style={styles.deactivateButtonText}>Deactivate Slot</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refreshSlots} />
      }
    >
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>← Back to Dashboard</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>Manage Pickup Slots</Text>
      <Text style={styles.subtitle}>
        Create time slots for students to collect their orders.
      </Text>

      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Create New Slot</Text>

        <Text style={styles.label}>Pickup Date</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD (e.g. 2026-12-10)"
          placeholderTextColor={COLORS.secondaryText}
          value={date}
          onChangeText={setDate}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Start Time</Text>
        <TextInput
          style={styles.input}
          placeholder="HH:MM (e.g. 11:00)"
          placeholderTextColor={COLORS.secondaryText}
          value={startTime}
          onChangeText={setStartTime}
          keyboardType="numbers-and-punctuation"
        />

        <Text style={styles.label}>End Time</Text>
        <TextInput
          style={styles.input}
          placeholder="HH:MM (e.g. 11:30)"
          placeholderTextColor={COLORS.secondaryText}
          value={endTime}
          onChangeText={setEndTime}
          keyboardType="numbers-and-punctuation"
        />

        <Text style={styles.label}>Maximum Orders (Capacity)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 10"
          placeholderTextColor={COLORS.secondaryText}
          value={capacity}
          onChangeText={setCapacity}
          keyboardType="number-pad"
        />

        <TouchableOpacity
          style={[styles.createButton, saving && styles.disabledButton]}
          onPress={handleCreateSlot}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.createButtonText}>+ Create Pickup Slot</Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Your Pickup Slots</Text>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : slots.length === 0 ? (
        <Text style={styles.emptyText}>
          No pickup slots created yet. Create your first slot above.
        </Text>
      ) : (
        slots.map(renderSlot)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    marginBottom: 18,
  },
  backText: {
    color: COLORS.primary,
    fontWeight: "600",
    fontSize: 15,
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.text,
  },
  subtitle: {
    color: COLORS.secondaryText,
    marginTop: 6,
    marginBottom: 20,
  },
  formCard: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 14,
    marginBottom: 25,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 7,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    padding: 12,
    color: COLORS.text,
    backgroundColor: COLORS.background,
    fontSize: 14,
  },
  createButton: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 22,
  },
  disabledButton: {
    opacity: 0.6,
  },
  createButtonText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 16,
  },
  slotCard: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 13,
    elevation: 2,
  },
  slotHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  slotTitle: {
    color: COLORS.text,
    fontWeight: "bold",
    fontSize: 16,
  },
  status: {
    fontSize: 11,
    fontWeight: "bold",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    overflow: "hidden",
  },
  activeStatus: {
    color: "#24834A",
    backgroundColor: "#E4F5E9",
  },
  inactiveStatus: {
    color: COLORS.secondaryText,
    backgroundColor: "#EFEAE6",
  },
  slotTime: {
    color: COLORS.text,
    marginBottom: 5,
  },
  capacityText: {
    color: COLORS.secondaryText,
    marginTop: 5,
  },
  deactivateButton: {
    borderWidth: 1,
    borderColor: COLORS.error,
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 14,
  },
  deactivateButtonText: {
    color: COLORS.error,
    fontWeight: "600",
  },
  emptyText: {
    color: COLORS.secondaryText,
    textAlign: "center",
    marginTop: 15,
    lineHeight: 22,
  },
});
