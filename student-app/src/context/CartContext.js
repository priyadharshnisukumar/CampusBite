
import React, { createContext, useContext, useState } from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {

  const [items, setItems] = useState([]);
  const [cartCanteen, setCartCanteen] = useState(null);

  // ADD ITEM
  const addToCart = (canteen, item) => {

    if (cartCanteen && cartCanteen.id !== canteen.id) {
      return {
        success: false,
        message: "Your cart contains items from another canteen. Please clear your cart first."
      };
    }

    setCartCanteen(canteen);

    setItems((currentItems) => {

      const existingItem = currentItems.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existingItem) {
        return currentItems.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [
        ...currentItems,
        {
          ...item,
          quantity: 1
        }
      ];
    });

    return { success: true };
  };

  // INCREASE OR DECREASE QUANTITY
  const updateQuantity = (itemId, change) => {

    setItems((currentItems) => {

      const updatedItems = currentItems
        .map((item) =>
          item.id === itemId
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0);

      if (updatedItems.length === 0) {
        setCartCanteen(null);
      }

      return updatedItems;
    });
  };

  // REMOVE ITEM
  const removeItem = (itemId) => {

    setItems((currentItems) => {
      const updatedItems = currentItems.filter(
        (item) => item.id !== itemId
      );

      if (updatedItems.length === 0) {
        setCartCanteen(null);
      }

      return updatedItems;
    });
  };

  // CLEAR CART
  const clearCart = () => {
    setItems([]);
    setCartCanteen(null);
  };

  // CALCULATE SUBTOTAL
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // TOTAL NUMBER OF ITEMS
  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        cartCanteen,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        subtotal,
        itemCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
