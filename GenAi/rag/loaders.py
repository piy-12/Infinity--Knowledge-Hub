import os
from langchain_core.documents import Document
from langchain_community.document_loaders import PyPDFLoader, Docx2txtLoader, TextLoader


LOADER_MAP = {
    ".pdf": PyPDFLoader,
    ".docx": Docx2txtLoader,
    ".txt": lambda path: TextLoader(path, encoding="utf-8"),
}


def load_document(
    file_path: str,
    filename: str | None = None,
    user_id: str | None = None,
) -> list[Document]:
    name = filename or file_path
    ext = os.path.splitext(name)[1].lower()
    loader_cls = LOADER_MAP.get(ext)
    if loader_cls is None:
        raise ValueError(
            f"Unsupported file type '{ext}'. Supported types: {', '.join(sorted(LOADER_MAP))}"
        )

    docs = loader_cls(file_path).load()
    if not docs or not any(doc.page_content.strip() for doc in docs):
        raise ValueError(f"No readable text could be extracted from '{name}'.")

    for doc in docs:
        doc.metadata["source"] = name
        if user_id is not None:
            doc.metadata["user_id"] = str(user_id)
    return docs