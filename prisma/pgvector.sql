-- Run this once in Supabase SQL editor to enable pgvector for document embeddings.
create extension if not exists vector;

-- Ensure embedding vector column exists with fixed dimensionality.
alter table if exists document_chunks
  add column if not exists embedding vector(1536);

-- Optional ANN index for future similarity search (MVP currently uses lexical retrieval).
create index if not exists document_chunks_embedding_idx
  on document_chunks
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);
