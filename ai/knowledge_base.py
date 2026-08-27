"""
knowledge_base.py - LlamaIndex Document Specialist for KTU Knowledge Base.

Handles:
1. Advanced document ingestion (PDFs, markdown, text) with smart chunking
2. Query rewriting for better retrieval
3. Hybrid search (vector + keyword)
4. Citation tracking and source attribution
5. Structured knowledge extraction from KTU documents
"""

import os
from pathlib import Path
from typing import Optional, List, Dict, Any
from dataclasses import dataclass

# ─── Configuration ───
# Keep the LlamaIndex and fallback RAG readers pointed at the same documents.
# The previous default targeted an empty rag/knowledge_base folder while all
# supplied KTU files live in rag/documents.
KNOWLEDGE_BASE_DIR = os.getenv("KNOWLEDGE_BASE_DIR", "./rag/documents")
CHROMA_PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./rag/chroma_kb")
COLLECTION_NAME = "ktu_knowledge"


@dataclass
class KBQueryResult:
    """Structured result from knowledge base query."""
    answer: str
    sources: List[str]
    confidence: float
    chunks_used: int
    query_rewritten: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class KTUKnowledgeBase:
    """
    LlamaIndex-powered knowledge base for KTU documents.
    
    This module acts as the "Document Specialist" in the hybrid architecture:
    - LangGraph orchestrates the workflow
    - LlamaIndex handles document retrieval and question answering
    - Supports advanced chunking, query rewriting, and citation tracking
    """

    def __init__(self):
        self.index = None
        self.storage_context = None
        self._initialized = False
        self._query_engine = None
        self._retriever = None

    def initialize(self, doc_dir: str = None):
        """Initialize the knowledge base: load documents, build index."""
        if self._initialized:
            return

        print("=" * 60)
        print("  LlamaIndex Knowledge Base - Initializing")
        print("=" * 60)

        doc_dir = doc_dir or KNOWLEDGE_BASE_DIR
        Path(doc_dir).mkdir(parents=True, exist_ok=True)
        Path(CHROMA_PERSIST_DIR).mkdir(parents=True, exist_ok=True)

        try:
            self._build_index(doc_dir)
            self._setup_query_engine()
            self._initialized = True
            print("[KB] Knowledge Base initialized successfully!")
        except Exception as e:
            print(f"[KB] Error initializing: {e}")
            print("[KB] Falling back to simple retrieval")
            self._initialized = True  # Mark initialized but use fallback

    def _build_index(self, doc_dir: str):
        """Build LlamaIndex from documents."""
        from llama_index.core import (
            VectorStoreIndex,
            StorageContext,
            Settings,
            SimpleDirectoryReader,
        )
        from llama_index.vector_stores.chroma import ChromaVectorStore
        from llama_index.core.node_parser import SentenceSplitter
        import chromadb

        # Configure settings
        try:
            from llama_index.embeddings.huggingface import HuggingFaceEmbedding
            Settings.embed_model = HuggingFaceEmbedding(model_name="all-MiniLM-L6-v2")
        except Exception:
            print("[KB] Using default embeddings")

        Settings.chunk_size = 1024
        Settings.chunk_overlap = 200

        # Initialize ChromaDB
        chroma_client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)
        try:
            chroma_collection = chroma_client.get_or_create_collection(COLLECTION_NAME)
        except Exception:
            chroma_collection = chroma_client.create_collection(COLLECTION_NAME)

        vector_store = ChromaVectorStore(chroma_collection=chroma_collection)
        self.storage_context = StorageContext.from_defaults(vector_store=vector_store)

        # Load documents
        supported_exts = [".pdf", ".md", ".txt"]
        documents = []

        doc_path = Path(doc_dir)
        for ext in supported_exts:
            for file_path in doc_path.glob(f"*{ext}"):
                try:
                    reader = SimpleDirectoryReader(input_files=[str(file_path)])
                    docs = reader.load_data()
                    for doc in docs:
                        doc.metadata["source"] = file_path.name
                    documents.extend(docs)
                    print(f"[KB] Loaded {len(docs)} documents from {file_path.name}")
                except Exception as e:
                    print(f"[KB] Error loading {file_path.name}: {e}")

        if documents:
            # Smart chunking with sentence splitter
            node_parser = SentenceSplitter(
                chunk_size=1024,
                chunk_overlap=200,
                paragraph_separator="\n\n",
                secondary_chunking_regex=r"[.!?]+\s+",
            )
            nodes = node_parser.get_nodes_from_documents(documents)
            print(f"[KB] Created {len(nodes)} nodes from {len(documents)} documents")

            # Build index
            self.index = VectorStoreIndex(
                nodes,
                storage_context=self.storage_context,
                show_progress=True,
            )
            print(f"[KB] Index built with {len(nodes)} nodes")
        else:
            print("[KB] No documents found. Using empty index.")
            # Create empty index
            self.index = VectorStoreIndex.from_documents(
                [],
                storage_context=self.storage_context,
            )

    def _setup_query_engine(self):
        """Set up the query engine with advanced retrieval."""
        if not self.index:
            return

        from llama_index.core import Settings

        # Configure query engine
        self._query_engine = self.index.as_query_engine(
            similarity_top_k=5,
            response_mode="compact",
            structured_query=True,
        )

        # Configure retriever for direct retrieval
        self._retriever = self.index.as_retriever(
            similarity_top_k=5,
        )

    def query(self, question: str, rewrite: bool = True) -> KBQueryResult:
        """
        Query the knowledge base with optional query rewriting.
        
        Args:
            question: The user's question
            rewrite: Whether to rewrite the query for better retrieval
            
        Returns:
            KBQueryResult with answer, sources, and metadata
        """
        if not self._initialized:
            return KBQueryResult(
                answer="Knowledge base not initialized.",
                sources=[],
                confidence=0.0,
                chunks_used=0,
            )

        # Query rewriting for better retrieval
        rewritten = None
        if rewrite:
            rewritten = self._rewrite_query(question)

        query_text = rewritten or question

        # Try LlamaIndex query engine first
        if self._query_engine:
            try:
                response = self._query_engine.query(query_text)
                answer = str(response)
                sources = []
                confidence = 0.8

                # Extract sources from response
                if hasattr(response, "source_nodes"):
                    for node in response.source_nodes:
                        source = node.metadata.get("source", "Unknown")
                        score = node.score if hasattr(node, "score") else 0.5
                        sources.append(f"{source} (relevance: {score:.0%})")
                        confidence = max(confidence, score)

                # Build metadata with query rewriting info
                metadata = {
                    "original_query": question,
                    "rewritten_query": rewritten,
                    "was_rewritten": rewritten is not None,
                    "strategy": "llamaindex_hybrid",
                }

                return KBQueryResult(
                    answer=answer,
                    sources=list(set(sources)),
                    confidence=confidence,
                    chunks_used=len(response.source_nodes) if hasattr(response, "source_nodes") else 0,
                    query_rewritten=rewritten,
                    metadata=metadata,
                )
            except Exception as e:
                print(f"[KB] Query engine error: {e}")

        # Fallback to retriever
        if self._retriever:
            try:
                docs = self._retriever.retrieve(query_text)
                if docs:
                    context_parts = []
                    sources = []
                    for doc in docs:
                        context_parts.append(doc.text)
                        source = doc.metadata.get("source", "Unknown")
                        score = doc.score if hasattr(doc, "score") else 0.5
                        sources.append(f"{source} (relevance: {score:.0%})")

                    context = "\n\n---\n\n".join(context_parts)
                    return KBQueryResult(
                        answer=context,
                        sources=list(set(sources)),
                        confidence=0.7,
                        chunks_used=len(docs),
                        query_rewritten=rewritten,
                    )
            except Exception as e:
                print(f"[KB] Retriever error: {e}")

        # Final fallback
        return self._fallback_query(question)

    def _rewrite_query(self, question: str) -> Optional[str]:
        """
        Rewrite the query for better retrieval.
        Expands abbreviations, adds context, reformulates for clarity.
        """
        rewrites = {
            # KTU-specific rewrites
            "ktu": "APJ Abdul Kalam Technological University",
            "sgpa": "Semester Grade Point Average KTU grading",
            "cgpa": "Cumulative Grade Point Average KTU grading",
            "ia": "Internal Assessment marks KTU",
            "detention": "KTU detention policy attendance shortage",
            "backlog": "KTU backlog arrear examination rules",
            "od": "On Duty leave KTU college",
            "hod": "Head of Department KTU college",
            "coe": "Controller of Examinations KTU",
            # Common question patterns
            "what is": "explain describe information about",
            "how to": "procedure process steps for",
            "rules": "regulations policies guidelines",
        }

        lower_q = question.lower()
        additions = []

        for key, expansion in rewrites.items():
            if key in lower_q:
                additions.append(expansion)

        if additions:
            return f"{question} {' '.join(additions)}"

        return None

    def _fallback_query(self, question: str) -> KBQueryResult:
        """Fallback when vector store is not available."""
        # Use the mock policy database from tools.py
        from tools import MOCK_DB
        policies = MOCK_DB.get("ktu_policies", {})

        results = []
        sources = []
        for key, text in policies.items():
            keywords = key.replace("_", " ").split()
            if any(kw in question.lower() for kw in keywords) or \
               any(w in text.lower() for w in question.lower().split() if len(w) > 3):
                results.append(f"**{key.replace('_', ' ').title()}:** {text}")
                sources.append("KTU Policy Database")

        if results:
            return KBQueryResult(
                answer="\n\n".join(results),
                sources=sources,
                confidence=0.5,
                chunks_used=len(results),
            )

        return KBQueryResult(
            answer="I couldn't find specific information about that topic in the KTU knowledge base. Please try rephrasing your question or ask about a different topic.",
            sources=[],
            confidence=0.0,
            chunks_used=0,
        )

    def add_document(self, file_path: str) -> Dict[str, Any]:
        """Add a new document to the knowledge base."""
        try:
            from llama_index.core import SimpleDirectoryReader

            reader = SimpleDirectoryReader(input_files=[file_path])
            docs = reader.load_data()

            for doc in docs:
                doc.metadata["source"] = Path(file_path).name

            if self.index:
                self.index.insert_documents(docs)
                return {"status": "success", "chunks_added": len(docs)}

            return {"status": "error", "message": "Index not initialized"}

        except Exception as e:
            return {"status": "error", "message": str(e)}

    def get_stats(self) -> Dict[str, Any]:
        """Get knowledge base statistics."""
        return {
            "initialized": self._initialized,
            "has_index": self.index is not None,
            "has_query_engine": self._query_engine is not None,
            "documents_dir": KNOWLEDGE_BASE_DIR,
            "chroma_dir": CHROMA_PERSIST_DIR,
        }


# Singleton instance
knowledge_base = KTUKnowledgeBase()
