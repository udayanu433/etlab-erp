"""
rag_pipeline.py - PDF Ingestion, Chunking, Embedding, and Vector Store Retriever.

Handles:
1. Loading PDF documents from the documents directory
2. Chunking text into manageable pieces
3. Creating embeddings and storing in ChromaDB
4. Retrieving relevant chunks for queries
"""

import os
from pathlib import Path
from typing import Optional

# ─── Configuration ───
CHROMA_PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./rag/chroma_db")
DOCUMENTS_DIR = os.getenv("DOCUMENTS_DIR", "./rag/documents")
COLLECTION_NAME = "ktu_policies"


def get_embeddings():
    """Get embedding model - uses sentence-transformers for local embeddings."""
    try:
        from langchain_huggingface import HuggingFaceEmbeddings
        return HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    except ImportError:
        try:
            from langchain_community.embeddings import HuggingFaceEmbeddings
            return HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        except ImportError:
            from langchain_openai import OpenAIEmbeddings
            return OpenAIEmbeddings()


def load_pdfs(doc_dir: str = None) -> list:
    """Load all PDF files from the documents directory."""
    doc_dir = doc_dir or DOCUMENTS_DIR
    documents = []

    doc_dir = Path(doc_dir)
    if not doc_dir.exists():
        doc_dir.mkdir(parents=True, exist_ok=True)
        print(f"[RAG] Created documents directory: {doc_dir}")
        return documents

    # Load PDFs
    try:
        from langchain_community.document_loaders import PyPDFLoader
        for pdf_file in doc_dir.glob("*.pdf"):
            print(f"[RAG] Loading {pdf_file.name}...")
            loader = PyPDFLoader(str(pdf_file))
            docs = loader.load()
            for doc in docs:
                doc.metadata["source"] = pdf_file.name
            documents.extend(docs)
            print(f"[RAG]   Loaded {len(docs)} pages from {pdf_file.name}")
    except Exception as e:
        print(f"[RAG] Error loading PDFs: {e}")

    # Load Markdown and Text files
    try:
        from langchain.schema import Document
        for ext in ["*.md", "*.txt", "*.json"]:
            for file_path in doc_dir.glob(ext):
                if file_path.name.startswith("sample_"):
                    continue  # Skip sample data files
                print(f"[RAG] Loading {file_path.name}...")
                with open(file_path, "r", encoding="utf-8") as f:
                    content = f.read()
                if content.strip():
                    # Split into chunks manually for better control
                    chunk_size = 1000
                    overlap = 200
                    chunks = []
                    for i in range(0, len(content), chunk_size - overlap):
                        chunk = content[i:i + chunk_size]
                        if len(chunk) > 50:  # Skip very small chunks
                            chunks.append(Document(
                                page_content=chunk,
                                metadata={"source": file_path.name, "chunk": len(chunks) + 1}
                            ))
                    documents.extend(chunks)
                    print(f"[RAG]   Loaded {len(chunks)} chunks from {file_path.name}")
    except Exception as e:
        print(f"[RAG] Error loading text files: {e}")

    return documents


def chunk_documents(documents: list, chunk_size: int = 1000, chunk_overlap: int = 200) -> list:
    """Split documents into chunks for embedding."""
    if not documents:
        return []

    try:
        from langchain.text_splitter import RecursiveCharacterTextSplitter
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            separators=["\n\n", "\n", ". ", " ", ""],
            length_function=len,
        )
        chunks = splitter.split_documents(documents)
        print(f"[RAG] Split {len(documents)} documents into {len(chunks)} chunks")
        return chunks
    except Exception as e:
        print(f"[RAG] Error chunking: {e}")
        return documents


