from langchain_core.documents import Document
from langchain_text_splitters import (
    CharacterTextSplitter,
    RecursiveCharacterTextSplitter,
    SentenceTransformersTokenTextSplitter,
)


def get_text_splitter(
    strategy: str = "recursive",
    chunk_size: int = 800,
    chunk_overlap: int = 150,
):
    strategy_key = strategy.lower()

    if strategy_key == "recursive":
        return RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            separators=["\n\n", "\n", ". ", " ", ""],
        )
    if strategy_key == "character":
        return CharacterTextSplitter(
            separator="\n",
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
        )
    if strategy_key == "token":
        return SentenceTransformersTokenTextSplitter(
            chunk_overlap=min(chunk_overlap, 50),
            tokens_per_chunk=min(chunk_size, 256),
        )

    raise ValueError(
        f"Unknown chunking strategy '{strategy}'. Available: recursive, character, token"
    )


def split_documents(
    documents: list[Document],
    strategy: str = "recursive",
    chunk_size: int = 800,
    chunk_overlap: int = 150,
) -> list[Document]:
    splitter = get_text_splitter(strategy, chunk_size, chunk_overlap)
    return splitter.split_documents(documents)