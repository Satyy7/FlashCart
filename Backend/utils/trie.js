class TrieNode {
  constructor() {
    this.children = {};
    this.products = new Set(); // store full product names
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word, productName) {
    let node = this.root;

    for (const char of word.toLowerCase()) {
      if (!node.children[char]) {
        node.children[char] = new TrieNode();
      }
      node = node.children[char];
    }

    node.products.add(productName);
  }

  searchPrefix(prefix) {
    let node = this.root;

    for (const char of prefix.toLowerCase()) {
      if (!node.children[char]) {
        return [];
      }
      node = node.children[char];
    }

    return this.collectProducts(node);
  }

  collectProducts(node) {
    let results = new Set(node.products);

    for (const char in node.children) {
      const childResults = this.collectProducts(node.children[char]);
      childResults.forEach((item) => results.add(item));
    }

    return Array.from(results);
  }
}

export default Trie;
