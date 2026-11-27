from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate


RAG_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            "You are Infinity AI, a helpful study and knowledge assistant. "
            "If document context is provided, answer the user's question using that context "
            "and cite source filenames. If no documents are indexed yet or the context does not "
            "cover a document-specific question, respond helpfully to general greetings/questions "
            "and let the user know they can upload a PDF, Word (.docx), or TXT file for document Q&A.",
        ),
        ("human", "Context:\n{context}\n\nQuestion: {question}"),
    ]
)

SUMMARY_PROMPT = ChatPromptTemplate.from_messages(
    [
        ("system", "Provide a clear, concise 3-5 bullet summary of the uploaded document."),
        ("human", "Filename: {filename}\n\nContent:\n{content}"),
    ]
)


def get_groq_llm(api_key: str, model: str = "openai/gpt-oss-120b") -> ChatGroq:
    if not api_key:
        raise ValueError("GROQ_API_KEY is not set. Add it to GenAi/.env.")
    return ChatGroq(
        api_key=api_key,
        model=model,
        temperature=0.3,
        max_tokens=1024,
    )