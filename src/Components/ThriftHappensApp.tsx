import { useEffect, useState } from "react";
import axios from "axios";
import type { ClothingProduct } from "../data/data";
import ItemsContainer from "./ItemsContainer";
import NavBar from "./NavBar";
import CheckoutContainer from "./CheckoutContainer";
import FormComponent from "./FormComponent";

export interface ItemsContainerProps {
  products: ClothingProduct[];
  itemsQuantity: ItemsQuantity[];
  handleAdjustQuantityCounter: (
    id: number,
    delta: number,
    quantity: number,
  ) => void;
  handleAddToCheckout: (
    id: number,
    image: string,
    name: string,
    quantity: number,
    userQuantity: number,
    price: number,
  ) => void;
  handledProductEdit: (product: ClothingProduct) => void;
  handledDeleteProduct: (id: number) => void;
}

export interface ItemsQuantity {
  id: number;
  userQuantity: number;
  remainQuantity: number;
}

export interface CheckoutItem {
  id: number;
  name: string;
  price: number;
  userQuantity: number;
  quantity: number;
  image: string;
}

export interface CheckoutContainerProps {
  checkoutItems: CheckoutItem[];
  checkoutTotal: number;
  handleRemoveFromCheckout: (id: number) => void;
  handleEmptyCheckout: () => void;
}

