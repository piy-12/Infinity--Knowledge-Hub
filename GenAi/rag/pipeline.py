from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough

from config import RAGConfig, config
from rag.loaders import load_document
from rag.chunking import split_documents
from rag.embeddings import get_embeddings
from rag.vector_store import FAISSVectorStoreManager
from rag.retriever import get_retriever
from rag.llm import get_groq_llm, RAG_PROMPT, SUMMARY_PROMPT


def format_docs(docs: list[Document]) -> str:
    if not docs:
        return "No documents have been uploaded yet."
    return "\n\n---\n\n".join(
        f"[Source: {doc.metadata.get('source', 'unknown')}]\n{doc.page_content}"
        for doc in docs
    )


class LangChainRAGPipeline:
    """Modular LangChain LCEL RAG pipeline backed by FAISS and Groq."""

    def __init__(self, settings: RAGConfig = config):
        self.settings = settings
        self._embeddings = None
        self._store_manager = None
        self._llm = None

    @property
    def embeddings(self):
        if self._embeddings is None:
            self._embeddings = get_embeddings(
                model_name=self.settings.embedding_model,
                hf_token=self.settings.hf_token,
            )
        return self._embeddings

    @property
    def store_manager(self) -> FAISSVectorStoreManager:
        if self._store_manager is None:
            self._store_manager = FAISSVectorStoreManager(
                embeddings=self.embeddings,
                store_dir=self.settings.vector_store_dir,
            )
        return self._store_manager

    @property
    def llm(self):
        if self._llm is None:
            self._llm = get_groq_llm(
                api_key=self.settings.groq_api_key,
                model=self.settings.groq_model,
            )
        return self._llm

    def ingest_file(self, file_path: str, filename: str, user_id: str | None = None) -> dict:
        docs = load_document(file_path, filename=filename, user_id=user_id)
        chunks = split_documents(
            docs,
            strategy=self.settings.chunk_strategy,
            chunk_size=self.settings.chunk_size,
            chunk_overlap=self.settings.chunk_overlap,
        )
        self.store_manager.add_documents(chunks)

        full_text = "\n\n".join(doc.page_content for doc in docs)[:8000]
        try:
            summary_chain = SUMMARY_PROMPT | self.llm | StrOutputParser()
            summary = summary_chain.invoke({"filename": filename, "content": full_text})
        except Exception as exc:
            summary = f"Indexed {len(chunks)} chunks from '{filename}' (summary unavailable: {exc})."

        return {
            "filename": filename,
            "chunks_indexed": len(chunks),
            "chunk_strategy": self.settings.chunk_strategy,
            "summary": summary,
        }

    def query(
        self,
        user_query: str,
        user_id: str | None = None,
        top_k: int | None = None,
    ) -> dict:
        retriever = get_retriever(
            store_manager=self.store_manager,
            search_type=self.settings.search_type,
            top_k=top_k or self.settings.top_k,
            user_id=user_id,
        )

        retrieved_docs = retriever.invoke(user_query) if retriever is not None else []
        rag_chain = (
            {"context": lambda _: format_docs(retrieved_docs), "question": RunnablePassthrough()}
            | RAG_PROMPT
            | self.llm
            | StrOutputParser()
        )
        answer = rag_chain.invoke(user_query)
        sources = sorted({doc.metadata.get("source", "unknown") for doc in retrieved_docs})

        return {
            "answer": answer,
            "sources": sources,
            "chunks_used": len(retrieved_docs),
        }