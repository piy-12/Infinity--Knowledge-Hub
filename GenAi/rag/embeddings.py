from langchain_huggingface import HuggingFaceEmbeddings


def get_embeddings(model_name: str = "sentence-transformers/all-MiniLM-L6-v2") -> HuggingFaceEmbeddings:
    """Return a LangChain HuggingFaceEmbeddings instance (swappable via EMBEDDING_MODEL)."""
    return HuggingFaceEmbeddings(
        model_name=model_name,
        encode_kwargs={"normalize_embeddings": True},
    )