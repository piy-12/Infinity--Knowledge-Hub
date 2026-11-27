import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class RAGConfig:
    groq_api_key: str = os.getenv("GROQ_API_KEY", "")
    groq_model: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    hf_token: str = os.getenv("HF_TOKEN", "")
    chunk_strategy: str = os.getenv("CHUNK_STRATEGY", "recursive")
    chunk_size: int = int(os.getenv("CHUNK_SIZE", "800"))
    chunk_overlap: int = int(os.getenv("CHUNK_OVERLAP", "150"))
    embedding_model: str = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")
    search_type: str = os.getenv("SEARCH_TYPE", "similarity")
    top_k: int = int(os.getenv("TOP_K", "4"))
    vector_store_dir: str = os.getenv("VECTOR_STORE_DIR", "./faiss_index")


config = RAGConfig()