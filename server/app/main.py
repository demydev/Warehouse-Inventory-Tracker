from datetime import datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="WIT API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ProductIn(BaseModel):
    name: str
    amount: int
    weight: float

class Product(ProductIn):
    id: int
    created_at: datetime

products: list[Product] = []   # temporary in-memory "database"

@app.post("/products")
def create_product(data: ProductIn) -> Product:
    product = Product(id=len(products) + 1, created_at=datetime.now(), **data.model_dump())
    products.append(product)
    return product

@app.get("/products")
def list_products() -> list[Product]:
    return products