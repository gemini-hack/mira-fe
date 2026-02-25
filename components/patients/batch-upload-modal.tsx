"use client";

import React, { useState } from "react";
import { XIcon, CloudArrowUpIcon as FileUpIcon } from "@phosphor-icons/react";
import { patientsApi } from "@/app/lib/api/patients";
import Button from "@/components/ui/button";
import { toast } from "sonner";

export default function BatchUploadModal({ onClose }: { onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    try {
      await patientsApi.batchUploadCsv(file);
      toast.success("CSV uploaded successfully. Processing in background.");
      onClose();
    } catch {
      toast.error("Failed to upload CSV. Please check formatting.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white p-8 rounded-3xl max-w-md w-full animate-in zoom-in-95 border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-medium text-gray-900">
            Batch Upload Patients
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XIcon size={20} weight="bold" />
          </button>
        </div>

        <div
          className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center transition-colors ${
            file
              ? "border-green-200 bg-green-50"
              : "border-gray-200 hover:border-[#1A237E]/30"
          }`}
        >
          <FileUpIcon
            size={40}
            weight="duotone"
            className={file ? "text-green-500" : "text-gray-300"}
          />
          <p className="mt-4 text-sm font-medium text-gray-600 text-center">
            {file ? file.name : "Drag and drop your CSV file here"}
          </p>
          <input
            type="file"
            accept=".csv"
            className="hidden"
            id="csv-upload"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <label
            htmlFor="csv-upload"
            className="mt-4 text-xs text-blue-600 font-medium uppercase tracking-widest cursor-pointer hover:underline"
          >
            Browse Files
          </label>
        </div>

        <div className="mt-6 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={!file || isUploading}
            onClick={handleUpload}
            isLoading={isUploading}
          >
            Start Upload
          </Button>
        </div>
      </div>
    </div>
  );
}
