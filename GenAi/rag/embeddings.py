from langchain_huggingface import HuggingFaceEndpointEmbeddings


def get_embeddings(
    model_name: str = "sentence-transformers/all-MiniLM-L6-v2",
    hf_token: str = "",
) -> HuggingFaceEndpointEmbeddings:
    """Use Hugging Face Inference API for embeddings (zero local PyTorch RAM overhead)."""
    if not hf_token:
        raise ValueError("HF_TOKEN is not set. Add a free Hugging Face token to Render Environment.")
    return HuggingFaceEndpointEmbeddings(
        model=model_name,
        huggingfacehub_api_token=hf_token,
    )