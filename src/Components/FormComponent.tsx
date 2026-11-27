import type { ClothingProduct } from "../data/data";

interface FormComponentProps {
  product: ClothingProduct;
  setProduct: (product: ClothingProduct) => void;
  handleSubmit: () => void;
  isEditing: boolean;
}

export default function FormComponent({
  product,
  setProduct,
  handleSubmit,
  isEditing,
}: FormComponentProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
    >
      <h2>{isEditing ? "Edit Listing" : "Add New Listing"}</h2>

      <label>Product Name</label>
      <input
        type="text"
        value={product.name}
        onChange={(event) =>
          setProduct({ ...product, name: event.target.value })
        }
        required
      />

      <label>Image Path</label>
      <input
        type="text"
        value={product.image}
        onChange={(event) =>
          setProduct({ ...product, image: event.target.value })
        }
        required
      />

      <label>Fit</label>
      <select
        value={product.fit}
        onChange={(event) =>
          setProduct({ ...product, fit: event.target.value as ClothingProduct["fit"] })
        }
      >
        <option value="men">Men</option>
        <option value="women">Women</option>
        <option value="kids">Kids</option>
      </select>

      <label>Category</label>
      <select
        value={product.category}
        onChange={(event) =>
          setProduct({
            ...product,
            category: event.target.value as ClothingProduct["category"],
          })
        }
      >
        <option value="t-shirt">T-Shirt</option>
        <option value="shirt">Shirt</option>
        <option value="hoodie">Hoodie</option>
        <option value="pants">Pants</option>
        <option value="shorts">Shorts</option>
      </select>

      <label>Color</label>
      <input
        type="text"
        value={product.color}
        onChange={(event) =>
          setProduct({ ...product, color: event.target.value })
        }
        required
      />

      <label>Description</label>
      <textarea
        value={product.description}
        onChange={(event) =>
          setProduct({ ...product, description: event.target.value })
        }
        required
      />

      <label>Size</label>
      <select
        value={product.size}
        onChange={(event) =>
          setProduct({
            ...product,
            size: event.target.value as ClothingProduct["size"],
          })
        }
      >
        <option value="XS">XS</option>
        <option value="S">S</option>
        <option value="M">M</option>
        <option value="L">L</option>
        <option value="XL">XL</option>
        <option value="XXL">XXL</option>
      </select>

      <label>Price</label>
      <input
        type="number"
        min="0"
        step="0.01"
        value={product.price}
        onChange={(event) =>
          setProduct({ ...product, price: Number(event.target.value) })
        }
        required
      />

      <label>Stock Quantity</label>
      <input
        type="number"
        min="0"
        step="1"
        value={product.quantity}
        onChange={(event) =>
          setProduct({ ...product, quantity: Number(event.target.value) })
        }
        required
      />

      <button type="submit">
        {isEditing ? "Save Changes" : "Add Listing"}
      </button>
    </form>
  );
}