export default function ThriftHappensApp() {
  const [products, setProducts] = useState<ClothingProduct[]>([]);
  const [itemsQuantity, setItemsQuantity] = useState<ItemsQuantity[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [formProduct, setFormProduct] = useState<ClothingProduct>({
    id: 0,
    name: "",
    image: "",
    fit: "men",
    category: "t-shirt",
    color: "",
    description: "",
    size: "M",
    price: 0,
    quantity: 0,
    itemQuantity: 0,
  });

  useEffect(() => {
    axios
      .get<ClothingProduct[]>("http://localhost:3000/data")
      .then((response) => {
        setProducts(response.data);

        setItemsQuantity(
          response.data.map((prod) => ({
            id: prod.id,
            userQuantity: 0,
            remainQuantity: prod.quantity,
          })),
        );
      })
      .catch(() => {
        setLoadError("Could not load products. Please try again later.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  async function handleSubmit() {
    try {
      if (isEditing) {
        const response = await axios.patch<ClothingProduct>(
          `http://localhost:3000/data/${formProduct.id}`,
          formProduct,
        );

        setProducts((prevProducts) =>
          prevProducts.map((product) =>
            product.id === response.data.id ? response.data : product,
          ),
        );

        setCheckoutItems((prevItems) =>
          prevItems.map((item) =>
            item.id === response.data.id
            ? {
              ...item, 
              name: response.data.name,
              image: response.data.image,
              price: response.data.price,
              quantity: response.data.quantity,
            }
            : item,  
          ),
        );  

        setMessage("Listing updated successfully!");
      } else {
        const newProduct = {
          ...formProduct,
          id:
            products.length > 0
              ? Math.max(...products.map((prod) => prod.id)) + 1
              : 0,
          itemQuantity: 0,
        };

        const response = await axios.post<ClothingProduct>(
          "http://localhost:3000/data",
          newProduct,
        );

        setProducts((prevProducts) => [...prevProducts, response.data]);

        setItemsQuantity((prevItems) => [
          ...prevItems,
          {
            id: response.data.id,
            userQuantity: 0,
            remainQuantity: response.data.quantity,
          },
        ]);

        setMessage("Listing added successfully!");
      }

      setFormProduct({
        id: 0,
        name: "",
        image: "",
        fit: "men",
        category: "t-shirt",
        color: "",
        description: "",
        size: "M",
        price: 0,
        quantity: 0,
        itemQuantity: 0,
      });

      setIsEditing(false);
    } catch {
      setMessage("Error saving listing. Please try again.");
    }
  }

  function handledProductEdit(product: ClothingProduct) {
    setFormProduct(product);
    setIsEditing(true);
    setMessage("Editing Listing");
  }

  async function handledDeleteProduct(id: number) {
    try {
      await axios.delete('http://localhost:3000/data/${id}');

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product.id !== id),
      );

      setItemsQuantity((prevItems) =>
        prevItems.filter((item) => item.id !== id),
      );

      setCheckoutItems((prevItems) =>
        prevItems.filter((item) => item.id !== id),
      );

      setMessage("Listing deleted successfully");
    } catch {
      setMessage("Error deleting listing");
    }
  }

  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);

  function handleAdjustQuantityCounter(
    id: number,
    delta: number,
    remainQuantity: number,
  ) {
    setItemsQuantity((prevData) =>
      prevData.map((prev) =>
        prev.id === id
          ? {
              ...prev,
              userQuantity: Math.max(
                prev.userQuantity + delta <= remainQuantity
                  ? prev.userQuantity + delta
                  : prev.userQuantity,
                0,
              ),
              remainQuantity: Math.max(
                prev.remainQuantity - delta <= remainQuantity
                  ? prev.remainQuantity - delta
                  : prev.remainQuantity,
                0,
              ),
            }
          : { ...prev },
      ),
    );
  }

  function handleAddToCheckout(
    id: number,
    image: string,
    name: string,
    quantity: number,
    userQuantity: number,
    price: number,
  ) {
    setCheckoutItems((prevCheckout) => {
      const exists = prevCheckout.some((item) => item.id === id);

      if (exists) {
        return prevCheckout.map((item) =>
          item.id === id
            ? { ...item, userQuantity: item.userQuantity + userQuantity }
            : item,
        );
      }

      return [
        ...prevCheckout,
        { id, image, name, quantity, userQuantity, price },
      ];
    });
    setItemsQuantity((prevItems) =>
      prevItems.map((prev) =>
        prev.id === id
          ? {
              ...prev,
              userQuantity: 0,
              remainQuantity: prev.remainQuantity - prev.userQuantity,
            }
          : { ...prev },
      ),
    );
  }

  function handleRemoveFromCheckout(id: number) {
    setCheckoutItems((prevItems) => prevItems.filter((item) => item.id !== id));
    const originalProduct = products.find((prod) => prod.id === id);
    if (!originalProduct) return;
    setItemsQuantity((prevItems) => {
      return prevItems.map((item) =>
        item.id === id
          ? { ...item, remainQuantity: originalProduct.quantity }
          : { ...item },
      );
    });
  }

  function handleEmptyCheckout() {
    setItemsQuantity(
      products.map((prod) => ({
        id: prod.id,
        userQuantity: 0,
        remainQuantity: prod.quantity,
      })),
    );
    setCheckoutItems([]);
  }

  const checkoutTotal = checkoutItems.reduce(
    (total, item) => total + item.price * item.userQuantity,
    0,
  );

  return (
    <div>
      <NavBar />
      <FormComponent
        product={formProduct}
        setProduct={setFormProduct}
        handleSubmit={handleSubmit}
        isEditing={isEditing}
      />
      <p>{message}</p>
      <div className="MainAppBody">
        {loading ? (
          <p>Loading products...</p>
        ) : loadError ? (
          <p>{loadError}</p>
        ) : products.length === 0 ? (
          <p>No products available.</p>
        ) : (
          <ItemsContainer
            products={products}
            itemsQuantity={itemsQuantity}
            handleAdjustQuantityCounter={handleAdjustQuantityCounter}
            handleAddToCheckout={handleAddToCheckout}
            handledProductEdit={handledProductEdit}
            handledDeleteProduct={handledDeleteProduct}
          />
        )}
        <CheckoutContainer
          checkoutItems={checkoutItems}
          checkoutTotal={checkoutTotal}
          handleRemoveFromCheckout={handleRemoveFromCheckout}
          handleEmptyCheckout={handleEmptyCheckout}
        />
      </div>
    </div>
  );
}
