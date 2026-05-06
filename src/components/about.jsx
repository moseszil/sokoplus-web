import React, { useState } from "react";
import axios from "axios";
import { Upload, Image as ImageIcon, X, CheckCircle } from "lucide-react";
import { API } from "../App";

export default function ImageUploader({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected)); // Local preview
    }
  };

  const uploadFile = async () => {
    if (!file) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(`${API}/upload_image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      // Pass the saved filename back to the parent form
      onUploadSuccess(res.data.filename); 
      setUploading(false);
      alert("Image uploaded successfully!");
    } catch (err) {
      console.error(err);
      setUploading(false);
      alert("Upload failed.");
    }
  };

  return (
    <div className="uploader-container">
      {!preview ? (
        <label className="upload-dropzone">
          <input type="file" onChange={handleFileChange} hidden accept="image/*" />
          <Upload size={24} />
          <span>Click to select product image</span>
        </label>
      ) : (
        <div className="upload-preview-wrapper">
          <img src={preview} alt="Preview" className="upload-preview" />
          <button className="remove-btn" onClick={() => setPreview("")}><X size={18}/></button>
          {!uploading ? (
            <button className="btn-confirm" onClick={uploadFile}>
              Confirm Upload
            </button>
          ) : (
            <div className="loading-spinner">Uploading...</div>
          )}
        </div>
      )}
    </div>
  );
}