def get_or_create_vector_store(chunks: list = None):
    """Get or create ChromaDB vector store."""
    try:
        import chromadb
        from langchain_community.vectorstores import Chroma

        embeddings = get_embeddings()

        if chunks:
            print(f"[RAG] Creating vector store with {len(chunks)} chunks...")
            vector_store = Chroma.from_documents(
                documents=chunks,
                embedding=embeddings,
                collection_name=COLLECTION_NAME,
                persist_directory=CHROMA_PERSIST_DIR,
            )
            print("[RAG] Vector store created successfully!")
            return vector_store
        else:
            # Try to load existing
            if os.path.exists(CHROMA_PERSIST_DIR) and os.listdir(CHROMA_PERSIST_DIR):
                vector_store = Chroma(
                    collection_name=COLLECTION_NAME,
                    embedding_function=embeddings,
                    persist_directory=CHROMA_PERSIST_DIR,
                )
                count = vector_store._collection.count()
                print(f"[RAG] Loaded existing vector store with {count} chunks")
                return vector_store
            else:
                print("[RAG] No existing vector store found")
                return None
    except Exception as e:
        print(f"[RAG] Error with vector store: {e}")
        return None


class RAGPipeline:
    """Main RAG pipeline for KTU policy retrieval."""

    def __init__(self):
        self.vector_store = None
        self.retriever = None
        self._initialized = False

    def initialize(self, doc_dir: str = None):
        """Initialize the RAG pipeline: load PDFs, chunk, embed, store."""
        if self._initialized:
            return

        print("[RAG] Initializing RAG pipeline...")

        # Load and process documents
        documents = load_pdfs(doc_dir)

        if documents:
            chunks = chunk_documents(documents)
            self.vector_store = get_or_create_vector_store(chunks)
        else:
            print("[RAG] No PDF documents found. Using existing vector store if available.")
            self.vector_store = get_or_create_vector_store()

        if self.vector_store:
            self.retriever = self.vector_store.as_retriever(
                search_type="similarity",
                search_kwargs={"k": 4}
            )
            self._initialized = True
            print("[RAG] Pipeline initialized successfully!")
        else:
            print("[RAG] Warning: No vector store available. RAG queries will use fallback.")
            self._initialized = True  # Mark as initialized but with fallback

    def query(self, question: str) -> dict:
        """
        Query the RAG pipeline with a question.

        Returns:
            dict with 'answer' and 'sources' keys.
        """
        if not self.retriever:
            return self._fallback_query(question)

        try:
            # Retrieve relevant chunks
            docs = self.retriever.invoke(question)

            if not docs:
                return self._fallback_query(question)

            # Build context from retrieved chunks
            context_parts = []
            sources = []
            for doc in docs:
                context_parts.append(doc.page_content)
                source = doc.metadata.get("source", "Unknown")
                page = doc.metadata.get("page", "?")
                sources.append(f"{source} (page {page})")

            context = "\n\n---\n\n".join(context_parts)

            return {
                "answer": context,
                "sources": list(set(sources)),
                "num_chunks": len(docs),
            }

        except Exception as e:
            print(f"[RAG] Retrieval error: {e}")
            return self._fallback_query(question)

    def _fallback_query(self, question: str) -> dict:
        """Fallback when vector store is not available."""
        from tools import search_ktu_policies
        result = search_ktu_policies.invoke({"query": question})
        return {
            "answer": result,
            "sources": ["KTU Policy Database (fallback)"],
            "num_chunks": 0,
        }

    def add_document(self, file_path: str) -> dict:
        """Add a new PDF document to the vector store."""
        try:
            from langchain_community.document_loaders import PyPDFLoader
            loader = PyPDFLoader(file_path)
            docs = loader.load()

            chunks = chunk_documents(docs)

            if self.vector_store:
                self.vector_store.add_documents(chunks)
                return {"status": "success", "chunks_added": len(chunks)}
            else:
                self.vector_store = get_or_create_vector_store(chunks)
                self.retriever = self.vector_store.as_retriever(search_kwargs={"k": 4})
                return {"status": "success", "chunks_added": len(chunks), "new_store": True}

        except Exception as e:
            return {"status": "error", "message": str(e)}


# Singleton instance
rag_pipeline = RAGPipeline()
