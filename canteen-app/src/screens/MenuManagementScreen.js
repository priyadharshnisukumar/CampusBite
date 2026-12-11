
import React, { useState, useCallback } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Switch,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import {
  getShopMenu,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "../services/menuService";

import { COLORS } from "../styles/theme";


export default function MenuManagementScreen({ navigation }) {

  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const emptyForm = {
    name: "",
    description: "",
    price: "",
    category: "",
    preparation_time: "10",
    image_url: "",
  };

  const [form, setForm] = useState(emptyForm);


  // FETCH MENU
  const fetchMenu = async () => {
    try {
      setLoading(true);

      const result = await getShopMenu();

      setMenu(result || []);

    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };


  // REFRESH WHEN SCREEN OPENS
  useFocusEffect(
    useCallback(() => {
      fetchMenu();
    }, [])
  );


  // UPDATE FORM
  const updateField = (field, value) => {
    setForm(previous => ({
      ...previous,
      [field]: value,
    }));
  };


  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingItem(null);
    setForm({ ...emptyForm });
    setModalVisible(true);
  };


  // OPEN EDIT FORM
  const openEditForm = (item) => {
    setEditingItem(item);

    setForm({
      name: item.name || "",
      description: item.description || "",
      price: String(item.price),
      category: item.category || "",
      preparation_time: String(item.preparation_time || 10),
      image_url: item.image_url || "",
    });

    setModalVisible(true);
  };


  // SAVE ITEM
  const handleSave = async () => {

    if (
      !form.name.trim() ||
      !form.category.trim() ||
      !form.price.trim()
    ) {
      Alert.alert(
        "Missing Details",
        "Enter food name, category and price."
      );
      return;
    }

    const price = Number(form.price);
    const preparationTime = Number(form.preparation_time);

    if (!Number.isFinite(price) || price <= 0) {
      Alert.alert("Invalid Price", "Enter a valid price.");
      return;
    }

    if (
      !Number.isInteger(preparationTime) ||
      preparationTime < 1
    ) {
      Alert.alert(
        "Invalid Preparation Time",
        "Enter a valid preparation time."
      );
      return;
    }

    const itemData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: price,
      category: form.category.trim(),
      preparation_time: preparationTime,
      image_url: form.image_url.trim(),
    };

    try {

      setSaving(true);

      console.log("SAVING MENU ITEM:", itemData);

      if (editingItem) {

        await updateMenuItem(editingItem.id, itemData);

        Alert.alert("Success", "Menu item updated!");

      } else {

        await addMenuItem(itemData);

        Alert.alert("Success", "New menu item added!");

      }

      setModalVisible(false);
      setEditingItem(null);
      setForm({ ...emptyForm });

      await fetchMenu();

    } catch (error) {

      console.log("SAVE ERROR:", error);

      Alert.alert("Error", error.message);

    } finally {

      setSaving(false);

    }
  };


  // TOGGLE AVAILABILITY
  const toggleAvailability = async (item) => {

    try {

      await updateMenuItem(item.id, {
        is_available: !item.is_available,
      });

      setMenu(previous =>
        previous.map(current =>
          current.id === item.id
            ? {
                ...current,
                is_available: !item.is_available,
              }
            : current
        )
      );

    } catch (error) {

      Alert.alert("Error", error.message);

    }
  };


  // DELETE ITEM
  const confirmDelete = (item) => {

    Alert.alert(
      "Delete Menu Item",
      `Remove ${item.name} from your menu?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {

            try {

              await deleteMenuItem(item.id);

              Alert.alert(
                "Success",
                "Menu item removed successfully."
              );

              await fetchMenu();

            } catch (error) {

              Alert.alert("Error", error.message);

            }
          },
        },
      ]
    );
  };


  // INPUT FIELD
  const renderInput = (
    label,
    field,
    placeholder,
    keyboardType = "default",
    multiline = false
  ) => (

    <View style={styles.inputGroup}>

      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          multiline && styles.multilineInput,
        ]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.secondaryText}
        value={form[field]}
        onChangeText={value => updateField(field, value)}
        keyboardType={keyboardType}
        multiline={multiline}
        autoCapitalize={
          field === "image_url" ? "none" : "sentences"
        }
      />

    </View>
  );


  // MENU ITEM CARD
  const renderMenuItem = (item) => (

    <View
      key={item.id}
      style={[
        styles.itemCard,
        !item.is_available && styles.unavailableCard,
      ]}
    >

      <View style={styles.itemHeader}>

        <View style={{ flex: 1 }}>

          <Text style={styles.itemName}>
            {item.name}
          </Text>

          <Text style={styles.category}>
            {item.category}
          </Text>

        </View>

        <Text style={styles.price}>
          ₹{Number(item.price).toFixed(2)}
        </Text>

      </View>


      {item.description ? (

        <Text style={styles.description}>
          {item.description}
        </Text>

      ) : null}


      <Text style={styles.preparation}>
        Preparation: {item.preparation_time} minutes
      </Text>


      <View style={styles.availabilityRow}>

        <Text style={styles.availabilityText}>
          {item.is_available ? "Available" : "Unavailable"}
        </Text>

        <Switch
          value={item.is_available}
          onValueChange={() => toggleAvailability(item)}
          trackColor={{
            false: "#D5D5D5",
            true: "#A5D6B3",
          }}
          thumbColor={
            item.is_available
              ? COLORS.success
              : "#888888"
          }
        />

      </View>


      <View style={styles.actionRow}>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => openEditForm(item)}
        >

          <Text style={styles.editButtonText}>
            Edit
          </Text>

        </TouchableOpacity>


        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmDelete(item)}
        >

          <Text style={styles.deleteButtonText}>
            Delete
          </Text>

        </TouchableOpacity>

      </View>

    </View>
  );


  return (

    <View style={styles.container}>

      {/* HEADER */}

      <View style={styles.header}>

        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >

          <Text style={styles.backButton}>
            ‹ Back
          </Text>

        </TouchableOpacity>

        <Text style={styles.heading}>
          Manage Menu
        </Text>

        <Text style={styles.subtitle}>
          Add and manage your food items.
        </Text>

      </View>


      {/* ADD BUTTON */}

      <TouchableOpacity
        style={styles.addButton}
        onPress={openAddForm}
      >

        <Text style={styles.addButtonText}>
          + Add New Item
        </Text>

      </TouchableOpacity>


      {/* MENU LIST */}

      {loading ? (

        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={{ marginTop: 40 }}
        />

      ) : (

        <ScrollView
          contentContainerStyle={styles.listContainer}
        >

          <View style={styles.listHeader}>

            <Text style={styles.listTitle}>
              Your Menu
            </Text>

            <TouchableOpacity onPress={fetchMenu}>

              <Text style={styles.refreshText}>
                Refresh
              </Text>

            </TouchableOpacity>

          </View>


          <Text style={styles.itemCount}>
            {menu.length} menu items
          </Text>


          {menu.length === 0 ? (

            <View style={styles.emptyContainer}>

              <Text style={styles.emptyTitle}>
                No Menu Items Yet
              </Text>

              <Text style={styles.emptyText}>
                Start adding food items to your shop!
              </Text>

            </View>

          ) : (

            menu.map(item => renderMenuItem(item))

          )}

        </ScrollView>

      )}


      {/* ADD / EDIT MODAL */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >

        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={
            Platform.OS === "ios" ? "padding" : undefined
          }
        >

          <ScrollView
            contentContainerStyle={styles.modalContent}
            keyboardShouldPersistTaps="handled"
          >

            <Text style={styles.modalHeading}>
              {editingItem ? "Edit Menu Item" : "Add New Item"}
            </Text>

            <Text style={styles.modalSubtitle}>
              Enter the food item details.
            </Text>


            {renderInput(
              "Food Name *",
              "name",
              "Example: Veg Burger"
            )}

            {renderInput(
              "Description",
              "description",
              "Describe the food item",
              "default",
              true
            )}

            {renderInput(
              "Price (₹) *",
              "price",
              "Example: 80",
              "decimal-pad"
            )}

            {renderInput(
              "Category *",
              "category",
              "Example: Snacks"
            )}

            {renderInput(
              "Preparation Time (minutes)",
              "preparation_time",
              "Example: 10",
              "number-pad"
            )}

            {renderInput(
              "Image URL (optional)",
              "image_url",
              "Enter image URL"
            )}


            {/* SAVE BUTTON */}

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
              disabled={saving}
            >

              {saving ? (

                <ActivityIndicator color={COLORS.white} />

              ) : (

                <Text style={styles.saveButtonText}>
                  {editingItem ? "Save Changes" : "Add Item"}
                </Text>

              )}

            </TouchableOpacity>


            {/* CANCEL BUTTON */}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}
              disabled={saving}
            >

              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>

            </TouchableOpacity>

          </ScrollView>

        </KeyboardAvoidingView>

      </Modal>

    </View>
  );

}


// STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    paddingTop: 55,
    paddingHorizontal: 22,
    paddingBottom: 15,
  },

  backButton: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 18,
  },

  heading: {
    fontSize: 27,
    fontWeight: "bold",
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginTop: 7,
  },

  addButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 22,
    marginBottom: 15,
    alignItems: "center",
  },

  addButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  listContainer: {
    padding: 20,
    paddingBottom: 40,
  },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  listTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: COLORS.text,
  },

  refreshText: {
    color: COLORS.primary,
    fontWeight: "bold",
  },

  itemCount: {
    color: COLORS.secondaryText,
    marginTop: 5,
    marginBottom: 15,
  },

  itemCard: {
    backgroundColor: COLORS.white,
    padding: 17,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 2,
  },

  unavailableCard: {
    opacity: 0.7,
  },

  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  itemName: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },

  category: {
    color: COLORS.primary,
    marginTop: 5,
    fontSize: 13,
    fontWeight: "600",
  },

  price: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.success,
  },

  description: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 10,
    lineHeight: 19,
  },

  preparation: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginTop: 10,
  },

  availabilityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 12,
    paddingTop: 10,
  },

  availabilityText: {
    color: COLORS.text,
    fontWeight: "600",
  },

  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },

  editButton: {
    flex: 1,
    padding: 12,
    borderRadius: 9,
    backgroundColor: "#FFF0E5",
    alignItems: "center",
  },

  editButtonText: {
    color: COLORS.primary,
    fontWeight: "bold",
  },

  deleteButton: {
    flex: 1,
    padding: 12,
    borderRadius: 9,
    backgroundColor: "#FCE8E6",
    alignItems: "center",
  },

  deleteButtonText: {
    color: COLORS.error,
    fontWeight: "bold",
  },

  emptyContainer: {
    backgroundColor: COLORS.white,
    padding: 30,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 20,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.text,
  },

  emptyText: {
    color: COLORS.secondaryText,
    textAlign: "center",
    marginTop: 10,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  modalContent: {
    padding: 22,
    paddingTop: 55,
    paddingBottom: 40,
  },

  modalHeading: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.text,
  },

  modalSubtitle: {
    color: COLORS.secondaryText,
    marginTop: 7,
    marginBottom: 25,
  },

  inputGroup: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 7,
  },

  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: COLORS.text,
  },

  multilineInput: {
    height: 85,
    textAlignVertical: "top",
  },

  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  cancelButton: {
    padding: 15,
    alignItems: "center",
    marginTop: 8,
  },

  cancelButtonText: {
    color: COLORS.secondaryText,
    fontWeight: "bold",
  },

});
