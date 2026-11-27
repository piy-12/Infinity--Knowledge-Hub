import os
from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings
from langchain_community.vectorstores import FAISS


class FAISSVectorStoreManager:
    """Manages a persistent LangChain FAISS vector store on disk."""

    def __init__(self, embeddings: Embeddings, store_dir: str = "./faiss_index"):
        self.embeddings = embeddings
        self.store_dir = store_dir
        self.store: FAISS | None = None
        self._load_if_exists()

    def _load_if_exists(self) -> None:
        index_file = os.path.join(self.store_dir, "index.faiss")
        if os.path.exists(index_file):
            self.store = FAISS.load_local(
                self.store_dir,
                self.embeddings,
                allow_dangerous_deserialization=True,
            )

    def add_documents(self, documents: list[Document]) -> None:
        if not documents:
            return
        if self.store is None:
            self.store = FAISS.from_documents(documents, self.embeddings)
        else:
            self.store.add_documents(documents)
        os.makedirs(self.store_dir, exist_ok=True)
        self.store.save_local(self.store_dir)