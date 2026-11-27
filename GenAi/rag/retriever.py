from langchain_core.vectorstores import VectorStoreRetriever
from rag.vector_store import FAISSVectorStoreManager


def get_retriever(
    store_manager: FAISSVectorStoreManager,
    search_type: str = "similarity",
    top_k: int = 4,
    user_id: str | None = None,
) -> VectorStoreRetriever | None:
    """Build a LangChain retriever (supports 'similarity' or 'mmr'), or None if no index exists."""
    if store_manager.store is None:
        return None

    search_kwargs: dict = {"k": top_k}
    if user_id is not None:
        search_kwargs["filter"] = {"user_id": str(user_id)}

    return store_manager.store.as_retriever(
        search_type=search_type,
        search_kwargs=search_kwargs,
    )