# 4. Merge backups by whole document

Status: accepted

## Context

A document spans many records. Merging record by record could mix blocks of two versions, repeat
positions, and bring back deleted blocks.

## Decision

When the device and the backup hold the same document, the one with the later `updatedAt` wins with
all its sections, blocks and images. The profile follows the same rule. "Replace" deletes everything
first, after a second confirmation. Each import is one transaction, so a failure changes nothing.

## Consequences

- Changes made to one document on two devices are not combined: the older version is dropped.
- Every repository function that changes part of a document must update the document's date.
- Deletions are not recorded, so merging an old backup brings back documents deleted since.
