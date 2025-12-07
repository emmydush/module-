# Project Structure Diagram

```mermaid
graph TD
    A[Smart Inventory System] --> B[Backend]
    A --> C[Frontend]
    
    B --> B1[Controllers]
    B --> B2[Models]
    B --> B3[Routes]
    B --> B4[Middleware]
    B --> B5[Config]
    B --> B6[Scripts]
    
    C --> C1[Views]
    C --> C2[Public Assets]
    
    C1 --> C1A[Auth Pages]
    C1 --> C1B[Dashboard]
    C1 --> C1C[Products]
    C1 --> C1D[Layouts]
    
    C2 --> C2A[CSS]
    C2 --> C2B[JavaScript]
    C2 --> C2C[Images]
    
    B1 --> B1A[Auth Controller]
    B1 --> B1B[Product Controller]
    
    B2 --> B2A[User Model]
    
    B3 --> B3A[Auth Routes]
    B3 --> B3B[Product Routes]
    
    B4 --> B4A[Auth Middleware]
```