import React, { useContext } from "react";
import './Popular.css';
import Item from "../Item/Item";
import { ShopContext } from "../../Context/ShopContext";

const Popular = () => {
  const { all_product } = useContext(ShopContext);

  // Products to exclude from popular section
  const excludedProducts = [
    "Sony Headphone",
    "Boat Headphone",
    "Zebronics Headphone",
    "Boat Gaming Headphone",
    "iqoo Z7 5G Mobile"
  ];

  // Filter out excluded products and select first 17
  const data_product = all_product
    .filter((product) => !excludedProducts.includes(product.name))
    .slice(0, 17);
    return (
        <div className='popular'>
            <h1>POPULAR IN WORLD</h1>
            <hr />
            <div className="popular-item">
                {data_product.map((item) => (
                    <Item
                        key={item.id}
                        id={item.id}
                        name={item.name}
                        category={item.category}
                        image={item.image}
                        new_price={item.new_price}
                        old_price={item.old_price}
                    />
                ))}
            </div>
        </div>
    );
}

export default Popular;
