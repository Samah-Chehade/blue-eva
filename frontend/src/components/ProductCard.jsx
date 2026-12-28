import { Link } from "react-router-dom";
import { imageUrl } from "../api";

function ProductCard({ product }) {
  return (
    <div className="card">
      <Link to={`/product/${product.id}`} className="img" >
        <img src={imageUrl(product.image)} alt={`${product.name} eau de parfum`}  />
      </Link>

      <div className="info">
        <h3>
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <span className="price">
          ${product.price50} <small>/ 50 ml</small>
        </span>
      </div>
    </div>
  );
}

export default ProductCard;
