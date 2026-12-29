"use client";

import React, { useState } from "react";
import { Upload, FileText, Trash2, Lock, Download } from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { DOC_TYPES, type DocType } from "@/lib/types";
import { formatShortDate } from "@/lib/utils";

export default function DocumentsPage() {
  const { state, mode, addDocument, deleteDocument } = useCareer();
  const [uploadOpen, setUploadOpen] = useState(false);

  const [name, setName] = useState("");
  const [docType, setDocType] = useState<DocType>("Resume");
  const [version, setVersion] = useState("v1.0");
  const [appId, setAppId] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const finalize = (blobUrl?: string) => {
      addDocument({
        name: name.trim(),
        doc_type: docType,
        version: version.trim() || "v1.0",
        storage_path: `${state.profile.user_id}/${docType.toLowerCase().replace(/\s+/g, "-")}/${file?.name || name}`,
        file_size_bytes: file?.size ?? 0,
        mime_type: file?.type || "application/pdf",
        application_id: appId || null,
        notes: notes.trim(),
        local_blob_url: blobUrl,
      });
      setName("");
      setNotes("");
      setFile(null);
      setUploadOpen(false);
    };

    if (file && file.size < 450_000) {
      const reader = new FileReader();
      reader.onload = () => finalize(typeof reader.result === "string" ? reader.result : undefined);
      reader.readAsDataURL(file);
    } else {
      finalize(undefined);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Documents Vault</h1>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Resumes, cover letters, certificates, JDs · Versioned & linked to applications
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setUploadOpen(true)}>
          <Upload className="h-3.5 w-3.5" /> Add Document
        </Button>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--fg-muted)]">
        <Lock className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-[var(--fg)]">Private Storage Design:</strong>{" "}
          {mode === "supabase"
            ? "Connected to private Supabase Storage bucket `documents` using signed download URLs."
            : "Running in Local Fallback Mode — metadata (and small files under 450 KB) persist in browser storage. Connect Supabase keys to enable private encrypted cloud storage & signed URLs."}
        </div>
      </div>

      {state.documents.length === 0 ? (
        <Card className="p-10 text-center space-y-2">
          <FileText className="h-6 w-6 text-[var(--fg-subtle)] mx-auto" />
          <p className="text-xs text-[var(--fg-muted)]">
            No documents uploaded yet. Track your master resume, tailored versions, and cover letters.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {state.documents.map((doc) => {
            const linkedApp = doc.application_id
              ? state.applications.find((a) => a.id === doc.application_id)
              : null;
            return (
              <Card key={doc.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-semibold truncate">{doc.name}</div>
                    <Badge>{doc.version}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="blue">{doc.doc_type}</Badge>
                    {linkedApp && <Badge variant="outline">{linkedApp.company}</Badge>}
                  </div>
                  {doc.notes && <p className="text-[11px] text-[var(--fg-muted)]">{doc.notes}</p>}
                  <p className="text-[10px] font-mono text-[var(--fg-subtle)] truncate">
                    {doc.storage_path}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
                  <span className="text-[10px] text-[var(--fg-subtle)]">
                    {formatShortDate(doc.created_at)}
                    {doc.file_size_bytes > 0 ? ` · ${(doc.file_size_bytes / 1024).toFixed(0)} KB` : ""}
                  </span>
                  <div className="flex items-center gap-1">
                    {doc.local_blob_url && (
                      <a href={doc.local_blob_url} download={doc.name}>
                        <Button variant="ghost" size="icon" aria-label="Download">
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteDocument(doc.id)}
                      aria-label="Delete document"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-400" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent title="Add Document">
          <form onSubmit={handleUpload} className="space-y-3">
            <div>
              <Label>Document Name</Label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Arayan_Integration_Engineer_Resume.pdf" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Type</Label>
                <Select value={docType} onChange={(e) => setDocType(e.target.value as DocType)}>
                  {DOC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
              </div>
              <div>
                <Label>Version</Label>
                <Input value={version} onChange={(e) => setVersion(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Link to Job Application (optional)</Label>
              <Select value={appId} onChange={(e) => setAppId(e.target.value)}>
                <option value="">— None —</option>
                {state.applications.map((a) => (
                  <option key={a.id} value={a.id}>{a.company} — {a.role}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>File (optional in Local Mode)</Label>
              <Input
                type="file"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setFile(f);
                  if (f && !name) setName(f.name);
                }}
              />
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setUploadOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Document</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
