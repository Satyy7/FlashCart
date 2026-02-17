import Trie from "../utils/trie.js";
import Product from "../models/productModel.js";

const productTrie = new Trie();

export const loadProductsIntoTrie = async () => {
  const products = await Product.find({}, "name");

  products.forEach((product) => {
    product.name
      .toLowerCase()
      .split(/\W+/)
      .forEach((word) => {
        productTrie.insert(word, product.name);
      });
  });

  console.log("Trie loaded with products");
};

export const searchAutocomplete = (query) => {
  return productTrie.searchPrefix(query);
};
