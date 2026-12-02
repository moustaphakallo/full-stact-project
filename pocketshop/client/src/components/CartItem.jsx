import React from "react";
import { formatMoney } from "../utils/formatMoney";
import QuantitySelector from "./QuantitySelector";
import ProductImage from "./ProductImage";

export default function CartItem({ item, onQuantityChange, onRemove }) {
  const nestedProduct =
    item.product && typeof item.product === "object" ? item.product : null;
  const productId =
    nestedProduct?._id ?? nestedProduct?.id ?? item.product ?? item._id;
  const name = item.name ?? nestedProduct?.name ?? "Produit";
  const imageUrl =
    item.imageUrl ??
    item.image ??
    nestedProduct?.imageUrl ??
    nestedProduct?.image;
  const price = item.price ?? nestedProduct?.price;

  return (
    <article className="cart-item card">
      <ProductImage
        src={imageUrl}
        alt={name}
        className="cart-item-image"
      />
      <div className="cart-item-details">
        <h3>{name}</h3>
        <p>{formatMoney(price)}</p>
        <QuantitySelector
          value={item.quantity ?? 1}
          onChange={(quantity) => onQuantityChange?.(productId, quantity)}
        />
      </div>
      {onRemove && (
        <button
          type="button"
          className="btn secondary"
          onClick={() => onRemove(productId)}
        >
          Supprimer
        </button>
      )}
    </article>
  );
}