import os
import shutil
import tempfile
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from config import config
from rag.pipeline import LangChainRAGPipeline

app = FastAPI(
    title="Infinity Knowledge Hub - LangChain GenAI RAG Service",
    description="Modular LangChain RAG service using FAISS, HuggingFaceEmbeddings, and Groq.",
    version="1.0.0",
)

pipeline = LangChainRAGPipeline(settings=config)

class QueryPayload(BaseModel):
    query: str
    user_id: Optional[str] = None
    top_k: Optional[int] = None


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "chunk_strategy": config.chunk_strategy,
        "search_type": config.search_type,
        "embedding_model": config.embedding_model,
        "groq_model": config.groq_model,
    }


@app.post("/upload_file")
async def upload_file(
    file: UploadFile = File(...),
    user_id: Optional[str] = Form(None),
):
    suffix = os.path.splitext(file.filename or "")[1]
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name

        result = pipeline.ingest_file(
            file_path=tmp_path,
            filename=file.filename or "uploaded_document",
            user_id=user_id,
        )
        return {
            "message": f"Successfully indexed {result['chunks_indexed']} chunks.",
            **result,
        }
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to process file: {exc}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/query")
def query_rag(payload: QueryPayload):
    prompt = payload.query.strip()
    if not prompt:
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    try:
        return pipeline.query(
            user_query=prompt,
            user_id=payload.user_id,
            top_k=payload.top_k,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"RAG query failed: {exc}")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8080, reload=True)