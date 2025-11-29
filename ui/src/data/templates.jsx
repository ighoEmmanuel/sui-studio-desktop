// templates.js
const templates = {
  helloWorld: {
    name: 'Hello World',
    description: 'A simple Sui Move project to get started',
    category: 'starter',
    difficulty: 'beginner',
    features: ['Basic module structure', 'Entry functions', 'String handling'],
    files: [
      {
        id: '1',
        name: 'sources',
        type: 'folder',
        path: '/sources',
        children: [
          {
            id: '2',
            name: 'hello_world.move',
            type: 'file',
            path: '/sources/hello_world.move',
            language: 'rust',
            content: `module hello_world::hello {
    use std::string::{Self, String};
    use sui::event;
    
    struct HelloEvent has copy, drop {
        message: String,
    }
    
    public entry fun say_hello() {
        let message = string::utf8(b"Hello, Sui!");
        event::emit(HelloEvent { message });
    }
    
    public entry fun say_hello_to(name: vector<u8>) {
        let greeting = string::utf8(b"Hello, ");
        string::append(&mut greeting, string::utf8(name));
        string::append_utf8(&mut greeting, b"!");
        event::emit(HelloEvent { message: greeting });
    }
    
    #[test]
    fun test_say_hello() {
        say_hello();
    }
}`
          }
        ]
      },
      {
        id: '3',
        name: 'tests',
        type: 'folder',
        path: '/tests',
        children: [
          {
            id: '4',
            name: 'hello_world_tests.move',
            type: 'file',
            path: '/tests/hello_world_tests.move',
            language: 'rust',
            content: `#[test_only]
module hello_world::hello_tests {
    use hello_world::hello;
    
    #[test]
    fun test_say_hello() {
        hello::say_hello();
    }
    
    #[test]
    fun test_say_hello_to() {
        hello::say_hello_to(b"Alice");
    }
}`
          }
        ]
      },
      {
        id: '5',
        name: 'Move.toml',
        type: 'file',
        path: '/Move.toml',
        language: 'toml',
        content: `[package]
name = "HelloWorld"
version = "0.0.1"
edition = "2024.beta"

[dependencies]
Sui = { git = "https://github.com/MystenLabs/sui.git", subdir = "crates/sui-framework/packages/sui-framework", rev = "framework/mainnet" }

[addresses]
hello_world = "0x0"
`
      },
      {
        id: '6',
        name: 'README.md',
        type: 'file',
        path: '/README.md',
        language: 'markdown',
        content: `# Hello World Sui Project

A simple Sui Move project to get started with Sui development.

## Features
- Basic module structure
- Entry functions
- Event emission
- Unit tests

## Build
\`\`\`bash
sui move build
\`\`\`

## Test
\`\`\`bash
sui move test
\`\`\`

## Deploy
\`\`\`bash
sui client publish --gas-budget 100000000
\`\`\`
`
      }
    ]
  },

  nft: {
    name: 'NFT Collection',
    description: 'Complete NFT collection with minting, transfers, and marketplace',
    category: 'nft',
    difficulty: 'intermediate',
    features: ['NFT minting', 'Metadata management', 'Royalties', 'Collection management'],
    files: [
      {
        id: '1',
        name: 'sources',
        type: 'folder',
        path: '/sources',
        children: [
          {
            id: '2',
            name: 'nft.move',
            type: 'file',
            path: '/sources/nft.move',
            language: 'rust',
            content: `module nft::collection {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::url::{Self, Url};
    use std::string::{Self, String};
    use sui::event;
    
    struct NFT has key, store {
        id: UID,
        name: String,
        description: String,
        url: Url,
        creator: address,
        collection_id: u64,
    }
    
    struct Collection has key {
        id: UID,
        name: String,
        description: String,
        creator: address,
        total_supply: u64,
        max_supply: u64,
        royalty_percentage: u64,
    }
    
    struct NFTMinted has copy, drop {
        nft_id: address,
        creator: address,
        name: String,
    }
    
    struct NFTTransferred has copy, drop {
        nft_id: address,
        from: address,
        to: address,
    }
    
    public entry fun create_collection(
        name: vector<u8>,
        description: vector<u8>,
        max_supply: u64,
        royalty_percentage: u64,
        ctx: &mut TxContext
    ) {
        let collection = Collection {
            id: object::new(ctx),
            name: string::utf8(name),
            description: string::utf8(description),
            creator: tx_context::sender(ctx),
            total_supply: 0,
            max_supply,
            royalty_percentage,
        };
        
        transfer::share_object(collection);
    }
    
    public entry fun mint(
        collection: &mut Collection,
        name: vector<u8>,
        description: vector<u8>,
        url: vector<u8>,
        ctx: &mut TxContext
    ) {
        assert!(collection.total_supply < collection.max_supply, 0);
        let sender = tx_context::sender(ctx);
        let nft = NFT {
            id: object::new(ctx),
            name: string::utf8(name),
            description: string::utf8(description),
            url: url::new_unsafe_from_bytes(url),
            creator: sender,
            collection_id: collection.total_supply,
        };
        collection.total_supply = collection.total_supply + 1;
        transfer::public_transfer(nft, sender);
    }
}`
          }
        ]
      }
    ]
  }

  // Other templates like defi, token, game can be added in the same format
};

module.exports = templates;
